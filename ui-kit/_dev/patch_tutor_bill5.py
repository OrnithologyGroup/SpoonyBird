# -*- coding: utf-8 -*-
"""patch_tutor_bill5.py
   放弃"超长喙"这条识别路径（正视角度下 80 单位的水平黑条永远读成烟斗/口罩）。
   改为：
     · 喙收回中等长度（约 60 单位）、微上翘 —— 仍是塍鹬特征，但不抢戏
     · 新增 g-pointer 教鞭：一根细杆 + 锈红杆头，从右侧翅下伸出
   识别点变成"眼镜 + 教鞭"这组导师符号，缩放后依然成立。
"""
import io, re

p = r"D:\小勺一路向南\ui-kit\svg\tutor-chen.svg"
s = io.open(p, encoding="utf-8").read()

# 1) 喙收回
old = """    <path d="M97,95.6
             C121,98.2 147,98.4 165,96.4
             C170,95.8 174,95.4 177,95.8
             C175,100.6 169.4,103 163.6,103.8
             C142,108.4 119,113.6 104,117.4
             C96.6,119.2 93.4,108.6 97,95.6 Z"
          fill="#33291F"/>"""
new = """    <path d="M97,99.4
             C117,101.2 136,101.4 152,99.6
             C157,99 161,98.4 164.4,98.6
             C162.6,102 158.6,103.4 154,104.2
             C136,107.6 117,110 105,111.6
             C99,112.4 93.4,104.6 97,99.4 Z"
          fill="#33291F"/>"""
assert old in s, "bill missing"
s = s.replace(old, new)

s = s.replace('<path d="M103,101.4 C124,103.4 146,102 161,98.6"',
              '<path d="M102,103 C120,104.6 138,103.6 151,101.4"')
s = s.replace('<path d="M100,98.6 C122,101 146,101.2 163,99.2"',
              '<path d="M101,101.4 C120,103 138,103 151,101.2"')

# 2) 教鞭：从右侧翅下伸出，杆头锈红
pointer = '''
  <!-- 教鞭：导师的第二个识别点（正视角度下比"超长喙"更可靠），整组可删 -->
  <g id="g-pointer" data-part="pointer">
    <path d="M140,158 C158,146 175,132 190,118"
          fill="none" stroke="#8A6B45" stroke-width="4.2"
          stroke-linecap="round"/>
    <path d="M140,158 C158,146 175,132 190,118"
          fill="none" stroke="#C9A97A" stroke-width="1.6"
          stroke-linecap="round" opacity=".7"/>
    <circle cx="190.6" cy="117.4" r="4.2" fill="#C4553B"
            stroke="#33291F" stroke-width="2"/>
  </g>
</svg>'''
s = re.sub(r"</svg>\s*$", pointer.lstrip("\n"), s)

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("tutor: bill normalized + pointer added")
