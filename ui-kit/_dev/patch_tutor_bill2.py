# -*- coding: utf-8 -*-
"""patch_tutor_bill2.py · 老塍喙：基部下移厚度并上移到眼下，避免"戳在腮上" """
import io

p = r"D:\小勺一路向南\ui-kit\svg\tutor-chen.svg"
s = io.open(p, encoding="utf-8").read()

old = """    <path d="M103,113
             C124,111.4 146,107.6 165,103.4
             C169,102.4 173.4,101.6 177.6,101.6
             C175,105.4 169.6,107.4 164,108.6
             C143,113 120,117 105,118.6
             C100.6,119.1 99.4,114.6 103,113 Z"
          fill="#33291F" opacity=".95"/>"""
new = """    <path d="M99,103.6
             C120,104.6 145,103.4 163,100.8
             C168,100.1 172.6,99.5 177.4,99.7
             C174.4,103.2 169.2,104.9 163.6,105.7
             C143,109.2 120,112.2 105,112.6
             C99.8,112.7 96.4,106.6 99,103.6 Z"
          fill="#33291F" opacity=".95"/>"""
assert old in s, "bill not found"
s = s.replace(old, new)
s = s.replace('<path d="M108,114.4 C128,111.6 148,107.4 162,103.6"',
              '<path d="M104,106.6 C124,107 146,105 162,101.6"')
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("tutor bill base fixed")
