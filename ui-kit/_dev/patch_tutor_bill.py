# -*- coding: utf-8 -*-
"""patch_tutor_bill.py · 老塍的喙：从"烟斗/胡子"改成真正的塍鹬细长直喙
   要点：起点压到镜框下缘以下、倾角放缓、整体变细、去掉两侧短镜腿
"""
import io

p = r"D:\小勺一路向南\ui-kit\svg\tutor-chen.svg"
s = io.open(p, encoding="utf-8").read()

old = """    <path d="M98,108.6
             C121,106.6 147,101 165,93
             C169.4,91 173.6,89.2 177.4,89
             C175.4,93.4 170.4,96.6 165,99
             C142,109.6 119,118 102,120
             C96.6,120.6 94.6,115 98,108.6 Z"
          fill="#33291F" opacity=".94"/>"""
new = """    <path d="M103,113
             C124,111.4 146,107.6 165,103.4
             C169,102.4 173.4,101.6 177.6,101.6
             C175,105.4 169.6,107.4 164,108.6
             C143,113 120,117 105,118.6
             C100.6,119.1 99.4,114.6 103,113 Z"
          fill="#33291F" opacity=".95"/>"""
assert old in s, "bill path missing"
s = s.replace(old, new)

s = s.replace('<path d="M104,111.4 C126,108.6 148,102.6 163,95.6"',
              '<path d="M108,114.4 C128,111.6 148,107.4 162,103.6"')

# 镜腿去掉（会读成"胡须"），只留镜框与鼻梁
s = s.replace('    <path d="M70.5,93 L63,89.5"/>\n', '')
s = s.replace('    <path d="M129.5,93 L137,89.5"/>\n', '')

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("tutor bill reworked")
