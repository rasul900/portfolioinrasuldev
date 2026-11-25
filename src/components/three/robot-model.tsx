"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { windowPointer } from "./pointer";

export const ROBOT_URL = "/models/robot.glb";

const LEGS = ["Leg_FL", "Leg_FR", "Leg_BL", "Leg_BR"] as const;
type LegName = (typeof LEGS)[number];

export type RobotAction = "scan" | "hello" | "flip" | "deploy" | "spin";
/** Order the actions run in when the robot is clicked. */
const ACTIONS: RobotAction[] = ["scan", "hello", "flip", "deploy", "spin"];
/** What the robot does on its own when left alone. */
const IDLE_ACTIONS: RobotAction[] = ["hello", "scan", "flip", "hello", "spin"];
const DURATION: Record<RobotAction, number> = { scan: 2.4, hello: 2.2, flip: 1.2, deploy: 1.8, spin: 1.3 };

export type AirTrick = "hop" | "flip" | "spin";

/**
 * Lets the page drive the robot: the guide moves the canvas around the screen
 * and tells the 3D side when it is airborne, scrolling, or should greet someone.
 */
export type RobotDrive = {
  /** 0..1 progress of the current jump, or -1 when standing. */
  hop: number;
  /** Acrobatics performed during a jump. */
  trick: AirTrick;
  /** Travel direction: -1 left, 1 right. */
  dir: number;
  /** 0..1 how fast the page is scrolling. */
  walk: number;
  /** Scroll direction: -1 up, 1 down. */
  scroll: number;
  /** Bump `cueId` to make the robot run `cue`. */
  cue: RobotAction;
  cueId: number;
};

export function createRobotDrive(): RobotDrive {
  return { hop: -1, trick: "hop", dir: 1, walk: 0, scroll: 1, cue: "hello", cueId: 0 };
}

/**
 * Shared, per-frame state the rest of the scene reads (holo screens, keyboard).
 * Times are in the scene clock (seconds).
 */
export const robotSignal = {
  action: "scan" as RobotAction,
  at: -100,
  typing: false,
  lastTap: -100,
};

const ACCENT = "#38e1ff";
/** Height of the body's centre, so flips rotate around the middle of the robot. */
const CENTER_Y = 2.3;

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/** Physically based versions of the model's original materials, matched by name. */
function makeMaterial(name: string) {
  switch (name) {
    case "lambert1": // main shell
      return new THREE.MeshPhysicalMaterial({ color: "#e6e4df", roughness: 0.32, metalness: 0.05, clearcoat: 0.7, clearcoatRoughness: 0.25 });
    case "MetalShiny":
      return new THREE.MeshStandardMaterial({ color: "#9a9ea8", roughness: 0.22, metalness: 0.95 });
    case "Metal":
      return new THREE.MeshStandardMaterial({ color: "#3b3f49", roughness: 0.38, metalness: 0.85 });
    case "Rubber":
      return new THREE.MeshStandardMaterial({ color: "#121318", roughness: 0.9, metalness: 0 });
    case "BlackGlass": // visor
      return new THREE.MeshPhysicalMaterial({ color: "#05070c", roughness: 0.14, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, reflectivity: 0.7 });
    case "lambert4": // light strips
      return new THREE.MeshStandardMaterial({ color: ACCENT, emissive: ACCENT, emissiveIntensity: 2, toneMapped: false });
    case "pasted__Eyes":
      return new THREE.MeshStandardMaterial({ color: "#c9fbff", emissive: "#7ff3ff", emissiveIntensity: 3, toneMapped: false });
    default:
      return new THREE.MeshStandardMaterial({ color: "#8a8a8a", roughness: 0.5 });
  }
}

/** Renders the meshes directly under a GLB part node (not those of nested parts). */
function Part({ node, materials }: { node: THREE.Object3D; materials: Map<string, THREE.Material> }) {
  const meshes = useMemo(() => {
    const list: THREE.Mesh[] = [];
    node.traverse((o) => {
      if (!(o as THREE.Mesh).isMesh) return;
      for (let p = o.parent; p && p !== node; p = p.parent) if (/^(Eye_[LR]|Leg_..)$/.test(p.name)) return;
      list.push(o as THREE.Mesh);
    });
    return list;
  }, [node]);

  return (
    <>
      {meshes.map((m) => {
        const name = (Array.isArray(m.material) ? m.material[0] : m.material).name;
        return <mesh key={m.uuid} geometry={m.geometry} material={materials.get(name)} />;
      })}
    </>
  );
}

type RobotProps = ThreeElements["group"] & {
  /** Change this number to run the next action. */
  bounceKey?: number;
  /** Type on the holo keyboard when the visitor is idle. */
  typing?: boolean;
  /** Publish actions to `robotSignal` so screens in the same scene can react. */
  broadcast?: boolean;
  /** Occasionally greet / scan / flip on its own when left alone. */
  idleActs?: boolean;
  /** Lets the page make the robot jump, walk and greet. */
  drive?: RefObject<RobotDrive>;
};

/**
 * The four-legged dev robot: focused LED eyes, tracks the cursor, types on its
 * holo keyboard when you leave it alone, looks around, waves hello, and does
 * flips and spins. When driven by the page it jumps, lands with a shock ring,
 * and trots while the page scrolls.
 */
export function RobotModel({ bounceKey = 0, typing = true, broadcast = false, idleActs = true, drive, ...props }: RobotProps) {
  const { nodes, materials: gltfMaterials } = useGLTF(ROBOT_URL);

  const materials = useMemo(() => {
    const map = new Map<string, THREE.Material>();
    Object.keys(gltfMaterials).forEach((name) => {
      const m = makeMaterial(name);
      m.name = name;
      map.set(name, m);
    });
    return map;
  }, [gltfMaterials]);
  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials]);

  const legAxes = useMemo(() => {
    const axes = {} as Record<LegName, THREE.Vector3>;
    LEGS.forEach((leg) => {
      const a = (nodes[leg]?.userData?.liftAxis as number[] | undefined) ?? [0, 0, 1];
      axes[leg] = new THREE.Vector3(...a).normalize();
    });
    return axes;
  }, [nodes]);

  const lift = useRef<THREE.Group>(null);
  const squash = useRef<THREE.Group>(null);
  const acro = useRef<THREE.Group>(null);
  const upper = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const eyeL = useRef<THREE.Group>(null);
  const eyeR = useRef<THREE.Group>(null);
  const beam = useRef<THREE.Mesh>(null);
  const thruster = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const legRefs = useRef<Partial<Record<LegName, THREE.Group | null>>>({});

  const s = useRef({
    now: 0,
    action: "scan" as RobotAction,
    at: -100,
    index: -1,
    idleIndex: 0,
    nextIdle: 7,
    nextBlink: 1.5,
    nextLook: 5,
    lookAt: -100,
    wasAir: false,
    landT: -100,
    cueSeen: 0,
    lastPointer: { x: 0, y: 0 },
    pointerMovedAt: 0,
  });

  const startAction = (action: RobotAction) => {
    const st = s.current;
    st.action = action;
    st.at = st.now;
    if (broadcast) {
      robotSignal.action = action;
      robotSignal.at = st.now;
    }
  };

  const nextInCycle = () => {
    const st = s.current;
    st.index = (st.index + 1) % ACTIONS.length;
    startAction(ACTIONS[st.index]);
  };

  useEffect(() => {
    if (bounceKey) nextInCycle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bounceKey]);

  const q = useMemo(() => new THREE.Quaternion(), []);

  useFrame((frame, delta) => {
    const st = s.current;
    const t = frame.clock.elapsedTime;
    st.now = t;
    const d = Math.min(delta, 0.05);
    const damp = THREE.MathUtils.damp;
    const dr = drive?.current;

    // A cue from the page guide (e.g. greet after landing)
    if (dr && dr.cueId !== st.cueSeen) {
      st.cueSeen = dr.cueId;
      startAction(dr.cue);
    }

    // Is the visitor idle?
    const pm = windowPointer;
    if (Math.abs(pm.x - st.lastPointer.x) + Math.abs(pm.y - st.lastPointer.y) > 0.002) {
      st.pointerMovedAt = t;
      st.lastPointer = { x: pm.x, y: pm.y };
    }
    const pointerIdle = t - st.pointerMovedAt;

    // ── Current action and air state
    const p = (t - st.at) / DURATION[st.action];
    const active = p >= 0 && p < 1;
    const action = active ? st.action : null;
    const env = active ? Math.sin(Math.min(p / 0.15, 1) * (Math.PI / 2)) * Math.min((1 - p) / 0.15, 1) : 0;

    const driveAir = !!dr && dr.hop >= 0;
    const actionAir = action === "flip" || action === "spin";
    const inAir = driveAir || actionAir;
    const airP = driveAir ? dr!.hop : actionAir ? p : 0;
    const airTrick: AirTrick = driveAir ? dr!.trick : actionAir ? (action as AirTrick) : "hop";
    const airEnv = inAir ? Math.sin(Math.PI * airP) : 0;
    if (st.wasAir && !inAir) st.landT = t;
    st.wasAir = inAir;
    const sinceLand = t - st.landT;
    const walk = dr && !inAir ? dr.walk : 0;

    // Left alone for a while: do something on its own
    if (idleActs && !active && !inAir && t > st.nextIdle && pointerIdle > 3.5 && walk < 0.1) {
      st.nextIdle = t + 11 + Math.random() * 8;
      startAction(IDLE_ACTIONS[st.idleIndex++ % IDLE_ACTIONS.length]);
    }

    const isTyping = typing && !active && !inAir && walk < 0.1 && pointerIdle > 2.2 && Math.sin(t * 0.45) > -0.6;
    if (broadcast) robotSignal.typing = isTyping;

    // ── Whole robot: hop height, squash & stretch, flips / spins / lean
    if (lift.current) {
      const h = actionAir ? Math.sin(Math.PI * p) * 1.8 : driveAir ? airEnv * 0.25 : 0;
      lift.current.position.y = h;
    }
    if (squash.current) {
      let sq = 1;
      if (inAir) sq = airP < 0.1 ? 1 - airP * 1.8 : airP > 0.9 ? 1 - (1 - airP) * 1.8 : 1 + airEnv * 0.07;
      else if (sinceLand >= 0 && sinceLand < 0.3) sq = 1 - Math.sin((sinceLand / 0.3) * Math.PI) * 0.13;
      const w = 1 / Math.sqrt(sq);
      squash.current.scale.set(w, sq, w);
    }
    if (acro.current) {
      const e = ease(Math.min(Math.max(airP, 0), 1));
      acro.current.rotation.x = inAir && airTrick === "flip" ? -e * Math.PI * 2 : 0;
      acro.current.rotation.y = !inAir ? 0 : airTrick === "spin" ? e * Math.PI * 2 : driveAir ? dr!.dir * 0.55 * airEnv : 0;
      acro.current.rotation.z = driveAir && airTrick !== "spin" ? -dr!.dir * 0.16 * airEnv : 0;
    }

    // ── Body: calm breathing, rises into a "deploy" stance, bobs while trotting
    if (upper.current) {
      const rise = action === "deploy" ? env * 0.55 : 0;
      const bob = Math.abs(Math.sin(t * 13)) * 0.07 * walk;
      upper.current.position.y = damp(upper.current.position.y, Math.sin(t * 1.6) * 0.025 + rise + bob, 10, d);
    }

    // ── Head
    if (head.current) {
      let yaw = pm.x * 0.55;
      let pitch = pm.y * 0.25;
      let tilt = 0;
      if (isTyping) {
        yaw = Math.sin(t * 0.7) * 0.08;
        pitch = -0.32;
      }
      // Glance around when nobody is interacting
      if (!active && !inAir && !isTyping && pointerIdle > 1.5 && t > st.nextLook) {
        st.lookAt = t;
        st.nextLook = t + 5 + Math.random() * 5;
      }
      const lp = (t - st.lookAt) / 2.6;
      if (lp >= 0 && lp < 1 && !active && !inAir) {
        yaw = Math.sin(lp * Math.PI * 2) * 0.75;
        pitch = 0.05;
      }
      if (walk > 0.1) pitch = -0.28 * (dr?.scroll ?? 1) * walk; // looks the way the page is going
      if (action === "scan") {
        yaw = Math.sin(p * Math.PI * 2) * 0.75 * env;
        pitch = -0.05;
      } else if (action === "deploy") {
        yaw = 0;
        pitch = 0.12 * env;
      } else if (action === "hello") {
        yaw = 0.3 * env;
        pitch = 0.1 * env;
        tilt = Math.sin(p * Math.PI * 6) * 0.08 * env;
      }
      if (inAir) {
        yaw = driveAir ? dr!.dir * 0.3 : 0;
        pitch = 0.15;
      }
      const speed = action || inAir ? 7 : 3.5;
      head.current.rotation.y = damp(head.current.rotation.y, yaw, speed, d);
      head.current.rotation.z = damp(head.current.rotation.z, pitch, speed, d);
      head.current.rotation.x = damp(head.current.rotation.x, tilt, speed, d);
    }

    // ── Eyes: narrow, focused LEDs; tighten during a scan, widen in the air
    let eyeScale = action === "scan" ? 0.32 : inAir ? 0.9 : action === "deploy" ? 0.75 : 0.55;
    if (!active && !inAir && t > st.nextBlink) {
      if (t - st.nextBlink < 0.12) eyeScale = 0.06;
      else st.nextBlink = t + 2.5 + Math.random() * 3.5;
    }
    [eyeL.current, eyeR.current].forEach((e) => {
      if (e) e.scale.y = damp(e.scale.y, eyeScale, 25, d);
    });
    const eyes = materials.get("pasted__Eyes") as THREE.MeshStandardMaterial | undefined;
    if (eyes) eyes.emissiveIntensity = damp(eyes.emissiveIntensity, action || inAir ? 5 : 3, 8, d);

    // ── Light strips: slow pulse, brighter during actions and jumps, gold on deploy
    const strips = materials.get("lambert4") as THREE.MeshStandardMaterial | undefined;
    if (strips) {
      strips.emissiveIntensity = 1.4 + Math.sin(t * 2) * 0.4 + env * 2 + airEnv * 2.5 + walk * 1.2;
      strips.emissive.set(action === "deploy" ? "#ffc46b" : ACCENT);
      strips.color.copy(strips.emissive);
    }

    // ── Scan beam from the visor
    if (beam.current) {
      const m = beam.current.material as THREE.MeshBasicMaterial;
      m.opacity = action === "scan" ? env * (0.16 + Math.sin(t * 30) * 0.03) : 0;
      beam.current.visible = m.opacity > 0.005;
    }

    // ── Thruster glow under the belly while airborne
    if (thruster.current) {
      const m = thruster.current.material as THREE.MeshBasicMaterial;
      m.opacity = airEnv * 0.42;
      thruster.current.visible = m.opacity > 0.01;
      thruster.current.scale.y = 0.85 + Math.sin(t * 55) * 0.12;
    }

    // ── Shock ring on landing
    if (ring.current) {
      const rp = sinceLand / 0.55;
      const m = ring.current.material as THREE.MeshBasicMaterial;
      if (rp >= 0 && rp < 1) {
        const sc = 0.6 + rp * 1.9;
        ring.current.scale.set(sc, sc, 1);
        m.opacity = (1 - rp) * 0.55;
        ring.current.visible = true;
      } else {
        ring.current.visible = false;
      }
    }

    // ── Legs
    LEGS.forEach((leg, i) => {
      const g = legRefs.current[leg];
      if (!g) return;
      const front = leg === "Leg_FL" || leg === "Leg_FR";
      const diagonal = i === 0 || i === 3 ? 0 : Math.PI;
      let a = 0;
      if (inAir) {
        a = airEnv * 0.6;
      } else if (sinceLand >= 0 && sinceLand < 0.3) {
        a = -Math.sin((sinceLand / 0.3) * Math.PI) * 0.14;
      } else if (action === "hello" && leg === "Leg_FL") {
        const up = Math.sin(Math.min(p / 0.2, 1) * (Math.PI / 2)) * (p > 0.85 ? (1 - p) / 0.15 : 1);
        a = up * (1.05 + Math.sin(p * Math.PI * 9) * 0.25);
      } else if (action === "deploy") {
        a = -0.12 * env;
      } else if (action === "scan") {
        a = Math.max(0, Math.sin(p * Math.PI * 4 + i * 1.6)) * 0.08 * env;
      } else if (isTyping && front) {
        const phase = leg === "Leg_FL" ? 0 : Math.PI * 0.85;
        const tap = Math.max(0, Math.sin(t * 9 + phase));
        a = 0.16 + tap * 0.14;
        if (broadcast && tap > 0.98) robotSignal.lastTap = t;
      } else if (walk > 0.1) {
        a = Math.max(0, Math.sin(t * 13 + diagonal)) * 0.38 * walk;
      }
      const next = damp(g.userData.angle ?? 0, a, inAir ? 24 : 14, d);
      g.userData.angle = next;
      q.setFromAxisAngle(legAxes[leg], next);
      g.quaternion.copy(q);
    });
  });

  const n = nodes as Record<string, THREE.Object3D>;
  const eyeCenter = useMemo(
    () => new THREE.Vector3().addVectors(n.Eye_L.position, n.Eye_R.position).multiplyScalar(0.5),
    [n]
  );

  return (
    <group
      {...props}
      onClick={(e) => {
        e.stopPropagation();
        nextInCycle();
      }}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "")}
    >
      <group ref={lift}>
        <group ref={squash}>
          {/* Landing shock ring, flat on the ground */}
          <mesh ref={ring} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
            <ringGeometry args={[0.92, 1, 64]} />
            <meshBasicMaterial color={ACCENT} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>

          {/* Flips and spins rotate around the middle of the body */}
          <group ref={acro} position={[0, CENTER_Y, 0]}>
            <group position={[0, -CENTER_Y, 0]}>
              {/* The model faces +X; turn it toward the camera */}
              <group rotation={[0, -Math.PI / 2, 0]}>
                <group ref={upper}>
                  <Part node={n.Body} materials={materials} />
                  <group ref={head} position={n.Head.position}>
                    <Part node={n.Head} materials={materials} />
                    <group ref={eyeL} position={n.Eye_L.position}>
                      <Part node={n.Eye_L} materials={materials} />
                    </group>
                    <group ref={eyeR} position={n.Eye_R.position}>
                      <Part node={n.Eye_R} materials={materials} />
                    </group>
                    {/* Scan fan: apex at the eyes, opening forward (+X) */}
                    <mesh ref={beam} position={[eyeCenter.x + 2.2, eyeCenter.y - 0.35, 0]} rotation={[0, 0, Math.PI / 2 + 0.16]} scale={[1, 1, 0.08]} visible={false}>
                      <coneGeometry args={[1.6, 4.4, 32, 1, true]} />
                      <meshBasicMaterial color={ACCENT} transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} toneMapped={false} />
                    </mesh>
                  </group>
                  {/* Thruster glow: apex pointing down from the belly */}
                  <mesh ref={thruster} position={[0, 0.25, 0]} rotation={[Math.PI, 0, 0]} visible={false}>
                    <coneGeometry args={[1, 1.7, 24, 1, true]} />
                    <meshBasicMaterial color={ACCENT} transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} toneMapped={false} />
                  </mesh>
                  {LEGS.map((leg) => (
                    <group
                      key={leg}
                      position={n[leg].position}
                      ref={(el) => {
                        legRefs.current[leg] = el;
                      }}
                    >
                      <Part node={n[leg]} materials={materials} />
                    </group>
                  ))}
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

useGLTF.preload(ROBOT_URL);
