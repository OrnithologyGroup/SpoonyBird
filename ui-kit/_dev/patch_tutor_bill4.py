# -*- coding: utf-8 -*-
"""patch_tutor_bill4.py · 喙改成"宽基楔形"：根部几乎与眼睛同高、向尖端收成细笔，
   根部被镜框压住，读起来是鸟喙而不是烟斗/牙签。
"""
import io, re

p = r"D:\小勺一路向南\ui-kit\svg\tutor-chen.svg"
s = io.open(p, encoding="utf-8").read()

old = """    <path d="M99,107.6
             C119,108.8 143,107.6 161,105
             C166,104.3 170.6,103.7 175.4,103.9
             C172.4,107.4 167.2,109.1 161.6,109.9
             C141,113.4 119,116.4 105,116.6
             C99.8,116.7 96.4,110.6 99,107.6 Z"
          fill="#33291F" opacity=".95"/>"""
new = """    <path d="M97,95.6
             C121,98.2 147,98.4 165,96.4
             C170,95.8 174,95.4 177,95.8
             C175,100.6 169.4,103 163.6,103.8
             C142,108.4 119,113.6 104,117.4
             C96.6,119.2 93.4,108.6 97,95.6 Z"
          fill="#33291F"/>"""
assert old in s, "bill geo missing"
s = s.replace(old, new)

s = s.replace('<path d="M104,110.6 C123,111 145,109 160,105.8"',
              '<path d="M103,101.4 C124,103.4 146,102 161,98.6"')

# 喙上沿加一道极细的高光，打破"实心黑条"的呆板
s = s.replace("""  </g>
</svg>""", """    <path d="M100,98.6 C122,101 146,101.2 163,99.2"
          fill="none" stroke="#6E6357" stroke-width="1.2"
          stroke-linecap="round" opacity=".5"/>
  </g>
</svg>""")

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("bill wedge done")
