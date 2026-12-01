# -*- coding: utf-8 -*-
"""patch_quill_light.py · 删掉腹部那块硬边白椭圆（在这个尺寸下读成"蛋里还有一个蛋"），
   改用一枚柔和径向光斑，避免硬边。
"""
import io

p = r"D:\小勺一路向南\ui-kit\svg\quill-master.svg"
s = io.open(p, encoding="utf-8").read()

s = s.replace('<ellipse cx="84" cy="156" rx="24" ry="15" fill="#FFFFFF" opacity=".38"/>',
              '<ellipse cx="86" cy="152" rx="30" ry="20" fill="url(#qm7-bellylight)"/>')

# 在 defs 末尾追加柔光渐变
if "qm7-bellylight" not in s.split("</defs>")[0]:
    grad = """    <radialGradient id="qm7-bellylight" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0"   stop-color="#FFFFFF" stop-opacity="0.5"/>
      <stop offset="0.6" stop-color="#FFFFFF" stop-opacity="0.22"/>
      <stop offset="1"   stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
"""
    s = s.replace("  </defs>", grad + "  </defs>", 1)

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("belly light softened")
