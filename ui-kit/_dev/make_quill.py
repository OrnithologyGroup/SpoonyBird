# -*- coding: utf-8 -*-
"""make_quill.py · 小勺「参数化母版 + 派生四态」生成器 v8

解决的问题
----------
以前 master / fly / eat / trapped 是四份独立手画的 SVG，改了脸就要改四遍，
结果就是动作图还挂着 v4 的长喙，跟母版不像同一只鸟。
现在只维护一份几何常量，四个状态由同一份几何 + 不同 transform/装饰件派生。

改外形只改下面 PARTS 里的常量，然后：
    python ui-kit/_dev/make_quill.py
四份文件一起更新，保证永远是同一张脸。

输出：ui-kit/svg/quill-{master,eat,fly,trapped}.svg
"""
import io, os

OUT = r"D:\小勺一路向南\ui-kit\svg"
INK = "#33291F"

# ---------------------------------------------------------------- 几何常量
BODY = ("M100,30 C124,30 136,46 136,70 C136,80 134,88 131,94 "
        "C146,102 158,118 158,140 C158,166 133,184 100,184 "
        "C67,184 42,166 42,140 C42,118 54,102 69,94 "
        "C66,88 64,80 64,70 C64,46 76,30 100,30 Z")

BILL = ("M93,74 C93,84 93.4,93 92.2,99 C88.8,103.4 87,107.4 87.8,111.4 "
        "C88.6,116.2 93.6,119.2 100,119.2 C106.4,119.2 111.4,116.2 112.2,111.4 "
        "C113,107.4 111.2,103.4 107.8,99 C106.6,93 107,84 107,74 Z")

CAP_WAVE = ("M36,70 C44,62 52,74 60,66 C68,58 76,72 86,64 "
            "C96,56 104,72 113,64 C122,56 130,72 138,66 C146,60 154,72 164,68")

DEFS = """    <linearGradient id="qm-body" x1="0.3" y1="0" x2="0.7" y2="1">
      <stop offset="0"    stop-color="#FFFDF7"/>
      <stop offset="0.42" stop-color="#FDF6E6"/>
      <stop offset="1"    stop-color="#F5E7CF"/>
    </linearGradient>
    <radialGradient id="qm-cap" cx="0.38" cy="0.18" r="0.9">
      <stop offset="0"    stop-color="#E07A5E"/>
      <stop offset="0.55" stop-color="#C4553B"/>
      <stop offset="1"    stop-color="#A8412C"/>
    </radialGradient>
    <radialGradient id="qm-bounce" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#F7DFB4" stop-opacity="0.85"/>
      <stop offset="1" stop-color="#F7DFB4" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="qm-bellylight" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0"   stop-color="#FFFFFF" stop-opacity="0.5"/>
      <stop offset="0.6" stop-color="#FFFFFF" stop-opacity="0.22"/>
      <stop offset="1"   stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="qm-bill" x1="0" y1="0" x2="1" y2="0.4">
      <stop offset="0"   stop-color="#4A4238"/>
      <stop offset="0.5" stop-color="#33291F"/>
      <stop offset="1"   stop-color="#241C14"/>
    </linearGradient>
    <clipPath id="qm-clip"><path d="%s"/></clipPath>""" % BODY

STYLE = """  <style>
    .ink   { stroke: #33291F; stroke-width: 2.4;
             stroke-linejoin: round; stroke-linecap: round; }
    .dark  { fill: #33291F; }
    .blush { fill: #F2A79B; }
  </style>"""


def legs(kind="stand"):
    """stand 站立 / tuck 飞行收腿（后掠）/ brace 被缠住时撑开"""
    if kind == "tuck":
        return """  <g id="g-leg" data-part="leg">
    <g fill="none" stroke="#33291F" stroke-width="3.4" stroke-linecap="round">
      <path d="M92,178 C86,184 82,188 78,191"/>
      <path d="M108,178 C114,184 118,188 122,191"/>
    </g>
  </g>"""
    if kind == "brace":
        return """  <g id="g-leg" data-part="leg">
    <g fill="none" stroke="#33291F" stroke-width="3.6" stroke-linecap="round">
      <path d="M84,180 L78,192"/>
      <path d="M116,180 L122,192"/>
      <path d="M72,193.4 L78,193.4 L84,193.4"/>
      <path d="M116,193.4 L122,193.4 L128,193.4"/>
    </g>
  </g>"""
    return """  <g id="g-leg" data-part="leg">
    <g fill="none" stroke="#33291F" stroke-width="3.6" stroke-linecap="round">
      <path d="M89,182 L88,192"/>
      <path d="M111,182 L112,192"/>
      <path d="M83,193.6 L88,193.6 L93,193.6"/>
      <path d="M107,193.6 L112,193.6 L117,193.6"/>
    </g>
  </g>"""


def body_group(transform="", inner_pre=""):
    t = (' transform="%s"' % transform) if transform else ""
    return """  <g id="g-pose"%s>
%s
  <g id="g-body" data-part="body">
    <path d="%s" fill="url(#qm-body)" class="ink"/>
    <g clip-path="url(#qm-clip)">
      <path d="M138,104 C150,120 156,140 150,158 L176,158 L176,96 Z"
            fill="#E7D3B2" opacity=".55"/>
      <ellipse cx="86" cy="152" rx="30" ry="20" fill="url(#qm-bellylight)"/>
      <ellipse cx="60" cy="172" rx="34" ry="22" fill="url(#qm-bounce)"/>
    </g>
  </g>

  <g id="g-cap" data-part="cap">
    <g clip-path="url(#qm-clip)">
      <rect x="34" y="18" width="132" height="56" fill="url(#qm-cap)"/>
      <path d="M72,44 C82,34 118,34 128,44" fill="none" stroke="#FFD9C9"
            stroke-width="2.4" stroke-linecap="round" opacity=".45"/>
      <path d="%s" fill="none" stroke="#33291F" stroke-width="2.4"
            stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  </g>

  <g id="g-cheek" data-part="cheek">
    <ellipse cx="66" cy="96" rx="8.6" ry="5.6" class="blush" opacity=".88"/>
    <ellipse cx="134" cy="96" rx="8.6" ry="5.6" class="blush" opacity=".88"/>
  </g>

  <g id="g-eye" data-part="eye">
    <ellipse cx="76" cy="75" rx="6" ry="6.6" class="dark"/>
    <ellipse cx="124" cy="75" rx="6" ry="6.6" class="dark"/>
    <circle cx="74.2" cy="72.6" r="2.2" fill="#FFFFFF"/>
    <circle cx="122.2" cy="72.6" r="2.2" fill="#FFFFFF"/>
  </g>

  <g id="g-bill" data-part="bill">
    <path d="%s" fill="url(#qm-bill)" class="ink"/>
    <path d="M90,105 C94.6,103 105.4,103 110,105" stroke="#7C7062"
          stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".85"/>
    <ellipse cx="96.6" cy="86" rx="1.3" ry="1.7" fill="#7C7062" opacity=".85"/>
    <ellipse cx="103.4" cy="86" rx="1.3" ry="1.7" fill="#7C7062" opacity=".85"/>
  </g>
  </g>""" % (t, inner_pre, BODY, CAP_WAVE, BILL)


# ---------------------------------------------------------------- 状态装饰
# eat：啄食溅起的沙
GROUND = """  <g id="g-ground" data-part="ground">
    <path d="M54,196 C74,189 96,189 116,192 C130,194 142,195 150,194"
          fill="none" stroke="#A9895E" stroke-width="2.6"
          stroke-linecap="round" opacity=".65"/>
    <path d="M112,193 C122,187 132,185 142,187" fill="none" stroke="#C7A97C"
          stroke-width="2" stroke-linecap="round" opacity=".5"/>
    <circle cx="88" cy="186" r="3.4" fill="#C7A97C" class="ink"/>
    <circle cx="106" cy="181" r="2.8" fill="#C7A97C" class="ink"/>
    <circle cx="72" cy="190" r="2.2" fill="#C7A97C" opacity=".9"/>
    <circle cx="122" cy="178" r="2" fill="#C7A97C" opacity=".85"/>
    <path d="M96,174 L99,164 M112,172 L117,164 M78,178 L74,169" stroke="#B99A6E"
          stroke-width="1.8" stroke-linecap="round" opacity=".6"/>
  </g>"""

# fly：双翼 + 气流
WINGS = """  <g id="g-wing" data-part="wing">
    <path d="M82,118 C58,104 32,110 18,130 C32,146 60,146 82,134 Z"
          fill="#FDF6E6" class="ink"/>
    <path d="M118,118 C142,104 168,110 182,130 C168,146 140,146 118,134 Z"
          fill="#FDF6E6" class="ink"/>
    <path d="M68,124 C54,120 40,121 29,126" fill="none" stroke="#D8C4A2"
          stroke-width="1.5" stroke-linecap="round" opacity=".8"/>
    <path d="M62,132 C48,130 36,132 27,137" fill="none" stroke="#D8C4A2"
          stroke-width="1.5" stroke-linecap="round" opacity=".8"/>
    <path d="M132,124 C146,120 160,121 171,126" fill="none" stroke="#D8C4A2"
          stroke-width="1.5" stroke-linecap="round" opacity=".8"/>
    <path d="M138,132 C152,130 164,132 173,137" fill="none" stroke="#D8C4A2"
          stroke-width="1.5" stroke-linecap="round" opacity=".8"/>
  </g>"""

WIND = """  <g id="g-wind" data-part="wind">
    <g fill="none" stroke="#A9C7D2" stroke-linecap="round">
      <path d="M24,170 C48,178 74,180 96,176" stroke-width="3.4" opacity=".9"/>
      <path d="M16,184 C46,194 80,196 104,190" stroke-width="2.6" opacity=".7"/>
      <path d="M176,164 C152,172 128,174 106,170" stroke-width="2.8" opacity=".75"/>
    </g>
  </g>"""

# trapped：缠网 + 汗滴 + 挣扎线
NET = """  <g id="g-net" data-part="net">
    <g stroke="#8A7355" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".88">
      <path d="M34,126 C70,142 130,144 166,130"/>
      <path d="M36,153 C72,167 128,169 164,155"/>
      <path d="M42,179 C76,189 124,191 158,181"/>
      <path d="M52,113 C86,138 114,166 136,193"/>
      <path d="M148,115 C114,140 86,166 64,191"/>
    </g>
    <circle cx="76" cy="134" r="3.4" fill="#B99A6E" class="ink"/>
    <circle cx="124" cy="160" r="3.4" fill="#B99A6E" class="ink"/>
    <circle cx="70" cy="170" r="3" fill="#B99A6E" class="ink"/>
  </g>"""

SWEAT = """  <g id="g-sweat" data-part="sweat">
    <path d="M40,84 C35,94 36,101 42,102 C48,103 49,94 45,86 Z"
          fill="#9CC6DA" class="ink" opacity=".95"/>
    <path d="M163,90 C159,98 160,104 165,105 C170,106 171,98 168,92 Z"
          fill="#9CC6DA" class="ink" opacity=".9"/>
  </g>"""

STRUGGLE = """  <g id="g-struggle" data-part="struggle">
    <g stroke="#33291F" stroke-width="2.2" stroke-linecap="round" opacity=".4">
      <path d="M30,138 L17,132"/>
      <path d="M28,152 L15,151"/>
      <path d="M32,166 L20,170"/>
      <path d="M170,138 L183,132"/>
      <path d="M172,152 L185,151"/>
      <path d="M168,166 L180,170"/>
    </g>
  </g>"""

STATES = {
    "master": dict(
        label="小勺母版 v8",
        desc="待机。奶白梨形身、锈红大帽、竖向黑勺喙。",
        shadow='<ellipse cx="100" cy="187" rx="42" ry="5.5" class="dark" opacity=".16"/>',
        legs="stand", pose="", pre="", inside="", post="",
    ),
    "eat": dict(
        label="小勺 · 啄食",
        desc="下蹲压扁前倾，喙尖下方溅起沙粒；脸仍正对镜头。",
        shadow='<ellipse cx="100" cy="189" rx="44" ry="5" class="dark" opacity=".16"/>',
        legs="stand",
        pose="translate(100,184) scale(1.04,0.92) translate(-100,-184) translate(0,7)",
        pre="", inside="", post=GROUND,
    ),
    "fly": dict(
        label="小勺 · 飞行",
        desc="整体上浮，双翼从身后侧展开，腿后收，脚下带气流线。",
        shadow='<ellipse cx="100" cy="192" rx="26" ry="3.4" class="dark" opacity=".1"/>',
        legs="tuck", pose="translate(0,-16)",
        pre="", inside=WINGS, post=WIND,
    ),
    "trapped": dict(
        label="小勺 · 受困",
        desc="被缠住：斜向网绳、脸侧汗滴、两侧挣扎线。",
        shadow='<ellipse cx="100" cy="187" rx="42" ry="5.5" class="dark" opacity=".16"/>',
        legs="brace", pose="",
        pre="", inside="", post=NET + "\n" + SWEAT + "\n" + STRUGGLE,
    ),
}


def build(name, p):
    svg = """<?xml version="1.0" encoding="UTF-8"?>
<!--
  ============================================================
  quill-%s.svg · %s
  ============================================================
  本文件由 _dev/make_quill.py 生成，不要手改（会被下次重跑覆盖）。
  改外形请改生成器的 BODY / BILL / CAP_WAVE 常量，四态一起更新。
  状态差异只靠 transform 与装饰件，脸永远是同一张。
  部件 id：g-shadow g-leg g-pose(内层 g-body g-cap g-cheek g-eye g-bill)
           g-ground / g-wing / g-net / g-sweat / g-struggle（按需）
  ============================================================
-->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"
     role="img" aria-label="%s">
  <title>%s</title>
  <desc>%s</desc>

  <defs>
%s
  </defs>

%s

  <g id="g-shadow" data-part="shadow">
    %s
  </g>

%s

%s

%s

%s
%s</svg>
""" % (name, p["label"], p["label"], p["label"], p["desc"], DEFS, STYLE,
       p["shadow"], p["pre"], legs(p["legs"]),
       body_group(p["pose"], p["inside"]),
       p["post"], "")

    io.open(os.path.join(OUT, "quill-%s.svg" % name), "w",
            encoding="utf-8", newline="\n").write(svg)
    return len(svg)


for k, v in STATES.items():
    print(k, build(k, v))
