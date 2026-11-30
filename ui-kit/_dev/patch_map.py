import io, os, re

base = r"D:\小勺一路向南\ui-kit\screens"

def rd(p):
    with io.open(p, encoding="utf-8") as f:
        return f.read()

def wr(p, s):
    with io.open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(s)

# ---------- 02 地图：圆点数字 -> 图标 ----------
p = os.path.join(base, "02-map.html")
s = rd(p)
icon = {"①": "check", "②": "check", "③": "birding", "④": "lock", "⑤": "lock", "⑥": "lock"}
for k, v in icon.items():
    s = s.replace('station__dot">%s<' % k,
                  'station__dot"><img src="../svg/icons/%s.svg" alt=""><' % v)
wr(p, s)
print("02-map:", "OK" if "icons/check.svg" in s else "MISS")

# ---------- CSS：站点圆点里的图标尺寸 ----------
cp = os.path.join(base, "_shell.css")
c = rd(cp)
if ".station__dot img" not in c:
    c = c.replace(".station__dot {",
                  ".station__dot img { width: 22px; height: 22px; display: block; }\n.station__dot {", 1)
    wr(cp, c)
print("css:", ".station__dot img" in rd(cp))
