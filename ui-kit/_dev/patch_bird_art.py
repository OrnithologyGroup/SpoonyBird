# -*- coding: utf-8 -*-
"""patch_bird_art.py · 三处收尾：
   1) 尾羽挪到身体之前绘制，根部被身体压住，不再像"贴上去的三角鳍"
   2) 翅膀羽轴改成从肩部向右下扫的放射线（原来像贝壳的同心棱）
   3) 蛎鹬白腹改成沿体下缘的月牙，不再是硬边椭圆
"""
import io, re

p = r"D:\小勺一路向南\ui-kit\_dev\make_bird_art.py"
s = io.open(p, encoding="utf-8").read()

# 1) 尾羽：抽出来放到主体之前
old_tail = '''  <!-- 尾羽 -->
  <path d="M40,112 C34,106 29,100 28,95 C34,98 41,101 47,104 Z"
        fill="{p['back2']}" stroke="{INK}" stroke-width="2" stroke-linejoin="round"/>

'''
assert old_tail in s
s = s.replace(old_tail, "")

s = s.replace('''  <!-- 主体 -->
  <path d="{SIL}"''', '''  <!-- 尾羽（先画，根部被身体压住） -->
  <path d="M46,116 C36,110 30,100 27,93 C36,97 45,99 52,100 Z"
        fill="{p['back2']}" stroke="{INK}" stroke-width="2" stroke-linejoin="round"/>

  <!-- 主体 -->
  <path d="{SIL}"''')

# 2) 翅膀羽轴：放射方向
s = s.replace('''    <path d="M68,86 C76,90 82,98 84,108"/>
    <path d="M74,82 C82,88 88,96 90,104"/>
    <path d="M62,92 C68,96 72,102 74,110"/>''',
              '''    <path d="M64,84 C74,90 82,100 86,112"/>
    <path d="M71,80 C81,87 89,97 92,108"/>
    <path d="M58,90 C67,95 74,104 77,114"/>''')

# 3) 蛎鹬白腹：月牙
s = s.replace('''    belly_patch += ('<ellipse cx="92" cy="116" rx="26" ry="14" fill="#FBF6EA"/>')''',
              '''    belly_patch += ('<path d="M101,84 C113,95 118,106 113,115 C105,125 92,128 82,128 '
                    'C70,128 59,124 53,117 C66,123 81,121 90,112 C98,104 100,93 101,84 Z" '
                    'fill="#FBF6EA"/>')''')

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("patched")
