# -*- coding: utf-8 -*-
import io
p = r"D:\小勺一路向南\ui-kit\svg\tutor-chen.svg"
s = io.open(p, encoding="utf-8").read()
s = s.replace('<g id="g-bill" data-part="bill">',
              '<g id="g-bill" data-part="bill" transform="translate(3,-6)">')
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("bill shifted up-right")
