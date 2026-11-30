#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
make_icons.py — 生成 P2-T3 的 15 个图标。

规范（AGENTS.md C2 / C4）：
  · viewBox 0 0 24 24，内容留 3px 安全边
  · 描边 2px，round cap / round join，fill 一律 none
  · 颜色只走 var(--line,#2B2B2B)，靠 currentColor 换色在组件层做
  · 不含任何文字

改图标：直接改下面的 dict 再重跑；或直接编辑 svg/icons/*.svg（重跑会覆盖）。
"""
from pathlib import Path

ICONS = {
    "depart":   # 出发：虚线路径 + 箭头
        '<path d="M4 19c4 0 3-7 8-7s3-7 8-7"/><path d="M16.4 5h4v4"/>',
    "birding":  # 观鸟：双筒望远镜
        '<circle cx="7.5" cy="15" r="3.4"/><circle cx="16.5" cy="15" r="3.4"/>'
        '<path d="M10.9 15h2.2"/><path d="M5.2 11.4V8.2h4.6v3.2"/><path d="M14.2 11.4V8.2h4.6v3.2"/>'
        '<path d="M7.5 8.2V6.4"/><path d="M16.5 8.2V6.4"/>',
    "quiz":     # 小课堂：摊开的书
        '<path d="M12 7.4C10.2 5.9 7.6 5.4 4 5.8v11.4c3.6-.4 6.2.1 8 1.6"/>'
        '<path d="M12 7.4c1.8-1.5 4.4-2 8-1.6v11.4c-3.6-.4-6.2.1-8 1.6"/>'
        '<path d="M12 7.4v11.4"/>',
    "cabin":    # 小屋：屋顶 + 屋身 + 门
        '<path d="M4 11.4 12 4.6l8 6.8"/><path d="M6.2 10.2v9.2h11.6v-9.2"/>'
        '<path d="M10.2 19.4v-4.6h3.6v4.6"/>',
    "shrimp":   # 小虾：弯身 + 节 + 尾扇 + 触须
        '<path d="M16.8 6.6C12 6 7.6 9.2 7 13.6c-.4 2.6 1.2 4.4 3.6 4.8"/>'
        '<path d="M10.6 18.4 7.6 20.4l.2-3"/>'
        '<path d="M16.8 6.6c1.8 0 3.2.9 3.8 2.2"/>'
        '<path d="M13.4 8.2l-1.4 2.6"/><path d="M12.6 12l-1.4 2.6"/>'
        '<circle cx="16.4" cy="8.4" r=".8" fill="var(--line,#2B2B2B)" stroke="none"/>',
    "clam":     # 小贝：扇形壳体 + 放射肋
        '<path d="M4.6 18.6C4.6 12 7.8 7.4 12 5.6c4.2 1.8 7.4 6.4 7.4 13z"/>'
        '<path d="M12 5.8v12.8"/><path d="M8.2 8.4 7.2 18.6"/><path d="M15.8 8.4l1 10.2"/>',
    "worm":     # 沙蚕：S 形身体 + 环节 + 头部
        '<path d="M4 16.4c2.4 0 3-4.2 5.4-4.2s3.2 4.2 5.6 4.2 2.6-3.2 4.6-3.2"/>'
        '<path d="M8.2 13.6v2.4"/><path d="M11.8 13.8v2.4"/><path d="M15.4 14v2"/>'
        '<circle cx="20.4" cy="13" r="1.1" fill="var(--line,#2B2B2B)" stroke="none"/>',
    "settings": # 设置：齿轮（外圈 + 8 齿 + 轴心）
        '<circle cx="12" cy="12" r="5.2"/><circle cx="12" cy="12" r="2"/>'
        '<path d="M12 4.2v2.6"/><path d="M12 17.2v2.6"/>'
        '<path d="M4.2 12h2.6"/><path d="M17.2 12h2.6"/>'
        '<path d="m6.5 6.5 1.9 1.9"/><path d="m15.6 15.6 1.9 1.9"/>'
        '<path d="m17.5 6.5-1.9 1.9"/><path d="m8.4 15.6-1.9 1.9"/>',
    "map":      # 地图：折页 + 路线点
        '<path d="M4 7.4 9 5.4v11.2L4 18.6z"/><path d="M9 5.4l6 2v11.2l-6-2z"/>'
        '<path d="M15 7.4l5-2v11.2l-5 2z"/>',
    "medal":    # 奖章：圆牌 + 绶带
        '<circle cx="12" cy="9.4" r="4.2"/>'
        '<path d="m9.4 13.2-1.6 6 4.2-2.2 4.2 2.2-1.6-6"/>',
    "postcard": # 明信片：卡片 + 邮票 + 字行
        '<rect x="3.4" y="6" width="17.2" height="12" rx="1.8"/>'
        '<path d="M14.6 8.6h3.6v3.2h-3.6z"/>'
        '<path d="M6.2 10.4h5.6"/><path d="M6.2 13.4h5.6"/><path d="M6.2 16h3.4"/>',
    "lock":     # 未解锁：锁
        '<rect x="5.6" y="10.6" width="12.8" height="8.8" rx="2"/>'
        '<path d="M8.6 10.6V8.4a3.4 3.4 0 0 1 6.8 0v2.2"/>'
        '<path d="M12 14v2"/>',
    "check":    # 已完成：对勾
        '<path d="m5.4 12.6 4.2 4.2 9-9.6"/>',
    "sound":    # 声音：喇叭 + 两道波
        '<path d="M4.6 10h3L12 6.4v11.2L7.6 14h-3z"/>'
        '<path d="M15.2 9.4a3.6 3.6 0 0 1 0 5.2"/>'
        '<path d="M17.8 7a7 7 0 0 1 0 10"/>',
    "back":     # 返回：左向箭头
        '<path d="M19 12H6"/><path d="m11 6.4-5.4 5.6 5.4 5.6"/>',
}

TPL = """<?xml version="1.0" encoding="UTF-8"?>
<!--
  icons/{name}.svg · 24×24 · 描边 2 · 无文字
  用法：<img src="svg/icons/{name}.svg"> 或内联后改 stroke 值换色
  改这一个图标不影响其它图标
-->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"
     fill="none" stroke="var(--line,#2B2B2B)" stroke-width="2"
     stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="{name}">
{body}
</svg>
"""


def main():
    out = Path(__file__).resolve().parents[1] / "svg" / "icons"
    out.mkdir(parents=True, exist_ok=True)
    for name, body in ICONS.items():
        # 同一行内多个 path 折行，保持可读
        pretty = []
        for chunk in body.split("><"):
            if chunk.startswith("<"):
                pretty.append(chunk + ">")
            else:
                pretty.append("<" + chunk + ">")
        text = "\n".join("  " + p for p in pretty)
        (out / f"{name}.svg").write_text(
            TPL.format(name=name, body=text), encoding="utf-8")
    print("已生成 %d 个图标 → %s" % (len(ICONS), out))


if __name__ == "__main__":
    main()