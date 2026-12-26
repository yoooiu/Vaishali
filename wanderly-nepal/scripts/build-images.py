# -*- coding: utf-8 -*-
"""Rebuild the optimized site images from scripts/images-src.

Usage:  python scripts/build-images.py

Outputs:
  public/images/<name>-600.webp, <name>-800.webp   (tours + collections)
  public/images/hero-nepal-1200.webp, -2000.webp
  public/images/og-cover.jpg                        (1200x630 social card)
  public/favicon.ico, favicon-32.png, apple-touch-icon.png
"""
from __future__ import annotations

import io
import os
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "scripts" / "images-src"
OUT = ROOT / "public" / "images"
PUBLIC = ROOT / "public"

WIDE = [
    "pokhara", "poonhill", "kathmandu", "lumbini", "chitwan", "everest",
    "nagarkot", "ilam", "collection-mountain", "collection-culture",
]


def save_webp(im: Image.Image, path: Path, quality: int) -> int:
    im.save(path, "WEBP", quality=quality, method=6)
    return path.stat().st_size


def resize_w(im: Image.Image, width: int) -> Image.Image:
    if im.width == width:
        return im
    h = round(im.height * width / im.width)
    return im.resize((width, h), Image.LANCZOS)


def build_photos() -> None:
    manifest = []
    for name in WIDE:
        im = Image.open(SRC / f"{name}.jpg").convert("RGB")
        small = resize_w(im, 600)
        large = resize_w(im, 800)
        s1 = save_webp(small, OUT / f"{name}-600.webp", 58)
        s2 = save_webp(large, OUT / f"{name}-800.webp", 46)
        manifest.append((name, small.size, s1, large.size, s2))

    # Collection "Wild adventures" is a portrait frame; crop it to a square
    # (the card + dialog both crop to roughly square) and add a hair of blur
    # so the tall grass compresses cleanly.
    im = Image.open(SRC / "collection-wild.jpg").convert("RGB")
    sq = im.crop((0, 300, 1000, 1300)).filter(ImageFilter.GaussianBlur(1.1))
    small = sq.resize((600, 600), Image.LANCZOS)
    large = sq.resize((800, 800), Image.LANCZOS)
    s1 = save_webp(small, OUT / "collection-wild-600.webp", 56)
    s2 = save_webp(large, OUT / "collection-wild-800.webp", 44)
    manifest.append(("collection-wild", small.size, s1, large.size, s2))

    hero = Image.open(SRC / "hero-nepal.jpg").convert("RGB")
    h1 = resize_w(hero, 1200)
    s1 = save_webp(h1, OUT / "hero-nepal-1200.webp", 62)
    s2 = save_webp(hero, OUT / "hero-nepal-2000.webp", 52)
    manifest.append(("hero-nepal", h1.size, s1, hero.size, s2))

    total = 0
    for name, s_sz, s1, l_sz, s2 in manifest:
        total += s1 + s2
        print(f"{name:20s} {s_sz[0]}x{s_sz[1]} {s1/1024:5.1f}KB | {l_sz[0]}x{l_sz[1]} {s2/1024:5.1f}KB")
    print(f"photo variants total: {total/1024:.0f} KB")


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(os.path.join(r"C:\Windows\Fonts", name), size)


def build_og() -> None:
    hero = Image.open(SRC / "hero-nepal.jpg").convert("RGB")
    # 1200x630 cover crop, favouring the boats in the lower half.
    w = 1200
    h = round(hero.height * w / hero.width)  # 801
    scaled = resize_w(hero, w)
    top = min(max(0, 150), h - 630)
    card = scaled.crop((0, top, w, top + 630)).convert("RGBA")

    # Left-to-right forest-green veil so the type stays readable over the boats.
    veil = Image.new("RGBA", (w, 630), (0, 0, 0, 0))
    vd = ImageDraw.Draw(veil)
    for x in range(w):
        if x < 620:
            a = 232
        elif x < 1000:
            a = round(232 * (1 - (x - 620) / 380))
        else:
            a = 0
        vd.line([(x, 0), (x, 630)], fill=(10, 31, 26, a))
    # Soft bottom band for the wordmark line.
    bottom = Image.new("RGBA", (w, 630), (0, 0, 0, 0))
    bd = ImageDraw.Draw(bottom)
    for y in range(430, 630):
        a = round(150 * ((y - 430) / 200) ** 1.4)
        bd.line([(0, y), (w, y)], fill=(8, 24, 20, a))
    card.alpha_composite(veil)
    card.alpha_composite(bottom)

    d = ImageDraw.Draw(card)
    cream = (247, 242, 232)
    sun = (255, 210, 122)
    ink_soft = (200, 208, 197)

    # Eyebrow
    d.text((76, 92), "NEPAL ONLY  ·  SMALL GROUPS  ·  LOCAL HOSTS",
           font=font("segoeuib.ttf", 19), fill=sun)
    # Headline
    serif = font("georgia.ttf", 108)
    serif_i = font("georgiai.ttf", 108)
    d.text((72, 132), "Go where", font=serif, fill=cream)
    x = 72
    w_home = d.textlength("home", font=serif_i)
    d.text((x, 244), "home", font=serif_i, fill=sun)
    x += w_home + 26
    d.text((x, 244), "is wild.", font=serif, fill=cream)
    # Sub line
    d.text((76, 398), "Handpicked small-group journeys across Nepal.",
           font=font("segoeui.ttf", 28), fill=ink_soft)
    # Brand strip
    d.line([(76, 500), (1124, 500)], fill=(247, 242, 232, 60), width=1)
    d.text((76, 530), "VAISHALI HOLIDAYS", font=font("georgiab.ttf", 34), fill=cream)
    d.text((1124, 536), "Explore Nepal. Experience More.",
           font=font("georgiai.ttf", 27), fill=sun, anchor="ra")

    out = OUT / "og-cover.jpg"
    card.convert("RGB").save(out, "JPEG", quality=78, optimize=True, progressive=True)
    print(f"og-cover.jpg {out.stat().st_size/1024:.0f} KB")


def rounded_tile(size: int, radius: int, bg=(247, 242, 232, 255), inset: int = 0) -> Image.Image:
    logo = Image.open(OUT / "logo.webp").convert("RGBA")
    art = logo.crop((8, 45, 172, 209))
    tile = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    td = ImageDraw.Draw(tile)
    if radius:
        td.rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=bg)
    else:
        td.rectangle([0, 0, size - 1, size - 1], fill=bg)
    side = size - inset * 2
    tile.alpha_composite(art.resize((side, side), Image.LANCZOS), (inset, inset))
    return tile


def build_favicons() -> None:
    big = rounded_tile(256, 58, inset=18)
    ico = big.resize((64, 64), Image.LANCZOS)
    ico.save(PUBLIC / "favicon.ico", format="ICO", sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
    big.resize((32, 32), Image.LANCZOS).save(PUBLIC / "favicon-32.png", optimize=True)
    # iOS masks the corners itself, so keep the touch icon opaque and full-bleed.
    touch = rounded_tile(180, 0, inset=14)
    touch.convert("RGB").save(PUBLIC / "apple-touch-icon.png", optimize=True)
    for f in ("favicon.ico", "favicon-32.png", "apple-touch-icon.png"):
        print(f"{f}: {(PUBLIC / f).stat().st_size/1024:.1f} KB")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    build_photos()
    build_og()
    build_favicons()
