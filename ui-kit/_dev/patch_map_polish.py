# -*- coding: utf-8 -*-
"""patch_map_polish.py
   1) "当前"书签左移，不再压住缩略图
   2) 锁定站补一枚虚线"?"占位，避免右侧出现空洞
   3) 站点行距放宽，吃掉底部多余留白
"""
import io, re

h = r"D:\小勺一路向南\ui-kit\screens\02-map.html"
s = io.open(h, encoding="utf-8").read()

# 锁定站占位
s = re.sub(r'(<div class="station" data-state="locked">)',
           r'\1', s)
def lock_ph(m):
    return m.group(0) + '\n          <div class="station__thumb station__thumb--unknown">?</div>'
s = re.sub(r'<div class="station__body"[^>]*>(?=(?:(?!station__thumb).)*?</div>\s*</div>)', lambda m: m.group(0), s)

# 更稳的做法：按 locked 块逐段插入
parts = s.split('<div class="station" data-state="locked">')
out = [parts[0]]
for seg in parts[1:]:
    if "station__thumb" not in seg:
        i = seg.find('>') + 1           # station__body 开标签结束
        seg = seg[:i] + '\n          <div class="station__thumb station__thumb--unknown">?</div>' + seg[i:]
    out.append(seg)
s = '<div class="station" data-state="locked">'.join(out)

io.open(h, "w", encoding="utf-8", newline="\n").write(s)

c = r"D:\小勺一路向南\ui-kit\screens\_shell.css"
t = io.open(c, encoding="utf-8").read()

t = t.replace(""".station__now {
  position: absolute;
  right: 8px;""", """.station__now {
  position: absolute;
  right: 62px;""")

t = t.replace("""  gap: 11px;
  padding-bottom: 10px;
}""", """  gap: 11px;
  padding-bottom: 15px;
}""")

t = t.replace(""".station__thumb img {""", """.station__thumb--unknown {
  display: grid;
  place-items: center;
  border-style: dashed;
  border-color: var(--line-soft);
  background: var(--surface-sunk);
  color: var(--ink-300, #A2927C);
  font-size: 15px;
  font-weight: 800;
}
.station__thumb img {""")

io.open(c, "w", encoding="utf-8", newline="\n").write(t)
print("polish ok")
