# -*- coding: utf-8 -*-
"""patch_face.py · 小勺面部按提案收紧：喙改短饱满、眼睛放大、腮红外移
   同时把老塍的喙改粗一点，避免读成"牙签"
"""
import io, re

ROOT = r"D:\小勺一路向南\ui-kit"

# ---------- 小勺母版 ----------
p = ROOT + r"\svg\quill-master.svg"
s = io.open(p, encoding="utf-8").read()

old_bill = """    <path d="M93,74
             C93,88 93.4,98 92,106
             C88.4,112 85.8,118 86.6,124.6
             C87.4,132 93.4,136.6 100,136.6
             C106.6,136.6 112.6,132 113.4,124.6
             C114.2,118 111.6,112 108,106
             C106.6,100 107,90 107,74 Z"
          fill="url(#qm7-bill)" class="ink"/>"""
new_bill = """    <path d="M92,72
             C92,84 92.4,94 91,101
             C86.6,107 84.4,112.4 85.4,118
             C86.4,124 92.6,128 100,128
             C107.4,128 113.6,124 114.6,118
             C115.6,112.4 113.4,107 109,101
             C107.6,94 108,84 108,72 Z"
          fill="url(#qm7-bill)" class="ink"/>"""
assert old_bill in s, "bill not found"
s = s.replace(old_bill, new_bill)

# 分缝、鼻孔跟着下移一点
s = s.replace('<path d="M87.4,114 C93,111.2 107,111.2 112.6,114"',
              '<path d="M87.8,108 C93.4,105.4 106.6,105.4 112.2,108"')
s = s.replace('<ellipse cx="96.4" cy="82" rx="1.4" ry="1.9" fill="#7C7062" opacity=".9"/>',
              '<ellipse cx="96.2" cy="80" rx="1.4" ry="1.9" fill="#7C7062" opacity=".9"/>')
s = s.replace('<ellipse cx="103.6" cy="82" rx="1.4" ry="1.9" fill="#7C7062" opacity=".9"/>',
              '<ellipse cx="103.8" cy="80" rx="1.4" ry="1.9" fill="#7C7062" opacity=".9"/>')

# 眼睛放大 + 外移（提案里眼距更宽、眼更大）
old_eye = """    <ellipse cx="81" cy="79" rx="4.8" ry="5.4" class="dark"/>
    <ellipse cx="119" cy="79" rx="4.8" ry="5.4" class="dark"/>
    <circle cx="79.6" cy="77" r="1.8" fill="#FFFFFF"/>
    <circle cx="117.6" cy="77" r="1.8" fill="#FFFFFF"/>"""
new_eye = """    <ellipse cx="78" cy="78" rx="6" ry="6.6" class="dark"/>
    <ellipse cx="122" cy="78" rx="6" ry="6.6" class="dark"/>
    <circle cx="76.2" cy="75.6" r="2.2" fill="#FFFFFF"/>
    <circle cx="120.2" cy="75.6" r="2.2" fill="#FFFFFF"/>"""
assert old_eye in s
s = s.replace(old_eye, new_eye)

# 腮红外移
s = s.replace('<ellipse cx="70" cy="92" rx="8.4" ry="5.4" class="blush" opacity=".9"/>',
              '<ellipse cx="66" cy="96" rx="8.6" ry="5.6" class="blush" opacity=".88"/>')
s = s.replace('<ellipse cx="130" cy="92" rx="8.4" ry="5.4" class="blush" opacity=".9"/>',
              '<ellipse cx="134" cy="96" rx="8.6" ry="5.6" class="blush" opacity=".88"/>')

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("quill-master face updated")

# ---------- 老塍：喙加粗 ----------
p = ROOT + r"\svg\tutor-chen.svg"
s = io.open(p, encoding="utf-8").read()
old = """    <path d="M99,112
             C122,110 148,104 166,95
             C170,93 174,91.4 177.4,91.4
             C175,94.6 170,97.6 165,99.6
             C143,108.6 120,116 103,117.6
             C99,117.9 97,114.2 99,112 Z"
          fill="#33291F" opacity=".94"/>"""
new = """    <path d="M98,108.6
             C121,106.6 147,101 165,93
             C169.4,91 173.6,89.2 177.4,89
             C175.4,93.4 170.4,96.6 165,99
             C142,109.6 119,118 102,120
             C96.6,120.6 94.6,115 98,108.6 Z"
          fill="#33291F" opacity=".94"/>"""
assert old in s, "tutor bill not found"
s = s.replace(old, new)
s = s.replace('<path d="M104,113.4 C126,111 148,105.4 164,97.6"',
              '<path d="M104,111.4 C126,108.6 148,102.6 163,95.6"')
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("tutor bill thickened")
