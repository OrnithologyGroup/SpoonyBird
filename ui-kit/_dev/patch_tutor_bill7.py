# -*- coding: utf-8 -*-
"""patch_tutor_bill7.py · 终版喙：短而上翘（约 40 单位），从右镜框下缘探出。
   正视角度下不再与镜框/腮红打架；物种识别让位给"眼镜 + 教鞭 + 锈红帽"。
"""
import io

p = r"D:\小勺一路向南\ui-kit\svg\tutor-chen.svg"
s = io.open(p, encoding="utf-8").read()

s = s.replace('<g id="g-bill" data-part="bill" transform="translate(3,-6)">',
              '<g id="g-bill" data-part="bill">')

old = """    <path d="M97,99.4
             C117,101.2 136,101.4 152,99.6
             C157,99 161,98.4 164.4,98.6
             C162.6,102 158.6,103.4 154,104.2
             C136,107.6 117,110 105,111.6
             C99,112.4 93.4,104.6 97,99.4 Z"
          fill="#33291F"/>"""
new = """    <path d="M100,101
             C112,101.6 124,99.6 132,96.6
             C135.4,95.2 138.2,94.2 141,94.4
             C138.8,97.8 134.8,100.6 130,102.2
             C121,105.6 110,107.2 102,107.4
             C98.4,107.5 97.4,101.6 100,101 Z"
          fill="#33291F"/>"""
assert old in s, "bill missing"
s = s.replace(old, new)

s = s.replace('<path d="M102,103 C120,104.6 138,103.6 151,101.4"',
              '<path d="M103,102.2 C114,102.4 126,100.4 137,97.2"')
s = s.replace('<path d="M101,101.4 C120,103 138,103 151,101.2"',
              '<path d="M103,101.6 C114,101.8 126,99.8 136,96.8"')

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("tutor final bill")
