import io, os, re

base = r"D:\小勺一路向南\ui-kit\screens"

def rd(p):
    with io.open(p, encoding="utf-8") as f:
        return f.read()

def wr(p, s):
    with io.open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(s)

NAV = {"map": "depart", "birding": "birding", "quiz": "quiz", "cabin": "cabin"}

def fix_common(s):
    s = s.replace('<body class="wire">', '<body>')
    s = s.replace('<a class="topbar__back" href="01-home.html" aria-label="返回">←</a>',
                  '<a class="topbar__back" href="01-home.html" aria-label="返回">'
                  '<img src="../svg/icons/back.svg" alt=""></a>')
    # 导航图标：按 data-go 换真图标
    def navrep(m):
        head, go = m.group(1), m.group(2)
        ico = NAV.get(go, "depart")
        return head + '<img class="nav__icon" src="../svg/icons/%s.svg" alt="">' % ico
    s = re.sub(r'(<a class="nav__item"[^>]*data-go="(\w+)"[^>]*>)\s*<span class="nav__icon" aria-hidden="true"></span>',
               navrep, s)
    return s

# ---------------- 03 小屋：明信片 + 徽章 ----------------
p = os.path.join(base, "03-cabin.html")
s = fix_common(rd(p))

arts = ["01-chukotka", "03-yalu", "02-tiaozini"]
i = {"n": 0}

def artrep(m):
    if m.group(1) == "locked":
        return m.group(0)
    idx = i["n"]
    i["n"] += 1
    if idx < len(arts):
        return '<div class="postcard__art"><img src="../postcards/%s.jpg" alt=""></div>' % arts[idx]
    return m.group(0)

s = re.sub(r'<div class="postcard__art ph">([^<]*)</div>', artrep, s)

# 未解锁明信片：换成锁图标
s = s.replace('<div class="postcard__art ph">剪影</div>',
              '<div class="postcard__art"><img class="postcard__lock" src="../svg/icons/lock.svg" alt=""></div>')
# 徽章底盘换图标
s = s.replace('<div class="badge__disc">图标</div>',
              '<div class="badge__disc"><img src="../svg/icons/medal.svg" alt=""></div>')
s = s.replace('<div class="badge__disc">万鸟</div>',
              '<div class="badge__disc"><img src="../svg/icons/birding.svg" alt=""></div>')
s = s.replace('<div class="badge__disc">剪影</div>',
              '<div class="badge__disc"><img src="../svg/icons/lock.svg" alt=""></div>')
wr(p, s)
print("03-cabin postcards:", s.count("postcards/0"))

# ---------------- 04 答题 / 05 图鉴：只做通用替换 ----------------
for name in ("04-quiz.html", "05-atlas.html"):
    p = os.path.join(base, name)
    s = fix_common(rd(p))
    wr(p, s)
    print(name, "nav icons:", s.count('class="nav__icon" src='))

# ---------------- CSS：明信片图 / 锁 / 徽章图 ----------------
cp = os.path.join(base, "_shell.css")
c = rd(cp)
add = []
if ".postcard__art img" not in c:
    add.append(".postcard__art img { width: 100%; height: 100%; object-fit: cover; display: block; border-radius: inherit; }")
if ".postcard__lock" not in c:
    add.append(".postcard__art .postcard__lock { width: 34px; height: 34px; margin: auto; object-fit: contain; opacity: .55; }")
if ".badge__disc img" not in c:
    add.append(".badge__disc img { width: 26px; height: 26px; display: block; margin: auto; }")
if add:
    c = c + "\n\n/* ---------- P2 接入真实素材 ---------- */\n" + "\n".join(add) + "\n"
    wr(cp, c)
print("css added:", len(add))
