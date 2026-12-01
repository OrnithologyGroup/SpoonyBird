# -*- coding: utf-8 -*-
"""patch_tutor_bill10.py · 最简可行喙：平直、无钩、无装饰线，根部 9 单位向尖端收成 2 单位。
   复杂造型在 132px 下只会变成"胡子"，此时"干净"优先于"写实"。
"""
import io, re

p = r"D:\小勺一路向南\ui-kit\svg\tutor-chen.svg"
s = io.open(p, encoding="utf-8").read()

# 抽取 g-bill 整组后重写，避免残留旧路径
m = re.search(r'  <g id="g-bill".*?</g>\n', s, re.S)
assert m, "g-bill missing"
new_group = '''  <g id="g-bill" data-part="bill">
    <path d="M100,105.4
             C118,106.8 134,107.8 146,108.4
             C148.8,108.6 150.8,109.2 152.4,110.2
             C150.6,111.6 148.2,112.2 145.4,112.2
             C133,112.6 117,113.6 102,114.8
             C98.8,115 97.4,106 100,105.4 Z"
          fill="#33291F"/>
  </g>
'''
s = s[:m.start()] + new_group + s[m.end():]

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("bill simple")
