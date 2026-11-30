import io, os, re

base = r"D:\小勺一路向南\ui-kit\screens"

def rd(p):
    with io.open(p, encoding="utf-8") as f:
        return f.read()

def wr(p, s):
    with io.open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(s)

# ---------------- 05 图鉴：剪影占位 ----------------
p = os.path.join(base, "05-atlas.html")
s = rd(p)
# 所有带 ph 的鸟卡换成剪影
s = re.sub(r'<div class="atlas__art ph">([^<]*)</div>',
           lambda m: '<div class="atlas__art"><img src="../svg/birds/silhouette.svg" alt=""></div>', s)
s = re.sub(r'<div class="bird__art ph">([^<]*)</div>',
           lambda m: '<div class="bird__art"><img src="../svg/birds/silhouette.svg" alt=""></div>', s)
wr(p, s)
print("05-atlas silhouettes:", s.count("birds/silhouette.svg"))

# ---------------- 04 答题：导师立绘位放小勺 ----------------
p = os.path.join(base, "04-quiz.html")
s = rd(p)
s = re.sub(r'<div class="mentor ph">([^<]*)</div>',
           lambda m: '<div class="mentor"><img src="../svg/quill-master.svg" alt="老膛"></div>', s)
s = re.sub(r'<div class="quiz__art ph">([^<]*)</div>',
           lambda m: '<div class="quiz__art"><img src="../svg/quill-master.svg" alt="老膛"></div>', s)
wr(p, s)
print("04-quiz mentor:", s.count("quill-master.svg"))

# ---------------- CSS ----------------
cp = os.path.join(base, "_shell.css")
c = rd(cp)
add = []
for sel in (".atlas__art img", ".bird__art img", ".mentor img", ".quiz__art img"):
    if sel not in c:
        add.append("%s { width: 100%%; height: 100%%; object-fit: contain; display: block; }" % sel)
if add:
    c = c + "\n" + "\n".join(add) + "\n"
    wr(cp, c)
print("css added:", len(add))
