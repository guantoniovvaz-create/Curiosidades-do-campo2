#!/usr/bin/env python3
"""Capa (thumbnail) chamativa 1080x1920 para os shorts e reels.

Uso:
  # 1) quadro sem legenda (o close mais expressivo do episódio):
  npx remotion still src/index.ts <Comp> out/thumb_raw.png --frame=<N> --props='{"thumb":true}' \
      --gl=swangle --browser-executable=<chrome>
  # 2) capa:
  python3 scripts/thumb.py --img out/thumb_raw.png --text "ROÇA PELADA|VIROU VALETA" --out out/thumb.jpg \
      [--circle 540,1100,170] [--tag "VOCÊ SABIA?"]

Regras da capa (pedido do dono): rosto grande e expressivo, cor forte, 2 a 4 palavras em MAIÚSCULAS com contorno
preto grosso (a 2ª linha em amarelo), texto entre 9% e 40% da altura (fora da interface do TikTok/Shorts) e,
se ajudar, um círculo vermelho no detalhe curioso. Sai em JPEG < 2 MB (limite do YouTube).
"""
import argparse
import os

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

W, H = 1080, 1920
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, "..", "public", "fonts", "nunito-latin-900-normal.woff2")
COLORS = ["#ffffff", "#ffd21f", "#ffffff", "#ffd21f"]


def cover(img):
    s = max(W / img.width, H / img.height)
    img = img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)
    x, y = (img.width - W) // 2, (img.height - H) // 2
    return img.crop((x, y, x + W, y + H))


def vignette(img, strength=0.42):
    w, h = W // 8, H // 8
    m = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(m)
    for i in range(40):
        f = i / 40
        d.ellipse((-w * 0.35 + f * w * 0.45, -h * 0.25 + f * h * 0.32,
                   w * 1.35 - f * w * 0.45, h * 1.25 - f * h * 0.32), fill=int(255 * f))
    m = m.resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(60))
    dark = ImageEnhance.Brightness(img).enhance(1 - strength)
    return Image.composite(img, dark, m)


def fit_font(text, maxw, start=200, low=90):
    size = start
    while size > low:
        f = ImageFont.truetype(FONT, size)
        if f.getbbox(text, stroke_width=int(size * 0.09))[2] <= maxw:
            return f
        size -= 6
    return ImageFont.truetype(FONT, low)


def text_block(lines):
    fonts = [fit_font(t, 960) for t in lines]
    hs = [f.getbbox(t)[3] - f.getbbox(t)[1] for f, t in zip(fonts, lines)]
    pad = 26
    bh = sum(hs) + pad * (len(lines) + 1) + 60
    layer = Image.new("RGBA", (W, bh), (0, 0, 0, 0))
    y = pad
    for i, (f, t, h) in enumerate(zip(fonts, lines, hs)):
        sw = int(f.size * 0.09)
        bb = f.getbbox(t, stroke_width=sw)
        x = (W - (bb[2] - bb[0])) // 2 - bb[0]
        top = y - f.getbbox(t)[1]
        sh = Image.new("RGBA", layer.size, (0, 0, 0, 0))
        ImageDraw.Draw(sh).text((x + 10, top + 14), t, font=f, fill=(0, 0, 0, 170), stroke_width=sw,
                                stroke_fill=(0, 0, 0, 170))
        layer = Image.alpha_composite(layer, sh.filter(ImageFilter.GaussianBlur(8)))
        ImageDraw.Draw(layer).text((x, top), t, font=f, fill=COLORS[i % 4], stroke_width=sw, stroke_fill="#111111")
        y += h + pad
    return layer.rotate(-3, resample=Image.BICUBIC, expand=True)


def ring(img, cx, cy, r):
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(lay).ellipse((cx - r, cy - r, cx + r, cy + r), outline=(0, 0, 0, 160), width=30)
    glow = lay.filter(ImageFilter.GaussianBlur(10))
    ImageDraw.Draw(glow).ellipse((cx - r, cy - r, cx + r, cy + r), outline="#ff2a2a", width=18)
    return Image.alpha_composite(img, glow)


def tag(img, text):
    f = ImageFont.truetype(FONT, 64)
    bb = f.getbbox(text)
    w, h = bb[2] - bb[0] + 60, bb[3] - bb[1] + 40
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    x, y = (W - w) // 2, int(H * 0.085)
    d.rounded_rectangle((x, y, x + w, y + h), radius=h // 2, fill="#e3261f", outline="#111111", width=6)
    d.text((x + 30 - bb[0], y + 20 - bb[1]), text, font=f, fill="#ffffff")
    return Image.alpha_composite(img, lay)


def brand(img, text):
    """marca fixa do canal no rodapé (mesmo lugar em toda capa: o perfil vira coleção)"""
    f = ImageFont.truetype(FONT, 46)
    bb = f.getbbox(text)
    w, h = bb[2] - bb[0] + 56, bb[3] - bb[1] + 34
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    x, y = 48, int(H * 0.80)
    d.rounded_rectangle((x + 6, y + 8, x + w + 6, y + h + 8), radius=h // 2, fill=(0, 0, 0, 120))
    d.rounded_rectangle((x, y, x + w, y + h), radius=h // 2, fill="#1d6b3a", outline="#111111", width=6)
    d.text((x + 28 - bb[0], y + 17 - bb[1]), text, font=f, fill="#ffffff")
    return Image.alpha_composite(img, lay)


def photo_look(img):
    """quadro do vídeo: mais cor e contraste, vinheta e faixa escura no alto atrás do texto"""
    img = ImageEnhance.Color(img).enhance(1.32)
    img = ImageEnhance.Contrast(img).enhance(1.12)
    img = img.filter(ImageFilter.UnsharpMask(radius=3, percent=70, threshold=2))
    img = vignette(img).convert("RGBA")

    # faixa escura suave no alto, atrás do texto, para ler em qualquer fundo
    grad = Image.new("L", (1, 256))
    for i in range(256):
        grad.putpixel((0, i), int(150 * max(0.0, 1 - i / 255) ** 1.4))
    shade = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    shade.putalpha(Image.new("L", (W, H), 0))
    shade.paste(Image.new("RGBA", (W, H // 2), (0, 0, 0, 255)), (0, 0), grad.resize((W, H // 2)))
    img = Image.alpha_composite(img, shade)

    return img


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--img", required=True)
    ap.add_argument("--text", required=True, help="linhas separadas por |, 2 a 4 palavras no total")
    ap.add_argument("--out", required=True)
    ap.add_argument("--circle", help="x,y,r do detalhe a destacar (coordenadas da capa 1080x1920)")
    ap.add_argument("--tag", help="selo pequeno acima do texto, ex.: VOCÊ SABIA?")
    ap.add_argument("--art", action="store_true",
                    help="--img é a arte do molde de capa (composição Capa): sem escurecer nem vinheta")
    ap.add_argument("--brand", default="CURIOSIDADES DO CAMPO", help="marca no rodapé ('' para tirar)")
    ap.add_argument("--ypos", type=float, default=None, help="altura do título (fração da capa); ex.: 0.54 para o título embaixo, logo acima da marca")
    a = ap.parse_args()

    img = cover(Image.open(a.img).convert("RGB"))
    if a.art:
        img = img.convert("RGBA")
    else:
        img = photo_look(img)
    if a.circle:
        cx, cy, r = (int(v) for v in a.circle.split(","))
        img = ring(img, cx, cy, r)
    lines = [t.strip().upper() for t in a.text.split("|") if t.strip()]
    blk = text_block(lines)
    y0 = a.ypos if a.ypos is not None else (0.15 if a.tag else 0.1)
    img.alpha_composite(blk, ((W - blk.width) // 2, int(H * y0)))
    if a.tag:
        img = tag(img, a.tag.upper())
    if a.brand:
        img = brand(img, a.brand.upper())

    out = img.convert("RGB")
    q = 92
    while True:
        out.save(a.out, "JPEG", quality=q, optimize=True)
        if os.path.getsize(a.out) < 1_900_000 or q <= 70:
            break
        q -= 6
    print(a.out, os.path.getsize(a.out))


if __name__ == "__main__":
    main()
