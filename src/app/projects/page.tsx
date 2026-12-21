import Link from "next/link";
import { projects } from "@/data/projects";
import { ProjectCard } from "@/components/projects/project-card";
import { BlueprintHeader } from "@/components/scenes/blueprint-header";
import { Footer } from "@/components/layout/footer";

export const metadata = {
  title: "Barcha loyihalar — ABDURASUL DEV",
  description: "Abdurasul tomonidan yaratilgan 150 ta digital loyiha katalogi.",
};

export default function AllProjectsPage() {
  return (
    <main className="min-h-screen bg-[#0a0908] px-5 pt-28 md:px-10">
      <div className="mx-auto max-w-7xl">
        <Link href="/#projects" className="text-slate text-sm transition-colors hover:text-white">← Bosh sahifaga qaytish</Link>
        <BlueprintHeader total={projects.length} />
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => <ProjectCard key={project.slug} project={project} index={index} />)}
        </div>
      </div>
      <Footer />
    </main>
  );
}
