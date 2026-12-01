# -*- coding: utf-8 -*-
"""patch_tutor_bill3.py
   把喙组挪到眼镜组之前（眼镜压在喙根上，读起来才像"喙从镜框后伸出去"，
   而不是贴在镜框下缘的胡子），同时把喙根下移 4、收短一点。
"""
import io, re

p = r"D:\小勺一路向南\ui-kit\svg\tutor-chen.svg"
s = io.open(p, encoding="utf-8").read()

# 1) 喙根下移 4、整体收 3
old_geo = """    <path d="M99,103.6
             C120,104.6 145,103.4 163,100.8
             C168,100.1 172.6,99.5 177.4,99.7
             C174.4,103.2 169.2,104.9 163.6,105.7
             C143,109.2 120,112.2 105,112.6
             C99.8,112.7 96.4,106.6 99,103.6 Z"
          fill="#33291F" opacity=".95"/>"""
new_geo = """    <path d="M99,107.6
             C119,108.8 143,107.6 161,105
             C166,104.3 170.6,103.7 175.4,103.9
             C172.4,107.4 167.2,109.1 161.6,109.9
             C141,113.4 119,116.4 105,116.6
             C99.8,116.7 96.4,110.6 99,107.6 Z"
          fill="#33291F" opacity=".95"/>"""
assert old_geo in s, "geo missing"
s = s.replace(old_geo, new_geo)
s = s.replace('<path d="M104,106.6 C124,107 146,105 162,101.6"',
              '<path d="M104,110.6 C123,111 145,109 160,105.8"')

# 2) 抽出 g-bill 整组
m = re.search(r"  <!-- 喙：.*?-->\n  <g id=\"g-bill\".*?</g>\n", s, re.S)
assert m, "bill group missing"
bill_block = m.group(0)
s = s.replace(bill_block, "")

# 3) 插到眼镜注释之前
anchor = "  <!-- 圆框眼镜：导师标识，整组可删 -->\n"
assert anchor in s
comment = "  <!-- 喙：细长笔直、尖端上翘；画在眼镜之前，让镜框自然压住喙根 -->\n"
s = s.replace(anchor, comment + bill_block.replace("  <!-- 喙：.*?-->", "").lstrip() + "\n" + anchor)

s = s.replace("\n\n\n", "\n\n")
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("bill moved behind glasses")
