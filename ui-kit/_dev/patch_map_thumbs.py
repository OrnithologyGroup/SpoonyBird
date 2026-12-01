# -*- coding: utf-8 -*-
"""patch_map_thumbs.py
   地图 6 站中前 3 站有实景图，给这三张卡右侧各加一枚 44px 圆角缩略图，
   锁定站保持空白（"未知"也是一种信息），同时给当前站加一条"当前"书签。
"""
import io, re

p = r"D:\小勺一路向南\ui-kit\screens\02-map.html"
s = io.open(p, encoding="utf-8").read()

thumbs = ["01-chukotka", "03-yalu", "02-tiaozini"]
idx = [0]

def add_thumb(m):
    if idx[0] < len(thumbs):
        name = thumbs[idx[0]]
        idx[0] += 1
        return m.group(0) + ('\n          <div class="station__thumb">'
                             '<img src="../scenes/%s.jpg" alt=""></div>' % name)
    idx[0] += 1
    return m.group(0)

s = re.sub(r'<div class="station__body"[^>]*>', add_thumb, s)

# 当前站书签
s = s.replace('<div class="station" data-state="current">',
              '<div class="station" data-state="current">\n        <span class="station__now">当前</span>')

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("thumbs inserted:", idx[0])

# ---------- CSS ----------
c = r"D:\小勺一路向南\ui-kit\screens\_shell.css"
t = io.open(c, encoding="utf-8").read()

t = t.replace("""  padding: 8px 12px 8px 14px;
  border: 1.4px solid var(--line-mid);""",
              """  padding: 8px 62px 8px 14px;
  border: 1.4px solid var(--line-mid);""")

addition = """
/* 站点缩略图：实景小相片，给"清单"加视觉锚点 */
.station__thumb {
  position: absolute;
  right: 9px;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  border-radius: 9px;
  overflow: hidden;
  border: 1.2px solid var(--line-mid);
  box-shadow: 0 1px 0 rgba(255, 253, 246, 0.9) inset,
              0 2px 4px rgba(60, 44, 24, 0.16);
  background: var(--surface-sunk);
}
.station__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* 当前站书签 */
.station__now {
  position: absolute;
  right: 8px;
  top: -6px;
  z-index: 2;
  padding: 1px 8px 2px;
  border-radius: 0 0 6px 6px;
  background: var(--accent);
  color: #FFF6EC;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.12em;
  box-shadow: 0 2px 4px rgba(120, 44, 24, 0.28);
}
.station[data-state="current"] .station__body {
  border-color: var(--accent-lo);
  box-shadow: var(--sh-2), var(--sh-inset-top);
}
"""
t = t.replace("/* 站点缩略图", "/* 站点缩略图")  # no-op guard
anchor = ".station__name {"
t = t.replace(anchor, addition + "\n" + anchor, 1)

io.open(c, "w", encoding="utf-8", newline="\n").write(t)
print("css ok")
