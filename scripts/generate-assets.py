#!/usr/bin/env python3
"""Generate crisp multi-platform Vertix Admin app icons (PWA, iOS, Android, macOS, Windows .ico) and OG preview."""

import math
import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ICONS_DIR = ROOT / "assets" / "icons"
ICONS_DIR.mkdir(parents=True, exist_ok=True)


def render_vertix_icon(size: int = 1024, maskable: bool = False) -> Image.Image:
    """Render a high-craft Lagoon-gradient frosted-glass Vertix 'V' app icon."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    px = img.load()

    # Smooth Lagoon diagonal gradient (#3fc4ae -> #14917f -> #0b6e60) + top-left specular sheen
    c1 = (63, 196, 174)
    c2 = (20, 145, 127)
    c3 = (11, 110, 96)

    for y in range(size):
        ny = y / (size - 1)
        for x in range(size):
            nx = x / (size - 1)
            t = min(1.0, max(0.0, nx * 0.52 + ny * 0.62))
            if t < 0.48:
                u = t / 0.48
                r = c1[0] + (c2[0] - c1[0]) * u
                g = c1[1] + (c2[1] - c1[1]) * u
                b = c1[2] + (c2[2] - c1[2]) * u
            else:
                u = (t - 0.48) / 0.52
                r = c2[0] + (c3[0] - c2[0]) * u
                g = c2[1] + (c3[1] - c2[1]) * u
                b = c2[2] + (c3[2] - c2[2]) * u

            # Radial soft white glass sheen near top-left (22%, 14%)
            dx = (nx - 0.22) * 1.15
            dy = (ny - 0.14) * 1.35
            dist = math.sqrt(dx * dx + dy * dy)
            shine = max(0.0, 1.0 - dist / 0.72) ** 2.2 * 64.0
            px[x, y] = (
                int(min(255, r + shine)),
                int(min(255, g + shine)),
                int(min(255, b + shine)),
                255,
            )

    # Subtle glass rings overlay
    overlay = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    od.ellipse(
        [int(-size * 0.22), int(size * 0.52), int(size * 0.58), int(size * 1.32)],
        outline=(255, 255, 255, 42),
        width=max(2, size // 180),
    )
    od.ellipse(
        [int(size * 0.55), int(-size * 0.25), int(size * 1.25), int(size * 0.45)],
        fill=(255, 255, 255, 28),
    )
    img = Image.alpha_composite(img, overlay)

    # Rounded squircle mask for standard (non-maskable) icons
    if not maskable:
        mask = Image.new("L", (size, size), 0)
        md = ImageDraw.Draw(mask)
        pad = int(size * 0.04)
        radius = int(size * 0.23)
        md.rounded_rectangle([pad, pad, size - pad, size - pad], radius=radius, fill=255)
        rounded = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        rounded.paste(img, (0, 0), mask)
        # Crisp 1px-scaled specular border
        border = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        bd = ImageDraw.Draw(border)
        bd.rounded_rectangle(
            [pad, pad, size - pad, size - pad],
            radius=radius,
            outline=(255, 255, 255, 115),
            width=max(2, size // 96),
        )
        img = Image.alpha_composite(rounded, border)

    # Draw crisp geometric Vertix 'V' mark (with soft shadow)
    scale = 0.72 if maskable else 0.82
    cx = size / 2
    cy = size / 2

    def pt(ux, uy):
        # Map 0..24 SVG viewBox coordinates onto icon canvas
        return (
            cx + ((ux - 12.0) / 24.0) * size * scale,
            cy + ((uy - 12.2) / 24.0) * size * scale,
        )

    outer_v = [pt(4.6, 6.2), pt(12.0, 19.3), pt(19.4, 6.2)]
    inner_v = [pt(9.0, 6.2), pt(12.0, 11.7), pt(15.0, 6.2)]

    # Shadow layer
    shadow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    w_outer = max(4, int(size * 0.088 * scale))
    w_inner = max(3, int(size * 0.064 * scale))
    off = max(2, int(size * 0.018))
    sd.line([(x, y + off) for x, y in outer_v], fill=(6, 48, 42, 95), width=w_outer, joint="curve")
    for x, y in outer_v:
        r = w_outer / 2
        sd.ellipse([x - r, y + off - r, x + r, y + off + r], fill=(6, 48, 42, 95))
    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=max(2, size // 44)))
    img = Image.alpha_composite(img, shadow)

    # Crisp white V foreground
    fg = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    fd = ImageDraw.Draw(fg)
    fd.line(outer_v, fill=(255, 255, 255, 255), width=w_outer, joint="curve")
    for x, y in outer_v:
        r = w_outer / 2
        fd.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, 255))

    fd.line(inner_v, fill=(255, 255, 255, 185), width=w_inner, joint="curve")
    for x, y in inner_v:
        r = w_inner / 2
        fd.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, 185))

    return Image.alpha_composite(img, fg)


def main():
    print("Rendering 1024x1024 master Vertix icon...")
    master = render_vertix_icon(1024, maskable=False)
    master_maskable = render_vertix_icon(1024, maskable=True)

    # Standard sizes for Web, iOS, macOS, Linux, Electron
    for sz in [16, 32, 48, 64, 128, 180, 192, 256, 512, 1024]:
        resized = master.resize((sz, sz), Image.Resampling.LANCZOS)
        resized.save(ICONS_DIR / f"icon-{sz}.png", "PNG", optimize=True)

    # iOS Apple Touch Icon (opaque square background so iOS doesn't add black edges)
    apple = master_maskable.resize((180, 180), Image.Resampling.LANCZOS).convert("RGB")
    apple.save(ICONS_DIR / "apple-touch-icon.png", "PNG", optimize=True)

    # Android maskable icons (192 & 512)
    for sz in [192, 512]:
        m = master_maskable.resize((sz, sz), Image.Resampling.LANCZOS)
        m.save(ICONS_DIR / f"icon-{sz}-maskable.png", "PNG", optimize=True)

    # Windows multi-resolution .ico
    master.save(
        ICONS_DIR / "icon.ico",
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)],
    )

    # Crisp scalable SVG favicon
    svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3fc4ae"/>
      <stop offset="48%" stop-color="#14917f"/>
      <stop offset="100%" stop-color="#0b6e60"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#g)" stroke="rgba(255,255,255,0.45)" stroke-width="1.5"/>
  <path d="M16 19L32 47L48 19" fill="none" stroke="#ffffff" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M25.5 19L32 30.8L38.5 19" fill="none" stroke="#ffffff" stroke-opacity="0.72" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
"""
    (ICONS_DIR / "icon.svg").write_text(svg, encoding="utf-8")

    # Open Graph preview (1200x630) from verified screenshot if present, else backdrop
    og_src = Path(
        "/home/machine/.gemini/antigravity/brain/027567b6-27c8-4b05-bc4b-8a4615b946fe/browser_evidence/9750f845-6121-46ca-b0fd-e9cbac0ef71a/final_step_98.png"
    )
    if og_src.exists():
        shot = Image.open(og_src).convert("RGB")
        # Crop / resize smoothly to 1200x630
        target_ratio = 1200 / 630
        w, h = shot.size
        cur_ratio = w / h
        if cur_ratio > target_ratio:
            new_w = int(h * target_ratio)
            left = (w - new_w) // 2
            shot = shot.crop((left, 0, left + new_w, h))
        else:
            new_h = int(w / target_ratio)
            shot = shot.crop((0, 0, w, new_h))
        og = shot.resize((1200, 630), Image.Resampling.LANCZOS)
        og.save(ROOT / "assets" / "og-preview.png", "PNG", optimize=True)
        print("Created assets/og-preview.png from live dashboard capture")

    print("All icons generated successfully in", ICONS_DIR)


if __name__ == "__main__":
    main()
