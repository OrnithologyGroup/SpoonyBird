# -*- coding: utf-8 -*-
"""patch_quill_beak.py · 小勺勺喙再收紧一档（72→118.6，占身体约 1/3），
   腹部高光减弱并下移，避免与喙叠成"长鼻子"。
"""
import io

p = r"D:\小勺一路向南\ui-kit\svg\quill-master.svg"
s = io.open(p, encoding="utf-8").read()

old = """    <path d="M92,72
             C92,84 92.4,94 91,101
             C86.6,107 84.4,112.4 85.4,118
             C86.4,124 92.6,128 100,128
             C107.4,128 113.6,124 114.6,118
             C115.6,112.4 113.4,107 109,101
             C107.6,94 108,84 108,72 Z"
          fill="url(#qm7-bill)" class="ink"/>"""
new = """    <path d="M92,72
             C92,82 92.6,90 91.2,96
             C86.4,101 83.8,105.6 84.8,110
             C85.8,115.6 92.4,119 100,119
             C107.6,119 114.2,115.6 115.2,110
             C116.2,105.6 113.6,101 108.8,96
             C107.4,90 108,82 108,72 Z"
          fill="url(#qm7-bill)" class="ink"/>"""
assert old in s, "bill missing"
s = s.replace(old, new)

s = s.replace('<path d="M87.8,108 C93.4,105.4 106.6,105.4 112.2,108"',
              '<path d="M88.4,102.4 C93.8,100 106.2,100 111.6,102.4"')

# 腹部高光：减弱、下移、缩小
s = s.replace('<ellipse cx="82" cy="146" rx="28" ry="19" fill="#FFFFFF" opacity=".55"/>',
              '<ellipse cx="84" cy="156" rx="24" ry="15" fill="#FFFFFF" opacity=".38"/>')

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("quill beak tightened")
