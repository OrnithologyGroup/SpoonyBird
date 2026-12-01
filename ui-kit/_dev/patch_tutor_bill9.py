# -*- coding: utf-8 -*-
"""patch_tutor_bill9.py · 终版：镜框与腮红之间腾出一条带子给喙，去掉造成"倒刺"的细线
   1) 腮红下移 118 → 125
   2) 喙加长到 x≈152、根部 11 单位厚，微上翘
   3) 删掉两条会读成"倒刺/胡须"的浅色细分线
"""
import io, re

p = r"D:\小勺一路向南\ui-kit\svg\tutor-chen.svg"
s = io.open(p, encoding="utf-8").read()

s = s.replace('<ellipse cx="74" cy="118" rx="8" ry="5" class="blush" opacity=".85"/>',
              '<ellipse cx="74" cy="126" rx="8" ry="5" class="blush" opacity=".85"/>')
s = s.replace('<ellipse cx="126" cy="118" rx="8" ry="5" class="blush" opacity=".85"/>',
              '<ellipse cx="126" cy="126" rx="8" ry="5" class="blush" opacity=".85"/>')

old = """    <path d="M100,107.8
             C112,108.4 124,106.8 132,104.2
             C135.4,103 138.2,102.2 141,102.4
             C138.8,105.6 134.8,108 130,109.4
             C121,112.4 110,113.8 102,114
             C98.4,114.1 97.4,108.2 100,107.8 Z"
          fill="#33291F"/>"""
new = """    <path d="M100,107
             C114,108.2 128,107.8 140,105.6
             C144.6,104.6 148.6,103.6 152,103.8
             C150.6,107.2 146.4,109.8 141,111.6
             C129,115.6 114,118 102,118.4
             C97.8,118.5 97,109.6 100,107 Z"
          fill="#33291F"/>"""
assert old in s, "bill missing"
s = s.replace(old, new)

# 删掉所有浅色细分线（会读成倒刺/胡须）
s = re.sub(r'\n *<path d="M10[0-9],[0-9.]+ C1[0-9]{2},[0-9. ]+C1[0-9]{2},[0-9.]+"\n *fill="none" stroke="#6E6357"[^/]*/>', '', s)

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("tutor final")
