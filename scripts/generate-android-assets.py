"""Génère, à partir de docs/logo.png, les visuels nécessaires à l'app Android (TWA) et
à sa fiche Google Play. Script ponctuel, pas exécuté par l'app ni le build : à relancer
si le logo change.

- public/icons/android/maskable-icon-{192,512}.png : icônes « maskable » du manifeste.
  Android découpe l'icône selon la forme du lanceur (cercle, squircle…) : le logo doit
  tenir dans la zone de sécurité (cercle de 80 % du côté), sur un fond plein.
- public/icons/android/monochrome-icon-512.png : icône monochrome (icônes thématiques
  Android 13+), silhouette du logo sur fond transparent.
- android/store/icon-512.png : icône haute résolution de la fiche Play Store (carrée,
  pleine, Google applique lui-même l'arrondi).
- android/store/feature-graphic.png : bannière 1024x500 de la fiche Play Store.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
BG_COLOR = "#f6f3ee"
INK_COLOR = "#1f1d1a"
MUTED_COLOR = "#8f877c"
ACCENT_COLOR = "#a0673f"

# Part du côté de l'icône occupée par le logo. La zone de sécurité d'une icône maskable
# est un cercle de 80 % du côté ; le logo étant à peu près carré, 58 % reste dedans.
MASKABLE_LOGO_RATIO = 0.58
STORE_ICON_LOGO_RATIO = 0.72

logo = Image.open(ROOT / "docs" / "logo.png").convert("RGBA")


def logo_on_background(size: int, logo_ratio: float) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), BG_COLOR)
    logo_size = round(size * logo_ratio)
    resized = logo.resize((logo_size, logo_size), Image.LANCZOS)
    offset = (size - logo_size) // 2
    canvas.paste(resized, (offset, offset), resized)

    return canvas.convert("RGB")


def monochrome_icon(size: int) -> Image.Image:
    logo_size = round(size * MASKABLE_LOGO_RATIO)
    alpha = logo.resize((logo_size, logo_size), Image.LANCZOS).getchannel("A")
    silhouette = Image.new("RGBA", (logo_size, logo_size), (255, 255, 255, 0))
    silhouette.putalpha(alpha)
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    offset = (size - logo_size) // 2
    canvas.paste(silhouette, (offset, offset), silhouette)

    return canvas


def feature_graphic() -> Image.Image:
    width, height = 1024, 500
    canvas = Image.new("RGB", (width, height), BG_COLOR)
    draw = ImageDraw.Draw(canvas)

    logo_size = 300
    resized = logo.resize((logo_size, logo_size), Image.LANCZOS)
    logo_x = 80
    canvas.paste(resized, (logo_x, (height - logo_size) // 2), resized)

    title_font = ImageFont.truetype("C:/Windows/Fonts/georgiab.ttf", 64)
    subtitle_font = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 30)
    accent_font = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 24)

    text_x = logo_x + logo_size + 60
    y = height // 2 - 140
    for line in ["La liste", "à mamie"]:
        draw.text((text_x, y), line, font=title_font, fill=INK_COLOR)
        y += 76

    draw.text((text_x, y + 10), "Votre liste de courses,", font=subtitle_font, fill=MUTED_COLOR)
    draw.text((text_x, y + 50), "simple et hors-ligne", font=subtitle_font, fill=MUTED_COLOR)
    draw.text((text_x, y + 108), "SANS PUB · SANS COMPTE", font=accent_font, fill=ACCENT_COLOR)

    return canvas


def main() -> None:
    icons_dir = ROOT / "public" / "icons" / "android"
    store_dir = ROOT / "android" / "store"
    store_dir.mkdir(parents=True, exist_ok=True)

    for size in (192, 512):
        logo_on_background(size, MASKABLE_LOGO_RATIO).save(icons_dir / f"maskable-icon-{size}x{size}.png")

    monochrome_icon(512).save(icons_dir / "monochrome-icon-512x512.png")
    logo_on_background(512, STORE_ICON_LOGO_RATIO).save(store_dir / "icon-512.png")
    feature_graphic().save(store_dir / "feature-graphic.png")
    print("Visuels Android générés.")


main()
