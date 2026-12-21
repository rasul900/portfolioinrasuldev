"""Chroma-key the green-screen portrait into a transparent WebP.

Usage: python3 scripts/cutout-intro.py <input.jpg> <output.webp>
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
a = np.asarray(im).astype(np.float32)
r, g, b = a[..., 0], a[..., 1], a[..., 2]

# How "green" a pixel is: green dominance over the other two channels.
dom = g - np.maximum(r, b)
t0, t1 = 18.0, 70.0
alpha = np.clip(1.0 - (dom - t0) / (t1 - t0), 0, 1)

# Despill: pull leftover green out of edge pixels.
g2 = np.minimum(g, np.maximum(r, b) + 4)
rgb = np.stack([r, g2, b], axis=-1)

# Slightly tighten + soften the matte to kill the green halo.
m = Image.fromarray((alpha * 255).astype(np.uint8))
m = m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
alpha = np.asarray(m).astype(np.float32) / 255.0

res = np.dstack([np.clip(rgb, 0, 255), alpha * 255]).astype(np.uint8)
img = Image.fromarray(res, "RGBA")
bbox = img.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
img = img.crop(bbox)
img.save(out, "WEBP", quality=92, method=6)
print("saved", out, img.size)
