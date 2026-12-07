# -*- coding: utf-8 -*-
"""make_p4_sheet.py · P4 交互四连图（设置抽屉 / 观鸟 / 本站筛选 / 地图费用）
   前置：先截 %TEMP%\\p4-set2.png、p4-bird.png、p4-here.png、p4-map.png
   输出：ui-kit/preview/P4-交互-v1.1.png
"""
import os
from PIL import Image, ImageDraw, ImageFont

TMP = os.environ.get("TEMP", ".")
ROOT = r"D:\小勺一路向南\ui-kit"
OUT = os.path.join(ROOT, "preview", "P4-交互-v1.1.png")

ITEMS = [
    ("p4-set2.png", "设置抽屉", "重置进度 / 存档概览"),
    ("p4-bird.png", "出门观鸟", "花 10 食物认一只新鸟"),
    ("p4-here.png", "本站筛选", "跟着当前站点变"),
    ("p4-map.png", "出发费用", "36 食物 · 顺风符 -20%"),
]

CELL_W, CELL_H = 342, 760
GAP, PAD, TOP = 24, 40, 92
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


sheet = Image.new("RGB", (PAD * 2 + CELL_W * len(ITEMS) + GAP * (len(ITEMS) - 1), TOP + CELL_H + 62), BG)
d = ImageDraw.Draw(sheet)
d.text((PAD, 30), "小勺，一路向南 · P4 交互（设置 / 观鸟 / 本站 / 费用）", font=font(26, True), fill=INK)

for i, (fn, cn, sub) in enumerate(ITEMS):
    im = Image.open(os.path.join(TMP, fn)).convert("RGB")
    # 居中裁成竖屏比例，避免整张桌面背景占地方
    target_ratio = CELL_W / CELL_H
    w, h = im.size
    if w / h > target_ratio:
        nw = int(h * target_ratio)
        im = im.crop(((w - nw) // 2, 0, (w + nw) // 2, h))
    else:
        nh = int(w / target_ratio)
        im = im.crop((0, (h - nh) // 2, w, (h + nh) // 2))
    im = im.resize((CELL_W, CELL_H), Image.LANCZOS)
    x = PAD + i * (CELL_W + GAP)
    sheet.paste(im, (x, TOP))
    d.rectangle([x, TOP, x + CELL_W - 1, TOP + CELL_H - 1], outline=(59, 50, 42), width=2)
    f_cn, f_sub = font(19, True), font(13)
    d.text((x, TOP + CELL_H + 9), cn, font=f_cn, fill=INK)
    d.text((x + d.textlength(cn, font=f_cn) + 9, TOP + CELL_H + 14), sub, font=f_sub, fill=MUTE)

sheet.save(OUT)
print(OUT, sheet.size)
