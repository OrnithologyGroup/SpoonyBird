# -*- coding: utf-8 -*-
"""make_sheet.py · 五屏对照图（v1.0 晨雾图鉴）
   读 %TEMP%\\fin-01..05.png，横向拼一张，底部带屏名。"""
import os
from PIL import Image, ImageDraw, ImageFont

TMP = os.environ["TEMP"]
names = ["01 收菜主页", "02 迁徙地图", "03 小勺的小屋", "04 老塍的小课堂", "05 滩涂图鉴"]
imgs = [Image.open(os.path.join(TMP, "fin-0%d.png" % (i + 1))).convert("RGB") for i in range(5)]

H = 1180
scaled = []
for im in imgs:
    w = int(im.width * H / im.height)
    scaled.append(im.resize((w, H), Image.LANCZOS))

GAP, PAD, CAP = 26, 40, 62
W = PAD * 2 + sum(i.width for i in scaled) + GAP * 4
CANVAS_H = H + PAD * 2 + CAP + 54


def font(sz):
    for p in [r"C:\Windows\Fonts\msyhbd.ttc", r"C:\Windows\Fonts\msyh.ttc",
              r"C:\Windows\Fonts\simhei.ttf"]:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, sz)
            except Exception:
                pass
    return ImageFont.load_default()


canvas = Image.new("RGB", (W, CANVAS_H), "#F4EADA")
d = ImageDraw.Draw(canvas)
f_t, f_c = font(30), font(21)

d.text((PAD, 22), "小勺，一路向南 · v1.0「晨雾图鉴」五屏", font=f_t, fill="#33291F")

x = PAD
for im, nm in zip(scaled, names):
    canvas.paste(im, (x, PAD + 40))
    tw = d.textlength(nm, font=f_c)
    d.text((x + (im.width - tw) / 2, PAD + 40 + H + 16), nm, font=f_c, fill="#6B5844")
    x += im.width + GAP

out = r"D:\小勺一路向南\ui-kit\preview\五屏-v1.0.png"
os.makedirs(os.path.dirname(out), exist_ok=True)
canvas.save(out, "PNG")
print(out, canvas.size)
