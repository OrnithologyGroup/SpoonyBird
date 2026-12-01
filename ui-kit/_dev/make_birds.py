# -*- coding: utf-8 -*-
"""
make_birds.py · 图鉴鸟种剪影生成器
============================================================
四种鸻鹬类各一张剪影，区别只在喙形 / 腿长 / 体态（这正是观鸟认鸟的关键）：
  great_knot     大滨鹬   喙中长、尖端微下弯，腿中等
  bar_tailed     斑尾塍鹬 喙超长、明显上翘，腿长
  red_knot       红腹滨鹬 喙短直，身圆腿短
  oystercatcher  蛎鹬     喙长直粗（凿贝），身壮腿中
改鸟种：改下面 REGISTRY 里的参数重跑本脚本。
未知名鸟种继续用 silhouette.svg 通用剪影。
"""
import io, os

OUT = r"D:\小勺一路向南\ui-kit\svg\birds"

TPL = """<?xml version="1.0" encoding="UTF-8"?>
<!-- {name} · 图鉴剪影（未收集态）。参数见 _dev/make_birds.py，改参数重跑 -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120"
     role="img" aria-label="{name}剪影">
  <title>{name} · 剪影</title>
  <g fill="#7C7A72" opacity=".38">
    <path d="{body}"/>
    <path d="{head}"/>
    <path d="{bill}"/>
    <path d="{legs}" stroke="#7C7A72" stroke-width="{legw}" fill="none" stroke-linecap="round"/>
  </g>
</svg>
"""

# 身体统一：干净椭圆蛋身（上一版贝塞尔拼接在底部有缺口，读成虾）
def body(cx, cy, rx, ry):
    return (f"M{cx-rx},{cy} a{rx},{ry} 0 1,0 {2*rx},0 "
            f"a{rx},{ry} 0 1,0 {-2*rx},0 Z "
            f"M{cx-rx+2},{cy-2} C{cx-rx-8},{cy-6} {cx-rx-12},{cy-2} {cx-rx-14},{cy+4} "
            f"C{cx-rx-8},{cy+6} {cx-rx-2},{cy+5} {cx-rx+3},{cy+3} Z")

REGISTRY = {
    "great_knot": dict(
        name="大滨鹬",
        body=body(52, 72, 26, 18),
        head="M72,58 C72,50 78,45 85,45 C92,45 97,50 97,56 C97,62 92,66 85,66 C78,66 73,63 72,58 Z",
        bill="M96,54 C104,55 111,58 115,62 C111,63 104,62 96,60 Z",   # 中长微下弯
        legs="M46,89 L45,106 M60,89 L61,106", legw=3),
    "bar_tailed": dict(
        name="斑尾塍鹬",
        body=body(50, 70, 25, 16),
        head="M70,56 C70,49 75,44 82,44 C88,44 93,48 93,54 C93,60 88,64 82,64 C75,64 71,61 70,56 Z",
        bill="M92,52 C102,49 112,44 119,38 C114,46 104,53 93,57 Z",   # 超长上翘
        legs="M44,85 L43,108 M58,85 L59,108", legw=3),
    "red_knot": dict(
        name="红腹滨鹬",
        body=body(54, 74, 24, 19),
        head="M72,60 C72,53 77,48 84,48 C90,48 95,52 95,58 C95,64 90,68 84,68 C77,68 73,65 72,60 Z",
        bill="M94,57 C100,57 105,58 108,60 C104,62 99,62 94,61 Z",    # 短直
        legs="M48,92 L47,105 M62,92 L63,105", legw=3),
    "oystercatcher": dict(
        name="蛎鹬",
        body=body(50, 70, 27, 19),
        head="M72,56 C72,48 78,43 85,43 C92,43 97,48 97,54 C97,61 92,65 85,65 C78,65 73,62 72,56 Z",
        bill="M96,52 C106,52 114,54 119,57 C114,60 105,60 96,58 Z",   # 长直粗
        legs="M44,88 L43,107 M58,88 L59,107", legw=3.6),
}

os.makedirs(OUT, exist_ok=True)
for key, p in REGISTRY.items():
    svg = TPL.format(**p)
    path = os.path.join(OUT, key + ".svg")
    with io.open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(svg)
    print("written", key)

# 图鉴页：按 data-copy 键替换对应剪影
atlas = r"D:\小勺一路向南\ui-kit\screens\05-atlas.html"
with io.open(atlas, encoding="utf-8") as f:
    s = f.read()
import re
def rep(m):
    key = m.group(2)
    if key in REGISTRY:
        return m.group(1) + '../svg/birds/%s.svg' % key + m.group(3)
    return m.group(0)
s = re.sub(r'(<img src=")[^"]*(" alt=""></div>\s*<figcaption class="bird__name" data-copy="bird\.(\w+)")',
           lambda m: m.group(0), s)  # placeholder no-op
# 直接按「图 + 相邻 figcaption 键」成对替换
pairs = [("bird.great_knot","great_knot"), ("bird.bar_tailed","bar_tailed"),
         ("bird.red_knot","red_knot"), ("bird.oystercatcher","oystercatcher")]
for copykey, fname in pairs:
    pat = re.compile(r'(<img src=")\.\./svg/birds/silhouette\.svg(" alt=""></div>\s*<figcaption class="bird__name" data-copy="' + re.escape(copykey) + r'")')
    s, n = pat.subn(lambda m: m.group(1) + '../svg/birds/%s.svg' % fname + m.group(2), s)
    print(copykey, "->", fname, n)
with io.open(atlas, "w", encoding="utf-8", newline="\n") as f:
    f.write(s)
print("atlas patched")
