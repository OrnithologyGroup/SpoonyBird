# -*- coding: utf-8 -*-
"""patch_tutor_beak12.py · 喙改为左右对称的下弯小三角（锈红），与小勺的黑色勺喙同族"""
import io, re

p = r"D:\小勺一路向南\ui-kit\svg\tutor-chen.svg"
s = io.open(p, encoding="utf-8").read()

m = re.search(r'  <g id="g-bill".*?</g>\n', s, re.S)
assert m
new_group = '''  <g id="g-bill" data-part="bill">
    <path d="M100,100.6
             C104.8,101.2 108.8,105.4 110.2,111.6
             C110.6,113.4 109.2,114.6 107.4,114.6
             C103,114.6 97,114.6 92.6,114.6
             C90.8,114.6 89.4,113.4 89.8,111.6
             C91.2,105.4 95.2,101.2 100,100.6 Z"
          fill="#C4553B" class="ink"/>
  </g>
'''
s = s[:m.start()] + new_group + s[m.end():]
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("beak symmetric")
