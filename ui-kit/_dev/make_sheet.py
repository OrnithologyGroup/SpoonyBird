# -*- coding: utf-8 -*-
"""make_sheet.py · 五屏并排对照图（交付用），源为 %TEMP% 最新截图"""
import os
from PIL import Image

T = os.environ["TEMP"]
names = ["fin-01-home.png", "fin-02-map.png", "fin-03-cabin.png", "fin-04-quiz.png", "fin-05-atlas.png"]
W, GAP, M = 340, 12, 12
imgs = []
for n in names:
    im = Image.open(os.path.join(T, n)).convert("RGB")
    h = round(im.height * W / im.width)
    imgs.append(im.resize((W, h), Image.LANCZOS))
H = max(i.height for i in imgs)
canvas = Image.new("RGB", (M * 2 + W * 5 + GAP * 4, H + M * 2), (246, 235, 217))
x = M
for im in imgs:
    canvas.paste(im, (x, M))
    x += W + GAP
out = r"D:\小勺一路向南\ui-kit\preview\五屏-提案风格.png"
canvas.save(out)
print("sheet", canvas.size, "->", out)
