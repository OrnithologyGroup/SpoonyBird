# -*- coding: utf-8 -*-
"""patch_p3_wire.py · 把 02/03/04/05 四屏接上 _app.js
   · 02 地图「出发」→ 记住下一站再跳 01（换站才真的生效）
   · 其余三屏也引入脚本（顶栏返回等后续统一走 App.go，先保证状态一致）
   · 气泡第三处从鸟身上挪到左下沙滩
"""
import io, re

SCREENS = r"D:\小勺一路向南\ui-kit\screens"

# ---------- 02-map：出发按钮记住下一站 ----------
p = SCREENS + r"\02-map.html"
s = io.open(p, encoding="utf-8").read()

s = s.replace(
    '<a class="btn btn--accent" href="01-home.html" style="margin-left:auto" data-copy="map.depart">出发</a>',
    '<a class="btn btn--accent" href="01-home.html" style="margin-left:auto"'
    ' data-copy="map.depart" data-depart="3">出发</a>')

if '<script src="_app.js"></script>' not in s:
    s = s.replace("</body>", '<script src="_app.js"></script>\n</body>')

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("02 wired")

# ---------- 03 / 04 / 05 统一引脚本 ----------
for f in ["03-cabin.html", "04-quiz.html", "05-atlas.html"]:
    p = SCREENS + "\\" + f
    s = io.open(p, encoding="utf-8").read()
    if '<script src="_app.js"></script>' not in s:
        s = s.replace("</body>", '<script src="_app.js"></script>\n</body>')
        io.open(p, "w", encoding="utf-8", newline="\n").write(s)
        print(f, "wired")

# ---------- 气泡落点 ----------
p = SCREENS + r"\_app.js"
s = io.open(p, encoding="utf-8").read()
s = s.replace("{ food: 'worm',   icon: '../svg/icons/worm.svg',   label: '沙蚕', x: 70, y: 71 }",
              "{ food: 'worm',   icon: '../svg/icons/worm.svg',   label: '沙蚕', x: 21, y: 72 }")
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("feed repositioned")

# ---------- 出发按钮行为 ----------
p = SCREENS + r"\_app.js"
s = io.open(p, encoding="utf-8").read()
s = s.replace("""    /* 键盘：1/2/3 换站，空格收菜（方便录屏与联调） */""",
              """    /* 「出发」按钮：把目标站先写进存档，回到主页直接落在新站 */
    $$('[data-depart]').forEach(function (a) {
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        go(a.getAttribute('href'), a.getAttribute('data-depart'));
      });
    });

    /* 键盘：1/2/3 换站，空格收菜（方便录屏与联调） */""")
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("depart wired")
