# -*- coding: utf-8 -*-
"""patch_v1_fixes.py · v1.0 收尾：当前站图标、锁定明信片、气泡尺寸、导师换版、底部补白"""
import io, os, re

ROOT = r"D:\小勺一路向南\ui-kit"

# ---------- 1. 导师换 v2 ----------
import shutil
shutil.copyfile(os.path.join(ROOT, "_dev", "tmp", "tutor-chen-v2.svg"),
                os.path.join(ROOT, "svg", "tutor-chen.svg"))

# ---------- 2. CSS 修补 ----------
p = os.path.join(ROOT, "screens", "_shell.css")
s = io.open(p, encoding="utf-8").read()

# 当前站：不要反白（会糊成 H），改为奶油小碟
old = """.station[data-state="current"] .station__dot img {
  filter: brightness(0) saturate(100%) invert(100%);
}"""
new = """.station[data-state="current"] .station__dot img {
  /* 双色图标反白会糊成剪影，改为放在奶油小碟上 */
  background: rgba(255, 246, 236, 0.94);
  border-radius: var(--r-pill);
  padding: 3px;
  width: 28px;
  height: 28px;
}"""
assert old in s, "current dot rule missing"
s = s.replace(old, new)

# 锁定明信片的锁不要撑满整张卡
old = """.postcard[data-state="locked"] .postcard__art img { opacity: 0.32; }"""
new = """.postcard[data-state="locked"] .postcard__art img {
  width: 30px;
  height: 30px;
  opacity: 0.5;
}"""
assert old in s
s = s.replace(old, new)

# 气泡里的食物图标略放大
s = s.replace(".bubble img { width: 38px; height: 38px; display: block; }",
              ".bubble img { width: 42px; height: 42px; display: block; }")

# 导师立绘放大一点，撑住上半屏
s = s.replace("""  width: 132px;
  height: 132px;
  margin: 2px auto 4px;""",
              """  width: 148px;
  height: 148px;
  margin: 6px auto 8px;""")

# 已收集鸟：剪影加深（与未解锁拉开），并给卡底一枚"已收集"角标位
if ".bird[data-state=\"got\"]" not in s:
    s = s.rstrip() + """

/* 已收集的标本：剪影加深，与未解锁的淡灰拉开 */
.bird__art img { opacity: 0.92; }
.bird[data-state="locked"] .bird__art img { opacity: 0.34; }
"""

# 底部科普/寄语卡
if ".note-card" not in s:
    s = s.rstrip() + """

/* 底部说明卡：填白 + 科普位，左侧一道主题色竖线 */
.note-card {
  position: relative;
  margin-top: 12px;
  padding: 12px 14px 12px 16px;
  border: 1.2px solid var(--line-hair);
  border-radius: var(--r-md);
  background: var(--grad-paper-flat);
  box-shadow: var(--sh-1), var(--sh-inset-top);
  font-size: var(--fs-cap);
  font-weight: 600;
  line-height: 1.7;
  color: var(--text-sub);
}
.note-card::before {
  content: "";
  position: absolute;
  left: 0;
  top: 10px;
  bottom: 10px;
  width: 3px;
  border-radius: 0 2px 2px 0;
  background: var(--accent);
  opacity: 0.65;
}
.note-card h3 {
  margin-bottom: 3px;
  font-size: var(--fs-cap);
  font-weight: 800;
  letter-spacing: 0.06em;
  color: var(--text-main);
}
.note-card p { margin: 0; }
.note-card b { color: var(--text-body); font-weight: 800; }
"""
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("_shell.css patched")

# ---------- 3. 地图屏：底部加迁飞区科普卡 ----------
p = os.path.join(ROOT, "screens", "02-map.html")
s = io.open(p, encoding="utf-8").read()
anchor = """    <div class="footline">
      <span>全程约 <b>8,000</b> 公里</span>
      <span>途经 <b>6</b> 处停歇地</span>
    </div>
"""
add = anchor + """
    <div class="note-card">
      <h3 data-copy="map.flyway.title">东亚—澳大利西亚迁飞区</h3>
      <p data-copy="map.flyway.text">勺嘴鹬每年沿这条路线往返一次，单程约 <b>8,000 公里</b>。中途每一片滩涂都是它必须停下的补给站——少一处，就少一次活下去的机会。</p>
    </div>
"""
assert anchor in s
s = s.replace(anchor, add)
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("02-map patched")

# ---------- 4. 小屋屏：底部加寄语卡 ----------
p = os.path.join(ROOT, "screens", "03-cabin.html")
s = io.open(p, encoding="utf-8").read()
anchor = """    <div class="footline">
      <span data-copy="cabin.stat1">明信片 <b>3</b>/6</span>
      <span data-copy="cabin.stat2">徽章 <b>2</b>/6</span>
      <span data-copy="cabin.stat3">图鉴 <b>4</b>/24</span>
    </div>
"""
add = anchor + """
    <div class="note-card">
      <h3 data-copy="cabin.note.title">小屋手记</h3>
      <p data-copy="cabin.note.text">墙上每多一张明信片，就说明小勺又平安飞过了一段海岸。湿地不是风景，是它唯一的家。</p>
    </div>
"""
assert anchor in s
s = s.replace(anchor, add)
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("03-cabin patched")

# ---------- 5. 答题屏：冷知识卡后加一行今日进度 ----------
p = os.path.join(ROOT, "screens", "04-quiz.html")
s = io.open(p, encoding="utf-8").read()
anchor = """    </div>

  </div>

  <div class="dock">"""
add = """    </div>

    <div class="stat-row" style="margin-top:12px">
      <span>今日已答 <b>1</b>/3</span>
      <span>连对 <b>2</b></span>
      <span style="margin-left:auto">累计 +<b>12</b> 食物</span>
    </div>

  </div>

  <div class="dock">"""
assert anchor in s
s = s.replace(anchor, add, 1)
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("04-quiz patched")
