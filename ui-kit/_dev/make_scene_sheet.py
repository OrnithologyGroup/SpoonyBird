# -*- coding: utf-8 -*-
"""make_scene_sheet.py · 把 4–6 站的三张新场景拼成一张对照图
   输出：ui-kit/preview/新增三站-v1.1.png
"""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = r"D:\小勺一路向南\ui-kit"
OUT = os.path.join(ROOT, "preview", "新增三站-v1.1.png")

ITEMS = [
    ("04-huanan.jpg",   "第 4 站 · 华南湿地", "South China"),
    ("05-thaigulf.jpg", "第 5 站 · 泰国湾",   "Gulf of Thailand"),
    ("06-mottama.jpg",  "第 6 站 · 莫塔马湾", "Mottama"),
]

W, H = 390, 694
GAP, PAD, TOP = 26, 40, 86
BG = (251, 245, 230)
INK = (51, 41, 31)
MUTE = (122, 106, 88)


def font(size, bold=False):
    for name in (["msyhbd.ttc", "msyh.ttc"] if bold else ["msyh.ttc", "msyhbd.ttc"]):
        p = os.path.join(r"C:\Windows\Fonts", name)
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()


sheet = Image.new("RGB", (PAD * 2 + W * 3 + GAP * 2, TOP + H + 66), BG)
d = ImageDraw.Draw(sheet)
d.text((PAD, 30), "小勺，一路向南 · P4 新增三站场景", font=font(28, True), fill=INK)

for i, (fn, cn, en) in enumerate(ITEMS):
    im = Image.open(os.path.join(ROOT, "scenes", fn)).convert("RGB").resize((W, H), Image.LANCZOS)
    x = PAD + i * (W + GAP)
    sheet.paste(im, (x, TOP))
    d.rectangle([x, TOP, x + W - 1, TOP + H - 1], outline=(59, 50, 42), width=2)
    f_cn, f_en = font(19, True), font(14)
    d.text((x, TOP + H + 8), cn, font=f_cn, fill=INK)
    d.text((x + d.textlength(cn, font=f_cn) + 10, TOP + H + 13), en, font=f_en, fill=MUTE)

sheet.save(OUT)
print(OUT, sheet.size)
