"""Génère public/og-image.png (1200x630) à partir de docs/logo.png pour les balises
Open Graph / Twitter Card. Script ponctuel, pas exécuté par l'app ni le build.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
WIDTH, HEIGHT = 1200, 630
BG_COLOR = "#f6f3ee"
INK_COLOR = "#1f1d1a"
MUTED_COLOR = "#8f877c"
ACCENT_COLOR = "#a0673f"

canvas = Image.new("RGB", (WIDTH, HEIGHT), BG_COLOR)
draw = ImageDraw.Draw(canvas)

logo = Image.open(ROOT / "docs" / "logo.png").convert("RGBA")
logo_size = 280
logo = logo.resize((logo_size, logo_size), Image.LANCZOS)
logo_x = 90
logo_y = (HEIGHT - logo_size) // 2
canvas.paste(logo, (logo_x, logo_y), logo)

title_font = ImageFont.truetype("C:/Windows/Fonts/georgiab.ttf", 64)
subtitle_font = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 32)
accent_font = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 26)

text_x = logo_x + logo_size + 70
text_right = WIDTH - 80

title_lines = ["La liste", "à mamie"]
title_y = HEIGHT // 2 - 150
for line in title_lines:
    draw.text((text_x, title_y), line, font=title_font, fill=INK_COLOR)
    title_y += 78

subtitle = "La liste de courses simple,"
subtitle2 = "gratuite et installable"
draw.text((text_x, title_y + 10), subtitle, font=subtitle_font, fill=MUTED_COLOR)
draw.text((text_x, title_y + 52), subtitle2, font=subtitle_font, fill=MUTED_COLOR)

badge_text = "100 % GRATUIT · HORS-LIGNE"
draw.text((text_x, title_y + 110), badge_text, font=accent_font, fill=ACCENT_COLOR)

out_path = ROOT / "public" / "og-image.png"
canvas.save(out_path, "PNG")
print(f"Écrit {out_path} ({WIDTH}x{HEIGHT})")
