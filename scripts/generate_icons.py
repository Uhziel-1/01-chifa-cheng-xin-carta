from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT_DIR = Path(__file__).resolve().parent.parent / "icons"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def make_icon(size: int, filename: str, maskable: bool = False) -> None:
    bg = "#991B1B"
    fg = "#FAF7F2"
    accent = "#FDE68A"

    img = Image.new("RGBA", (size, size), bg)
    draw = ImageDraw.Draw(img)

    # Subtle inner border when not maskable
    pad = int(size * (0.16 if maskable else 0.08))
    if not maskable:
        draw.rounded_rectangle(
            [pad, pad, size - pad, size - pad],
            radius=int(size * 0.14),
            outline="#7F1D1D",
            width=max(3, size // 64),
        )

    # Load clean sans-serif font or fallback
    font_size = int(size * (0.36 if maskable else 0.42))
    sub_size = int(size * (0.10 if maskable else 0.11))
    font = None
    sub_font = None
    for candidate in [
        "C:/Windows/Fonts/segoeuib.ttf",
        "C:/Windows/Fonts/arialbd.ttf",
        "C:/Windows/Fonts/calibrib.ttf",
    ]:
        if Path(candidate).exists():
            font = ImageFont.truetype(candidate, font_size)
            sub_font = ImageFont.truetype(candidate, sub_size)
            break
    if font is None:
        font = ImageFont.load_default()
        sub_font = ImageFont.load_default()

    # Main monogram "CX"
    text = "CX"
    bbox = draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    tx = (size - tw) / 2 - bbox[0]
    ty = (size - th) / 2 - bbox[1] - int(size * 0.06)
    draw.text((tx, ty), text, fill=fg, font=font)

    # Subtitle "CARTA"
    sub = "CARTA"
    sb = draw.textbbox((0, 0), sub, font=sub_font)
    sw = sb[2] - sb[0]
    sx = (size - sw) / 2 - sb[0]
    sy = ty + th + int(size * 0.06)
    draw.text((sx, sy), sub, fill=accent, font=sub_font)

    img.save(OUT_DIR / filename, format="PNG")


make_icon(192, "icon-192.png", maskable=False)
make_icon(512, "icon-512.png", maskable=False)
make_icon(512, "icon-maskable-512.png", maskable=True)
print("Iconos generados OK en", OUT_DIR)
