#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
make_icons.py — 15 个图标 · v1.0 双色填充版
------------------------------------------------------------
v0.5 的图标是纯线稿，缩到 26px 就认不出（虾像月牙、贝像帐篷）。
v1.0 改为「实心填充 + 细描边 1.5」：
  · 填充负责在大面积上给出辨识度，描边负责在米色纸面上切出边界
  · 食物类用自然色（虾粉、贝壳白、沙蚕橙），一眼可辨
  · 导航类用砂金填充，与纸面同族，不抢主视觉
  · 全部 24×24，内容留 2.5px 安全边，禁止文字
改图标：改下面 ICONS 对应项重跑；单改某个文件也可以（重跑会覆盖）。
"""
from pathlib import Path

# 每项：solid=填充层（可多段，含 fill 属性），line=描边层（无 fill）
# 颜色直接烤进文件：SVG 以 <img> 引入时读不到页面 CSS 变量
SAND  = "#EFD7A8"
SANDD = "#D9B87C"
INK   = "#3B322A"

ICONS = {
    # ---- 导航：砂金填充 + 暖墨描边 ----
    "depart": dict(  # 出发：两枚脚印
        solid='<path fill="%s" d="M6.6,8.8c0-1.2.9-2 1.7-2s1.4.8 1.4,2v2.6c0,2.2-.8,3.6-1.6,3.6s-1.5-1.4-1.5-3.6z"/>'
              '<circle cx="6.6" cy="5.3" r=".75" fill="%s"/><circle cx="8.1" cy="4.9" r=".75" fill="%s"/><circle cx="9.5" cy="5.7" r=".65" fill="%s"/>'
              '<path fill="%s" d="M13.4,13.4c0-1.1.8-1.9,1.6-1.9s1.3.8,1.3,1.9v2.4c0,2-.8,3.3-1.5,3.3s-1.4-1.3-1.4-3.3z"/>'
              '<circle cx="13.5" cy="10.4" r=".7" fill="%s"/><circle cx="14.9" cy="10.1" r=".7" fill="%s"/><circle cx="16.2" cy="10.9" r=".6" fill="%s"/>'
              % (SAND, SANDD, SANDD, SANDD, SAND, SANDD, SANDD, SANDD),
        line=''),
    "birding": dict(  # 观鸟：双筒望远镜
        solid='<rect x="3.6" y="9.8" width="6" height="9.8" rx="3" fill="%s"/>'
              '<rect x="14.4" y="9.8" width="6" height="9.8" rx="3" fill="%s"/>'
              '<rect x="9.4" y="12" width="5.2" height="2.6" rx="1.3" fill="%s"/>'
              '<rect x="4.7" y="6" width="3.8" height="4" rx="1.3" fill="%s"/>'
              '<rect x="15.5" y="6" width="3.8" height="4" rx="1.3" fill="%s"/>' % (SAND, SAND, SAND, SAND, SAND),
        line='<rect x="3.6" y="9.8" width="6" height="9.8" rx="3"/>'
             '<rect x="14.4" y="9.8" width="6" height="9.8" rx="3"/>'
             '<rect x="9.4" y="12" width="5.2" height="2.6" rx="1.3"/>'
             '<rect x="4.7" y="6" width="3.8" height="4" rx="1.3"/>'
             '<rect x="15.5" y="6" width="3.8" height="4" rx="1.3"/>'),
    "quiz": dict(  # 小课堂：摊开的书
        solid='<path fill="%s" d="M12,7.2C10,5.6 7.2,5.1 3.8,5.5v12.9c3.4-.4 6.2.1 8.2,1.7z"/>'
              '<path fill="%s" d="M12,7.2c2-1.6 4.8-2.1 8.2-1.7v12.9c-3.4-.4-6.2.1-8.2 1.7z"/>' % (SAND, SAND),
        line='<path d="M12,7.2C10,5.6 7.2,5.1 3.8,5.5v12.9c3.4-.4 6.2.1 8.2,1.7z"/>'
             '<path d="M12,7.2c2-1.6 4.8-2.1 8.2-1.7v12.9c-3.4-.4-6.2.1-8.2 1.7z"/>'
             '<path d="M12,7.2v12.9"/>'),
    "cabin": dict(  # 小屋：屋顶 + 屋身 + 门
        solid='<path fill="%s" d="M12,4.4l8.4,7.2H3.6z"/>'
              '<path fill="%s" d="M5.8,10.9h12.4v9.3H5.8z"/>' % (SANDD, SAND),
        line='<path d="M12,4.4l8.4,7.2H3.6z"/>'
             '<path d="M5.8,10.9v9.3h12.4v-9.3"/>'
             '<path d="M10,20.2v-4.6h4v4.6"/>'),
    # ---- 食物：自然色（小尺寸下必须概括，细节一律让位给轮廓） ----
    "shrimp": dict(  # 小虾：粗笔画弯身 + 尾扇 + 触须（38px 下唯一能认出的画法）
        solid='<path d="M19.2,6.6C13.6,5.4 8.8,9 8.2,14.2c-.3,2.6 1.4,4.6 4,4.9" fill="none" '
              'stroke="#E8927C" stroke-width="3.4" stroke-linecap="round"/>'
              '<path fill="#D97862" d="M7.6,14.8 4.2,17.6 4.6,13.2z"/>'
              '<circle cx="17.6" cy="8.2" r="1.05" fill="%s"/>' % INK,
        line='<path d="M19.2,6.6c1.6-.6 2.6-.8 3.2-.6"/>'
             '<path d="M14.6,8.4l-1.4,2"/><path d="M12.4,11.8l-1.4,2"/>'
             '<path d="M10.6,15.4l-1.2,1.6"/>'),
    "clam": dict(  # 小贝：扇形壳，顶点在下（铰合），肋条向外放射
        solid='<path fill="#F6E3D0" d="M12,18C9.4,17.4 6.2,15.2 4.4,11.6 3.4,9.4 5.2,5.2 12,5.2c6.8,0 8.6,4.2 7.6,6.4C17.8,15.2 14.6,17.4 12,18z"/>'
              '<path fill="#E7CFB4" d="M12,18 6.4,11 C5.6,8 6.4,5.8 8.2,5.4 9.4,7.6 10.8,12.8 12,18z" opacity=".45"/>',
        line='<path d="M12,18C9.4,17.4 6.2,15.2 4.4,11.6 3.4,9.4 5.2,5.2 12,5.2c6.8,0 8.6,4.2 7.6,6.4C17.8,15.2 14.6,17.4 12,18z"/>'
             '<path d="M12,17.8V5.8"/><path d="M12,17.8 6.2,10.4"/><path d="M12,17.8 17.8,10.4"/>'
             '<circle cx="12" cy="19.2" r="1.2" fill="%s" stroke="none"/>' % INK),
    "worm": dict(  # 沙蚕：粗 S 形身体 + 环节 + 头部
        solid='<path d="M3.6,17c2.4,0 3-4.2 5.4-4.2s3,4.2 5.4,4.2 2.6-3.4 4.6-3.4" fill="none" '
              'stroke="#D98C6A" stroke-width="4" stroke-linecap="round"/>'
              '<circle cx="20.2" cy="13.2" r="1.1" fill="%s"/>' % INK,
        line='<path d="M6.6,14.6v2.2"/><path d="M9,15v2.2"/><path d="M12.6,15v2.2"/><path d="M15,14.8v2.2"/>'),
    # ---- 功能 ----
    "settings": dict(  # 设置：齿轮
        solid='<circle cx="12" cy="12" r="3.4" fill="%s"/>' % SAND,
        line='<circle cx="12" cy="12" r="7.4"/><circle cx="12" cy="12" r="3.4"/>'
             '<path d="M12,4.6v-1.4"/><path d="M12,20.8v-1.4"/><path d="M4.6,12H3.2"/><path d="M20.8,12h-1.4"/>'
             '<path d="m6.8,6.8-1-1"/><path d="m17.2,17.2,1,1"/><path d="m17.2,6.8,1-1"/><path d="m6.8,17.2-1,1"/>'),
    "map": dict(  # 地图：折页
        solid='<path fill="%s" d="M4,7.6l4.8-1.9v11.6L4,19.2z"/>'
              '<path fill="%s" d="M8.8,5.7l6.4,2v11.6l-6.4-2z"/>'
              '<path fill="%s" d="M15.2,7.7L20,5.8v11.6l-4.8,1.9z"/>' % (SANDD, SAND, SANDD),
        line='<path d="M4,7.6l4.8-1.9v11.6L4,19.2z"/><path d="M8.8,5.7l6.4,2v11.6l-6.4-2z"/>'
             '<path d="M15.2,7.7L20,5.8v11.6l-4.8,1.9z"/>'
             '<path d="M6.4,11.2h1.2"/><path d="M16.6,11.4h1.2"/>'),
    "medal": dict(  # 奖章：圆牌 + 绶带
        solid='<path fill="#C4553B" d="M8.6,13.6l-1.8,6.6 3.4-1.9v-4.7z"/>'
              '<path fill="#A8412C" d="M15.4,13.6l1.8,6.6-3.4-1.9v-4.7z"/>'
              '<circle cx="12" cy="9.2" r="4.6" fill="#D9A94E"/>' % (),
        line='<circle cx="12" cy="9.2" r="4.6"/>'
             '<path d="M8.6,13.6l-1.8,6.6 3.4-1.9z"/><path d="M15.4,13.6l1.8,6.6-3.4-1.9z"/>'
             '<path d="m12,7.2 .9,1.9 2.1,.3-1.5,1.5 .4,2.1-1.9-1-1.9,1 .4-2.1-1.5-1.5 2.1-.3z" fill="#FFF6E6" stroke-width="1"/>'),
    "postcard": dict(  # 明信片：卡片 + 邮票 + 字行
        solid='<rect x="3.4" y="6.2" width="17.2" height="11.6" rx="1.8" fill="%s"/>'
              '<rect x="14.6" y="8.6" width="3.8" height="3.2" rx=".6" fill="#C4553B"/>' % SAND,
        line='<rect x="3.4" y="6.2" width="17.2" height="11.6" rx="1.8"/>'
             '<rect x="14.6" y="8.6" width="3.8" height="3.2" rx=".6"/>'
             '<path d="M6.2,10.6h5.4"/><path d="M6.2,13.2h5.4"/><path d="M6.2,15.6h3.2"/>'
             '<path d="M13.8,15.4h4.6"/>'),
    "lock": dict(  # 未解锁：锁
        solid='<rect x="5.4" y="10.4" width="13.2" height="9.4" rx="2.2" fill="%s"/>' % SAND,
        line='<rect x="5.4" y="10.4" width="13.2" height="9.4" rx="2.2"/>'
             '<path d="M8.6,10.4V8.2a3.4,3.4 0 0 1 6.8,0v2.2"/>'
             '<circle cx="12" cy="14.4" r="1.2" fill="%s" stroke="none"/>'
             '<path d="M12,15.4v1.6"/>' % INK),
    "check": dict(  # 已完成：对勾
        solid='', line='<path d="m5.6,12.4 4.2,4.3 8.8-9.4" stroke-width="2.6"/>'),
    "sound": dict(  # 声音：喇叭 + 两道波
        solid='<path fill="%s" d="M4.4,9.8h2.8L12,6.2v11.6l-4.8-3.6H4.4z"/>' % SAND,
        line='<path d="M4.4,9.8h2.8L12,6.2v11.6l-4.8-3.6H4.4z"/>'
             '<path d="M15,9.4a3.7,3.7 0 0 1 0,5.2"/><path d="M17.6,6.8a7.3,7.3 0 0 1 0,10.4"/>'),
    "back": dict(  # 返回：左向箭头
        solid='', line='<path d="M19,12H6.2"/><path d="m11.4,6.6-5.6,5.4 5.6,5.4"/>'),
}

TPL = """<?xml version="1.0" encoding="UTF-8"?>
<!--
  icons/{name}.svg · 24×24 · v1.0 双色填充（实心 {fillhint} + 描边 1.5）
  用法：<img src="svg/icons/{name}.svg">
  换色：直接改本文件里的 fill；不要指望读到页面 CSS 变量（img 引入不继承）
-->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"
     role="img" aria-label="{name}">
{solid}
  <g fill="none" stroke="{ink}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    {line}
  </g>
</svg>
"""


def main():
    import re
    out = Path(__file__).resolve().parents[1] / "svg" / "icons"
    out.mkdir(parents=True, exist_ok=True)
    for name, parts in ICONS.items():
        solid = parts["solid"].strip()
        tags = re.findall(r"<[^>]+>", solid) if solid else []
        solid_xml = "  <g>\n" + "\n".join("    " + t for t in tags) + "\n  </g>" if tags else ""
        line = parts["line"].strip()
        lt = re.findall(r"<[^>]+>", line) if line else []
        line_xml = "\n    ".join(lt)
        text = TPL.format(name=name, solid=solid_xml, line=line_xml, ink=INK,
                          fillhint="砂金/自然色")
        (out / f"{name}.svg").write_text(text, encoding="utf-8")
    print("已生成 %d 个图标 → %s" % (len(ICONS), out))


if __name__ == "__main__":
    main()
