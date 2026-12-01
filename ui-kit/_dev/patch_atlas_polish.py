# -*- coding: utf-8 -*-
"""patch_atlas_polish.py
   1) 标本图放大（74%→86%），卡片不再显得空
   2) 未解锁卡改"虚线框 + 锁 + ?"，替掉现在那团糊掉的灰剪影
   3) 列表底部补 padding，最后一行不再被导航压住
"""
import io, re

h = r"D:\小勺一路向南\ui-kit\screens\05-atlas.html"
s = io.open(h, encoding="utf-8").read()

s = s.replace('<div class="bird__art"><img src="../svg/birds/silhouette.svg" alt=""></div>',
              '<div class="bird__art bird__art--locked">'
              '<img src="../svg/icons/lock.svg" alt=""></div>')

io.open(h, "w", encoding="utf-8", newline="\n").write(s)

c = r"D:\小勺一路向南\ui-kit\screens\_shell.css"
t = io.open(c, encoding="utf-8").read()

t = t.replace(""".bird__art img {
  width: 74%;
  height: 74%;""", """.bird__art img {
  width: 86%;
  height: 86%;""")

t = t.replace(""".bird[data-state="locked"] .bird__art img { opacity: 0.4; filter: grayscale(1); }""",
              """.bird__art--locked img {
  width: 26px;
  height: 26px;
  opacity: 0.28;
}
.bird[data-state="locked"] .bird__art img { opacity: 0.4; filter: grayscale(1); }""")

# 列表底部补白
if ".atlas {" in t:
    t = re.sub(r"(\.atlas \{[^}]*?)padding-bottom: *\d+px;", r"\1padding-bottom: 18px;", t)
else:
    t = t.replace(".bird {", """.atlas { padding-bottom: 18px; }
.bird {""", 1)

io.open(c, "w", encoding="utf-8", newline="\n").write(t)
print("atlas polished")
