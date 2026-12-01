# -*- coding: utf-8 -*-
"""patch_chars_final.py
   小勺：喙收窄（底宽 30→24）、缩短（119→113），眼睛上移外扩，不再被喙压住内眼角
   老塍：腹部白椭圆改成径向渐变，去掉硬边
"""
import io

# ---------- 小勺 ----------
p = r"D:\小勺一路向南\ui-kit\svg\quill-master.svg"
s = io.open(p, encoding="utf-8").read()

old = """    <path d="M92,72
             C92,82 92.6,90 91.2,96
             C86.4,101 83.8,105.6 84.8,110
             C85.8,115.6 92.4,119 100,119
             C107.6,119 114.2,115.6 115.2,110
             C116.2,105.6 113.6,101 108.8,96
             C107.4,90 108,82 108,72 Z"
          fill="url(#qm7-bill)" class="ink"/>"""
new = """    <path d="M93,80
             C93,88 93.4,95 92.2,100
             C88.6,104.4 86.6,108.4 87.4,112
             C88.2,116.6 93.4,119.2 100,119.2
             C106.6,119.2 111.8,116.6 112.6,112
             C113.4,108.4 111.4,104.4 107.8,100
             C106.6,95 107,88 107,80 Z"
          fill="url(#qm7-bill)" class="ink"/>"""
assert old in s
s = s.replace(old, new)

s = s.replace('<path d="M88.4,102.4 C93.8,100 106.2,100 111.6,102.4"',
              '<path d="M90,105 C94.6,103 105.4,103 110,105"')
s = s.replace('<ellipse cx="96.2" cy="80" rx="1.4" ry="1.9" fill="#7C7062" opacity=".9"/>',
              '<ellipse cx="96.6" cy="86" rx="1.3" ry="1.7" fill="#7C7062" opacity=".85"/>')
s = s.replace('<ellipse cx="103.8" cy="80" rx="1.4" ry="1.9" fill="#7C7062" opacity=".9"/>',
              '<ellipse cx="103.4" cy="86" rx="1.3" ry="1.7" fill="#7C7062" opacity=".85"/>')

# 眼：上移 3、外扩 2
s = s.replace('<ellipse cx="78" cy="78" rx="6" ry="6.6" class="dark"/>',
              '<ellipse cx="76" cy="75" rx="6" ry="6.6" class="dark"/>')
s = s.replace('<ellipse cx="122" cy="78" rx="6" ry="6.6" class="dark"/>',
              '<ellipse cx="124" cy="75" rx="6" ry="6.6" class="dark"/>')
s = s.replace('<circle cx="76.2" cy="75.6" r="2.2" fill="#FFFFFF"/>',
              '<circle cx="74.2" cy="72.6" r="2.2" fill="#FFFFFF"/>')
s = s.replace('<circle cx="120.2" cy="75.6" r="2.2" fill="#FFFFFF"/>',
              '<circle cx="122.2" cy="72.6" r="2.2" fill="#FFFFFF"/>')

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("quill ok")

# ---------- 老塍 ----------
p = r"D:\小勺一路向南\ui-kit\svg\tutor-chen.svg"
s = io.open(p, encoding="utf-8").read()

s = s.replace('<ellipse cx="82" cy="148" rx="26" ry="17" fill="#FFFFFF" opacity=".5"/>',
              '<ellipse cx="82" cy="150" rx="34" ry="23" fill="url(#tc-belly)"/>')

if "tc-belly" not in s.split("</defs>")[0]:
    grad = """    <radialGradient id="tc-belly" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0"   stop-color="#FFFFFF" stop-opacity="0.42"/>
      <stop offset="0.6" stop-color="#FFFFFF" stop-opacity="0.18"/>
      <stop offset="1"   stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
"""
    s = s.replace("  </defs>", grad + "  </defs>", 1)

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("tutor ok")
