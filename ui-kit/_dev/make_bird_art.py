# -*- coding: utf-8 -*-
"""make_bird_art.py · 图鉴标本插画生成器 v2
   v2 修正：
   · 剪影加一个尖尾（原来左端是圆屁股，像企鹅）
   · 翅膀改成"从肩到腰"的水滴形，加 3 道羽轴，不再是圆包
   · 腿改成"墨线包色线"，两条腿不再各自重影
   · 喙收细、沙锥类略下弯，塍鹬单独上翘
   · 背羽加细斑点，胸腹加柔光，整体更像标本插画而不是图标
"""
import io, os, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'svg', 'birds')
INK = "#33291F"

SIL = ("M28,95 C38,85 52,74 64,67 C74,61 84,52 92,46 "
       "C96,38 102,33.5 108,35.5 C116,38 121,44 122,50 "
       "C123,56 121,60 118,62.5 C112,66.5 108,72 108,78 "
       "C112,86 118,94 118,102 C118,118 104,128 84,128 "
       "C64,128 46,120 36,110 C31,105 28,100 28,95 Z")

WING = ("M60,79 C75,73 91,82 96,95 C96,107 86,115 74,113 "
        "C62,110 56,97 60,79 Z")

SPECIES = {
    "dowitcher": dict(
        sid="no08", cn="半蹼鹬", en="Limnodromus semipalmatus",
        bill=(39, 4.5, 1.6, 0, "#2B2622"), head="#8A7554", back="#8A7355", back2="#66553C",
        belly="#FBF6EA", wing="#6E5C42", winghi="#9C8460", legs="#2B2622", patch="winter", eye="#161311",
    ),
    "curlew_sandpiper": dict(
        sid="no09", cn="弯嘴滨鹬", en="Calidris ferruginea",
        bill=(31, 3.1, 1.4, -11, "#2B2622"), head="#8A7554", back="#A89F94", back2="#847D74",
        belly="#FBF6EA", wing="#776E65", winghi="#BEB7A9", legs="#3A332B", patch="winter", eye="#161311",
    ),
    "sand_plover": dict(
        sid="no10", cn="铁嘴沙鸻", en="Anarhynchus leschenaultii",
        bill=(22, 6.8, 4.5, -1.5, "#2B2622"), head="#8A7554", back="#BAA37D", back2="#927F5F",
        belly="#FBF6EA", wing="#8A7355", winghi="#BDA87D", legs="#A9AB63", patch="winter", eye="#161311",
    ),
    "great_knot": dict(
        sid="no04", cn="大滨鹬", en="Calidris tenuirostris",
        bill=(31, 5.0, 1.6, -1.6, "#2B2622"),
        head="#8A7554", back="#7B6748", back2="#66553C",
        belly="#FBF6EA", wing="#6E5C42", winghi="#8C7754",
        legs="#3A332B", patch="belly", eye="#161311",
    ),
    "bar_tailed": dict(
        sid="no07", cn="斑尾塍鹬", en="Limosa lapponica",
        bill=(49, 4.2, 1.6, 7.0, "#3A2E26"),
        head="#C4694A", back="#8A6F4E", back2="#6F5638",
        belly="#FBF6EA", wing="#7C6146", winghi="#A08258",
        legs="#4A4038", patch="head_neck", eye="#161311",
    ),
    "red_knot": dict(
        sid="no05", cn="红腹滨鹬", en="Calidris canutus",
        bill=(26, 5.0, 1.6, -1.2, "#2B2622"),
        head="#9A7E5E", back="#8A7355", back2="#6E5B44",
        belly="#B9503A", wing="#7E6A4E", winghi="#9C8460",
        legs="#3A332B", patch="breast_belly", eye="#161311",
    ),
    "oystercatcher": dict(
        sid="no12", cn="蛎鹬", en="Haematopus ostralegus",
        bill=(40, 6.6, 2.4, 0.6, "#E0663C"),
        head="#26221F", back="#26221F", back2="#161311",
        belly="#FBF6EA", wing="#2E2A26", winghi="#433C36",
        legs="#D08A78", patch="black_bib", eye="#C0392B",
    ),
    # ---- v3 新增六种（P4 图鉴补全） ----
    "dunlin": dict(
        sid="no13", cn="黑腹滨鹬", en="Calidris alpina",
        bill=(28, 5.0, 1.6, -2.2, "#2B2622"),
        head="#BCA683", back="#AD9A78", back2="#8B7A5C",
        belly="#FBF6EA", wing="#9A8663", winghi="#BCA681",
        legs="#3A332B", patch="belly", patch_color="#2A2622", eye="#161311",
    ),
    "kentish": dict(
        sid="no14", cn="环颈鸻", en="Charadrius alexandrinus",
        bill=(16, 5.2, 1.8, 0.0, "#2B2622"),
        head="#D8BE97", back="#C9AB80", back2="#A98E6A",
        belly="#FFFDF6", wing="#CDB089", winghi="#E0C6A0",
        legs="#6B5E50", patch="bands", patch_color="#3A332B", eye="#161311",
    ),
    "curlew": dict(
        sid="no16", cn="白腰杓鹬", en="Numenius arquata",
        bill=(34, 4.8, 1.6, -6.2, "#3A2E26"),
        head="#B39872", back="#A08A66", back2="#7E6B4E",
        belly="#FBF6EA", wing="#8F7A58", winghi="#AF9871",
        legs="#6E6258", patch="none", eye="#161311",
    ),
    "redshank": dict(
        sid="no18", cn="鹤鹬", en="Tringa erythropus",
        bill=(36, 4.4, 1.5, -1.4, "#2B2622"),
        head="#4A423B", back="#3E3833", back2="#2C2825",
        belly="#F6EFE3", wing="#332E29", winghi="#514942",
        legs="#C4553B", patch="belly", patch_color="#FBF6EA", eye="#161311",
    ),
    "relict_gull": dict(
        sid="no21", cn="遗鸥", en="Ichthyaetus relictus",
        bill=(24, 5.6, 2.2, 1.6, "#B8452E"),
        head="#2A2622", back="#E7E3D7", back2="#C9C4B6",
        belly="#FFFFFF", wing="#D8D3C4", winghi="#EFEADB",
        legs="#8A2B22", patch="hood", patch_color="#2A2622", eye="#161311",
    ),
    "saunders_gull": dict(
        sid="no22", cn="黑嘴鸥", en="Saundersilarus saundersi",
        bill=(24, 5.4, 2.2, 1.2, "#2B2622"),
        head="#FFFDF6", back="#DCD8CA", back2="#BFB9A8",
        belly="#FFFFFF", wing="#CFC9B9", winghi="#E8E2D2",
        legs="#8A2B22", patch="cap", patch_color="#2A2622", eye="#161311",
    ),
    "stork": dict(
        sid="no23", cn="东方白鹳", en="Ciconia boyciana",
        bill=(40, 6.0, 2.4, -0.6, "#3A2E26"),
        head="#FBF6EA", back="#F7F2E6", back2="#DCD5C4",
        belly="#FFFFFF", wing="#2E2A26", winghi="#484039",
        legs="#C4553B", patch="wing_black", eye="#161311",
    ),
}


def bill_path(x, y, L, base, tip, curve):
    y1, y2 = y - base / 2, y + base / 2
    tipy = y - curve
    return (f"M{x},{y1} "
            f"C{x + L * 0.42},{y1 - curve * 0.45} {x + L - tip},{tipy - tip * 0.4} {x + L},{tipy} "
            f"C{x + L - tip * 0.6},{tipy + tip * 1.1} {x + L * 0.42},{y2 - curve * 0.3} {x},{y2} Z")


def build(name, p):
    n = p["sid"]
    L, base, tip, curve, billc = p["bill"]
    bill = bill_path(118, 56.5, L, base, tip, curve)

    belly_patch = ""
    pc = p.get("patch_color", "#3B332B")
    if p["patch"] == "winter":
        belly_patch = ('<path d="M99 57Q110 54 122 53L132 135H45Q96 128 99 85Z" fill="%s"/>' % p['belly']
                       + '<path d="M94 51Q105 38 120 45L121 48Q109 44 94 51" fill="%s"/>' % p['belly'])
        if name == "sand_plover":
            belly_patch += '<path d="M96 53L111 47 115 53 102 60ZM96 75L110 80 105 91 92 86Z" fill="#66553C"/>'
    elif p["patch"] == "belly":
        belly_patch = '<ellipse cx="90" cy="120" rx="27" ry="10" fill="%s"/>' % pc
    elif p["patch"] == "bands":
        # 环颈鸻：胸前的两道横带
        belly_patch = ('<path d="M104,64 C112,70 116,78 114,84 '
                       'C100,80 88,80 76,84 C70,74 78,64 90,62 Z" fill="%s" opacity=".85"/>' % pc)
        belly_patch += ('<path d="M99,44 C110,46 118,52 120,58 L112,60 '
                        'C108,54 102,50 95,48 Z" fill="%s"/>' % pc)
    elif p["patch"] == "hood":
        # 遗鸥：整个头是黑的
        belly_patch = ('<path d="M92,30 C112,30 125,42 124,58 C123,70 114,77 104,79 '
                       'L88,66 Z" fill="%s"/>' % pc)
    elif p["patch"] == "cap":
        # 黑嘴鸥：只盖头顶一块
        belly_patch = ('<path d="M96,30 C114,30 124,40 124,50 C114,46 104,44 94,46 Z" fill="%s"/>' % pc)
    elif p["patch"] == "wing_black":
        # 东方白鹳：黑色飞羽压在体侧
        belly_patch = ('<path d="M60,74 C82,72 96,88 96,106 C96,120 86,128 72,128 '
                       'C64,128 56,124 52,118 C66,122 80,116 86,104 C90,94 78,80 60,78 Z" '
                       'fill="%s"/>' % pc)
    elif p["patch"] == "head_neck":
        belly_patch = ('<path d="M94,33 C112,33 124,44 123,58 C121,69 112,75 103,77 '
                       'L90,66 Z" fill="#C4694A"/>')
        belly_patch += ('<ellipse cx="108" cy="74" rx="12" ry="12" fill="#C4694A"/>')
    elif p["patch"] == "breast_belly":
        belly_patch = ('<path d="M104,72 C114,82 120,94 118,105 C116,120 100,128 84,128 '
                       'C73,128 65,123 59,116 C70,120 83,117 91,109 C99,101 103,86 102,76 Z" '
                       'fill="#C4553B"/>')
    else:  # black_bib：蛎鹬黑头黑胸 + 白腹
        belly_patch = ('<path d="M94,33 C112,33 124,44 123,58 C121,69 112,75 103,77 '
                       'L90,66 Z" fill="#26221F"/>')
        belly_patch += ('<path d="M101,84 C113,95 118,106 113,115 C105,125 92,128 82,128 '
                    'C70,128 59,124 53,117 C66,123 81,121 90,112 C98,104 100,93 101,84 Z" '
                    'fill="#FBF6EA"/>')

    # 背羽斑点
    spots = "".join(
        '<circle cx="%.1f" cy="%.1f" r="1.5" fill="#000" opacity=".16"/>' % (x, y)
        for x, y in [(58, 78), (66, 72), (74, 68), (82, 64), (90, 60), (98, 56), (62, 88), (70, 82)]
    )

    svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<!-- {p["cn"]} {p["en"]} · 图鉴标本插画 v2（生成器 _dev/make_bird_art.py） -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160"
     role="img" aria-label="{p["cn"]}">
  <title>{p["cn"]} · {p["en"]}</title>
  <defs>
    <linearGradient id="bp-{n}" x1="0.28" y1="0.05" x2="0.7" y2="1">
      <stop offset="0"   stop-color="{p['back']}"/>
      <stop offset="0.5" stop-color="{p['back2']}"/>
      <stop offset="1"   stop-color="{p['back2']}"/>
    </linearGradient>
    <linearGradient id="bw-{n}" x1="0.2" y1="0" x2="0.9" y2="1">
      <stop offset="0" stop-color="{p['winghi']}"/>
      <stop offset="1" stop-color="{p['wing']}"/>
    </linearGradient>
    <radialGradient id="bl-{n}" cx="0.42" cy="0.3" r="0.75">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.42"/>
      <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="bc-{n}"><path d="{SIL}"/></clipPath>
  </defs>

  <ellipse cx="78" cy="140" rx="31" ry="4.6" fill="#33291F" opacity=".12"/>

  <!-- 腿：墨线包色线 -->
  <g fill="none" stroke-linecap="round">
    <g stroke="{INK}" stroke-width="5.6">
      <path d="M72,122 L70,138"/><path d="M88,122 L90,138"/>
    </g>
    <g stroke="{p['legs']}" stroke-width="2.6">
      <path d="M72,122 L70,138"/><path d="M88,122 L90,138"/>
    </g>
    <g stroke="{INK}" stroke-width="4.2">
      <path d="M61,140 L70,140 L78,140"/><path d="M82,140 L90,140 L98,140"/>
    </g>
    <g stroke="{p['legs']}" stroke-width="1.9">
      <path d="M61,140 L70,140 L78,140"/><path d="M82,140 L90,140 L98,140"/>
    </g>
  </g>

  <!-- 尾羽（先画，根部被身体压住） -->
  <path d="M46,116 C36,110 30,100 27,93 C36,97 45,99 52,100 Z"
        fill="{p['back2']}" stroke="{INK}" stroke-width="2" stroke-linejoin="round"/>

  <!-- 主体 -->
  <path d="{SIL}" fill="url(#bp-{n})" stroke="{INK}" stroke-width="2.2"
        stroke-linejoin="round"/>

  <g clip-path="url(#bc-{n})">
    {belly_patch}
    {spots}
    <path d="M104,42 C118,50 123,64 119,80 L130,74 L130,36 Z" fill="#000" opacity=".10"/>
    <ellipse cx="72" cy="100" rx="28" ry="20" fill="url(#bl-{n})"/>
  </g>

  <!-- 翅膀 -->
  <path d="{WING}" fill="url(#bw-{n})" stroke="{INK}" stroke-width="2.2"
        stroke-linejoin="round"/>
  <g fill="none" stroke="{INK}" stroke-width="1.3" opacity=".22" stroke-linecap="round">
    <path d="M64,84 C74,90 82,100 86,112"/>
    <path d="M71,80 C81,87 89,97 92,108"/>
    <path d="M58,90 C67,95 74,104 77,114"/>
  </g>

  <!-- 喙 -->
  <path d="{bill}" fill="{billc}" stroke="{INK}" stroke-width="2" stroke-linejoin="round"/>

  <!-- 眼 -->
  <circle cx="110" cy="49.5" r="5.4" fill="{p['eye']}"/>
  <circle cx="108.2" cy="47.6" r="1.8" fill="#FFFFFF"/>
</svg>
'''
    io.open(os.path.join(ROOT, name + ".svg"), "w", encoding="utf-8", newline="\n").write(svg)
    return len(svg)


if __name__ == "__main__":
    for k in sys.argv[1:] or SPECIES:
        print(k, build(k, SPECIES[k]))
