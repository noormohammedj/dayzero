#!/usr/bin/env python3
"""TheDayZero · dry-brush masks for photos (assets/scene/brush-1.webp, brush-2.webp).
Each file is black with the brush shape in the alpha channel, used as a CSS mask-image.
Run from the repo root:  python3 tools/site/brush.py   (needs numpy and Pillow)"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
W, H = 1200, 900

def brush(seed, slope, out):
    r = np.random.default_rng(seed)
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im)
    n = 15
    for i in range(n):
        k = i / (n - 1); y = 110 + k * (H - 220)
        half = 330 + 210 * np.sin(np.pi * min(1, max(0, k * .9 + .08))) + r.uniform(-60, 60)
        cx = W / 2 + r.uniform(-50, 50); thick = r.uniform(62, 92); bristles = int(thick * 1.1)
        for b in range(bristles):
            off = (b / bristles - .5) * thick + r.uniform(-1.5, 1.5)
            dry = r.random() < .3 + .5 * abs(b / bristles - .5)      # outer bristles run dry sooner
            x0 = cx - half + r.exponential(26) * (2.6 if dry else 1); x1 = cx + half - r.exponential(48) * (3 if dry else 1)
            x = x0; w = int(r.integers(1, 4)); pts = []
            while x < x1:
                pts.append((x, y + off - (x - cx) * slope + 7 * np.sin((x + i * 70) / 190))); x += 30
            if len(pts) > 1: d.line(pts, fill=255, width=w)
            for _ in range(int(r.integers(0, 3))):                    # skips near the tail
                gx = x1 - r.exponential(70); gy = y + off - (gx - cx) * slope + 7 * np.sin((gx + i * 70) / 190)
                d.line([(gx, gy), (gx + r.uniform(8, 46), gy - 4)], fill=0, width=w + 1)
    core = Image.new('L', (W, H), 0)
    ImageDraw.Draw(core).polygon([(W/2 + sx, H/2 + sy - sx * slope) for sx, sy in [(-390, -200), (-120, -300), (290, -285), (430, -90), (400, 190), (120, 290), (-290, 280), (-430, 80)]], fill=255)
    a = np.maximum(np.asarray(im), np.asarray(core.filter(ImageFilter.GaussianBlur(3))))
    im = Image.fromarray(a); d = ImageDraw.Draw(im)
    for _ in range(170):                                             # spatter
        t = r.uniform(0, 2 * np.pi); q = 1 + abs(r.normal(0, .13)); x = W/2 + np.cos(t) * 500 * q; yy = H/2 + np.sin(t) * 370 * q - (x - W/2) * slope * .5
        s = abs(r.normal(0, 2.6)) + .8; d.ellipse([x - s * 1.7, yy - s, x + s * 1.7, yy + s], fill=255)
    a = np.asarray(im.filter(ImageFilter.GaussianBlur(.7)))
    rgba = np.zeros((H, W, 4), np.uint8); rgba[..., 3] = a
    Image.fromarray(rgba).resize((900, 675), Image.LANCZOS).save(out, quality=60, method=6)

brush(4, .16, 'assets/scene/brush-1.webp')
brush(11, .10, 'assets/scene/brush-2.webp')
