"""Generates PWA icons into ./public. Run: python3 scripts/make-icons.py (needs Pillow)."""
from PIL import Image, ImageDraw
import os

OUT = os.path.join(os.path.dirname(__file__), '..', 'public')
GREEN_TOP, GREEN_BOT = (16, 185, 129), (4, 120, 87)

def gradient(size):
    img = Image.new('RGB', (size, size))
    px = img.load()
    for y in range(size):
        t = y / (size - 1)
        c = tuple(int(GREEN_TOP[i] + (GREEN_BOT[i] - GREEN_TOP[i]) * t) for i in range(3))
        for x in range(size):
            px[x, y] = c
    return img

def bag(draw, size, scale):
    # white shopping bag centered, scale = fraction of canvas
    s = size * scale
    cx, cy = size / 2, size / 2 + s * 0.06
    w, h = s * 0.62, s * 0.58
    x0, y0, x1, y1 = cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2
    draw.rounded_rectangle([x0, y0, x1, y1], radius=s * 0.09, fill=(255, 255, 255))
    # handle
    hw = w * 0.5
    lw = max(2, int(s * 0.06))
    draw.arc([cx - hw / 2, y0 - h * 0.38, cx + hw / 2, y0 + h * 0.3], 180, 360, fill=(255, 255, 255), width=lw)
    # smile
    sw = max(2, int(s * 0.045))
    draw.arc([cx - w * 0.22, cy - h * 0.12, cx + w * 0.22, cy + h * 0.22], 20, 160, fill=GREEN_BOT, width=sw)

def rounded_icon(size, scale, radius_frac):
    base = gradient(size).convert('RGBA')
    d = ImageDraw.Draw(base)
    bag(d, size, scale)
    mask = Image.new('L', (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * radius_frac), fill=255)
    out = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    out.paste(base, (0, 0), mask)
    return out

def full_bleed(size, scale):
    base = gradient(size).convert('RGBA')
    bag(ImageDraw.Draw(base), size, scale)
    return base

rounded_icon(192, 0.62, 0.22).save(os.path.join(OUT, 'pwa-192.png'))
rounded_icon(512, 0.62, 0.22).save(os.path.join(OUT, 'pwa-512.png'))
full_bleed(512, 0.46).save(os.path.join(OUT, 'pwa-maskable-512.png'))   # safe zone: content within central 80%
full_bleed(180, 0.62).convert('RGB').save(os.path.join(OUT, 'apple-touch-icon.png'))  # iOS rounds corners itself
rounded_icon(64, 0.66, 0.22).save(os.path.join(OUT, 'favicon.png'))
print('icons written to', os.path.abspath(OUT))
