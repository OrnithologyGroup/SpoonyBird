#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
make_postcards.py — 明信片统一处理（P2-T5）。

设计文档要求：AI 出图 → 统一 4:5 裁切 + 同一描边边框 → 登记台账。
本脚本做前三件事里的后两件：
  · 统一裁切成 4:5（820×1024），居中裁切，绝不拉伸
  · 转 JPEG q=86 并剥离元数据，控制单张 < 300KB（原图约 3.7MB）
  · 边框不烧进图片：边框由 CSS 统一加，换边框不用重出图

用法：
  python ui-kit/_dev/make_postcards.py          # 处理 postcards/raw/*.png → postcards/*.jpg
  python ui-kit/_dev/make_postcards.py --check  # 只报告尺寸与体积
"""
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "postcards" / "raw"
OUT = ROOT / "postcards"
SIZE = (820, 1024)      # 4:5
QUALITY = 86
LIMIT_KB = 300


def center_crop_to(img, size):
    tw, th = size
    w, h = img.size
    target_ratio = tw / th
    ratio = w / h
    if ratio > target_ratio:          # 太宽，裁两侧
        nw = int(h * target_ratio)
        left = (w - nw) // 2
        box = (left, 0, left + nw, h)
    else:                              # 太高，裁上下
        nh = int(w / target_ratio)
        top = (h - nh) // 2
        box = (0, top, w, top + nh)
    return img.crop(box).resize(size, Image.LANCZOS)


def main():
    check = "--check" in sys.argv
    if not RAW.exists():
        print("没有 postcards/raw/，先放原图再跑。")
        return
    for src in sorted(RAW.glob("*.png")):
        dst = OUT / (src.stem + ".jpg")
        if check:
            with Image.open(dst if dst.exists() else src) as im:
                kb = (dst if dst.exists() else src).stat().st_size // 1024
            print("%-18s %sx%s  %dKB" % (src.stem, im.size[0], im.size[1], kb))
            continue
        with Image.open(src) as im:
            im = im.convert("RGB")
            out = center_crop_to(im, SIZE)
        out.save(dst, "JPEG", quality=QUALITY, optimize=True, progressive=True)
        kb = dst.stat().st_size // 1024
        flag = "" if kb <= LIMIT_KB else "  ← 超过 %dKB，需再压" % LIMIT_KB
        print("%-18s → %s  %dKB%s" % (src.stem, dst.name, kb, flag))


if __name__ == "__main__":
    main()