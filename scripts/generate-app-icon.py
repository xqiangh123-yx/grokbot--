#!/usr/bin/env python3
"""Generate a 1024x1024 voxel-style App Store icon with no alpha and no rounded mask."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT_1024 = ROOT / "app-store" / "AppIcon-1024.png"
ICONSET = ROOT / "ios-template" / "App" / "App" / "Assets.xcassets" / "AppIcon.appiconset"
PUBLIC = ROOT / "public"

SIZES = {
    "Icon-20.png": 20,
    "Icon-29.png": 29,
    "Icon-40.png": 40,
    "Icon-58.png": 58,
    "Icon-60.png": 60,
    "Icon-76.png": 76,
    "Icon-80.png": 80,
    "Icon-87.png": 87,
    "Icon-120.png": 120,
    "Icon-152.png": 152,
    "Icon-167.png": 167,
    "Icon-180.png": 180,
    "Icon-1024.png": 1024,
}


def voxel(draw: ImageDraw.ImageDraw, x, y, s, top, left, right):
    # isometric-ish cube
    h = int(s * 0.55)
    top_pts = [(x, y), (x + s, y - h // 2), (x + 2 * s, y), (x + s, y + h // 2)]
    left_pts = [(x, y), (x + s, y + h // 2), (x + s, y + h // 2 + s), (x, y + s)]
    right_pts = [(x + s, y + h // 2), (x + 2 * s, y), (x + 2 * s, y + s), (x + s, y + h // 2 + s)]
    draw.polygon(top_pts, fill=top)
    draw.polygon(left_pts, fill=left)
    draw.polygon(right_pts, fill=right)


def draw_icon(size=1024) -> Image.Image:
    img = Image.new("RGB", (size, size), "#1b1338")
    d = ImageDraw.Draw(img)
    # star field
    for i in range(80):
        x = (i * 97) % size
        y = (i * 53) % (size // 2)
        c = "#ffe135" if i % 3 == 0 else "#e0f2fe"
        d.rectangle([x, y, x + max(2, size // 180), y + max(2, size // 180)], fill=c)
    # moon
    d.ellipse([int(size * 0.72), int(size * 0.08), int(size * 0.88), int(size * 0.24)], fill="#fff59d")

    # grass island
    island_y = int(size * 0.70)
    d.polygon(
        [
            (int(size * 0.08), island_y),
            (int(size * 0.50), int(size * 0.58)),
            (int(size * 0.92), island_y),
            (int(size * 0.50), int(size * 0.86)),
        ],
        fill="#3fa336",
    )
    d.polygon(
        [
            (int(size * 0.08), island_y),
            (int(size * 0.50), int(size * 0.86)),
            (int(size * 0.50), int(size * 0.94)),
            (int(size * 0.08), int(size * 0.78)),
        ],
        fill="#7a4d2c",
    )
    d.polygon(
        [
            (int(size * 0.92), island_y),
            (int(size * 0.50), int(size * 0.86)),
            (int(size * 0.50), int(size * 0.94)),
            (int(size * 0.92), int(size * 0.78)),
        ],
        fill="#6d4324",
    )

    # flask
    fx, fy, fs = int(size * 0.10), int(size * 0.46), int(size * 0.09)
    voxel(d, fx, fy, fs, "#67e8f9", "#0891b2", "#22d3ee")
    d.rectangle([fx + fs, fy - fs, fx + fs + fs // 2, fy], fill="#a5f3fc")

    # blue voxel hero
    cx, cy, cs = int(size * 0.30), int(size * 0.40), int(size * 0.16)
    voxel(d, cx, cy, cs, "#7dd3fc", "#0284c7", "#38bdf8")
    # face plate
    face = [cx + int(cs * 0.35), cy + int(cs * 0.15), cx + int(cs * 1.55), cy + int(cs * 0.95)]
    d.rounded_rectangle(face, radius=size // 40, fill="#38bdf8", outline="#141026", width=max(4, size // 80))
    eye = max(8, size // 40)
    d.rectangle([face[0] + size // 18, face[1] + size // 22, face[0] + size // 18 + eye, face[1] + size // 22 + eye], fill="#141026")
    d.rectangle([face[2] - size // 12, face[1] + size // 22, face[2] - size // 12 + eye, face[1] + size // 22 + eye], fill="#141026")
    d.rectangle([face[0] + size // 14, face[1] + size // 28, face[0] + size // 14 + eye // 3, face[1] + size // 28 + eye // 3], fill="#ffffff")
    d.ellipse([face[0] + size // 30, face[3] - size // 16, face[0] + size // 16, face[3] - size // 28], fill="#ff5ca8")
    d.ellipse([face[2] - size // 14, face[3] - size // 16, face[2] - size // 28, face[3] - size // 28], fill="#ff5ca8")
    d.arc([face[0] + size // 16, face[3] - size // 12, face[2] - size // 16, face[3] - size // 40], 20, 160, fill="#141026", width=max(4, size // 90))
    # pink rocket cap
    voxel(d, cx + int(cs * 0.25), cy - int(cs * 0.55), int(cs * 0.7), "#fb7185", "#e11d48", "#f43f5e")

    # gold star badge
    sx, sy, sr = int(size * 0.78), int(size * 0.62), int(size * 0.08)
    d.regular_polygon((sx, sy, sr), 5, rotation=90, fill="#ffe135", outline="#141026")

    # title bar
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/wqy/wqy-microhei.ttc", size // 11)
        small = ImageFont.truetype("/usr/share/fonts/truetype/wqy/wqy-microhei.ttc", size // 18)
    except Exception:
        font = ImageFont.load_default()
        small = font
    d.rounded_rectangle([int(size * 0.12), int(size * 0.06), int(size * 0.88), int(size * 0.20)], radius=size // 30, fill="#ffe135", outline="#141026", width=max(6, size // 70))
    d.text((size * 0.50, size * 0.13), "酷词炼金屋", font=font, fill="#141026", anchor="mm")
    d.text((size * 0.50, size * 0.90), "炼出酷词", font=small, fill="#ffe135", anchor="mm")
    return img


def main():
    OUT_1024.parent.mkdir(parents=True, exist_ok=True)
    ICONSET.mkdir(parents=True, exist_ok=True)
    PUBLIC.mkdir(parents=True, exist_ok=True)
    icon = draw_icon(1024)
    icon.save(OUT_1024, format="PNG")
    icon.save(PUBLIC / "apple-touch-icon.png", format="PNG")
    for name, sz in SIZES.items():
        icon.resize((sz, sz), Image.Resampling.LANCZOS).save(ICONSET / name, format="PNG")
    print("wrote", OUT_1024)


if __name__ == "__main__":
    main()
