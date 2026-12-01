# -*- coding: utf-8 -*-
"""patch_p3_motion.py · P3 前端联调需要的样式层
   1) 气泡位置改为 --bx / --by 变量驱动（数据注入用），保留 .bub-a/b/c 兜底
   2) 角色四态动画：idle 呼吸 / eat 啄食 / fly 振翅漂浮 / trapped 挣扎
   3) 收菜反馈：飘字 +N、HUD 数字弹跳、气泡消失/新生/轻晃
   4) 换站交叉淡入：.scene__art--next
   全部曲线与时长集中在 :root 的 --mo-* 里，改手感只改这一组。
"""
import io

p = r"D:\小勺一路向南\ui-kit\screens\_shell.css"
s = io.open(p, encoding="utf-8").read()

# ---------- 1. 气泡：变量驱动 ----------
old_pos = """.bubble.bub-a { left: 24px;  top: 76px; }
.bubble.bub-b { right: 26px; top: 132px; }
.bubble.bub-c { right: 58px; bottom: 132px; }"""
new_pos = """/* 落点由 _app.js 注入 --bx/--by（相对 .scene 的百分比）；
   下面三条是没跑脚本时的兜底，换位置改这里或改 FEED 都行 */
.bubble.bub-a { --bx: 20%; --by: 29%; }
.bubble.bub-b { --bx: 75%; --by: 37%; }
.bubble.bub-c { --bx: 70%; --by: 71%; }"""
assert old_pos in s, "bubble pos not found"
s = s.replace(old_pos, new_pos)

s = s.replace(""".bubble {
  position: absolute;
  z-index: 3;
  width: 68px;
  height: 68px;""", """.bubble {
  position: absolute;
  z-index: 3;
  left: var(--bx, 20%);
  top: var(--by, 29%);
  transform: translate(-50%, -50%);
  width: 68px;
  height: 68px;
  cursor: pointer;""")

# ---------- 2. 动画变量 ----------
if "--mo-idle" not in s:
    s = s.replace(":root {", """:root {
  /* 动效时长/曲线：改手感只动这六个数 */
  --mo-idle: 3.4s;
  --mo-eat: 0.62s;
  --mo-fly: 0.9s;
  --mo-pop: 0.38s;
  --mo-fade: 0.56s;
  --mo-ease: cubic-bezier(0.34, 1.2, 0.64, 1);
""", 1)

MOTION = """

/* ============================================================
   15. 角色四态 + 收菜反馈（P3）
   ------------------------------------------------------------
   四态由 .scene__actor[data-quill] 驱动，只换动画，不换布局：
     idle    常驻呼吸（默认态）
     eat     点一下收菜：低头啄 + 回正
     fly     换站途中：振翅漂浮
     trapped 事件态：快速挣扎抖动
   动画一律带 translateX(-50%)，因为 .scene__actor 靠它居中。
   ============================================================ */

.scene__actor { transform-origin: 50% 92%; }
.scene__actor[data-quill="idle"] img {
  animation: quillIdle var(--mo-idle) ease-in-out infinite;
  transform-origin: 50% 92%;
}
.scene__actor[data-quill="eat"] {
  animation: quillEat var(--mo-eat) var(--mo-ease) 1;
}
.scene__actor[data-quill="fly"] {
  animation: quillFly var(--mo-fly) ease-in-out infinite;
}
.scene__actor[data-quill="trapped"] {
  animation: quillTrapped 0.28s linear infinite;
}

@keyframes quillIdle {
  0%, 100% { transform: translateX(-50%) translateY(0) scale(1); }
  50%      { transform: translateX(-50%) translateY(-3px) scale(1.012); }
}
@keyframes quillEat {
  0%   { transform: translateX(-50%) translateY(0) rotate(0deg); }
  38%  { transform: translateX(-50%) translateY(8px) rotate(-3.5deg); }
  72%  { transform: translateX(-50%) translateY(2px) rotate(1deg); }
  100% { transform: translateX(-50%) translateY(0) rotate(0deg); }
}
@keyframes quillFly {
  0%, 100% { transform: translateX(-50%) translateY(-6px) rotate(-1.2deg); }
  50%      { transform: translateX(-50%) translateY(2px) rotate(1.2deg); }
}
@keyframes quillTrapped {
  0%, 100% { transform: translateX(-50%) rotate(-2deg); }
  50%      { transform: translateX(-50%) rotate(2deg); }
}

/* 气泡：轻晃 / 新生 / 被吃掉 */
.bubble.is-wiggle {
  animation: bubbleWiggle 1.2s ease-in-out;
}
.bubble.is-new {
  animation: bubbleIn var(--mo-pop) var(--mo-ease);
}
.bubble.is-gone {
  animation: bubblePop var(--mo-pop) ease-in forwards;
  pointer-events: none;
}
@keyframes bubbleWiggle {
  0%, 100% { transform: translate(-50%, -50%) rotate(0deg); }
  30%      { transform: translate(-50%, -54%) rotate(-4deg); }
  70%      { transform: translate(-50%, -48%) rotate(3deg); }
}
@keyframes bubbleIn {
  0%   { transform: translate(-50%, -50%) scale(0.4); opacity: 0; }
  100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
}
@keyframes bubblePop {
  0%   { transform: translate(-50%, -50%) scale(1); opacity: 1; }
  100% { transform: translate(-50%, -62%) scale(0.55); opacity: 0; }
}

/* 收菜飘字 */
.float-num {
  position: absolute;
  z-index: 4;
  transform: translate(-50%, -50%);
  color: var(--accent-lo);
  font-size: 26px;
  font-weight: 900;
  letter-spacing: 0.02em;
  text-shadow: 0 2px 0 #FFFDF6, 0 0 12px rgba(255, 253, 246, 0.9);
  pointer-events: none;
  animation: floatUp 0.9s ease-out forwards;
}
@keyframes floatUp {
  0%   { transform: translate(-50%, -50%) scale(0.7); opacity: 0; }
  25%  { transform: translate(-50%, -70%) scale(1.05); opacity: 1; }
  100% { transform: translate(-50%, -130%) scale(1); opacity: 0; }
}

/* HUD 数字弹一下 */
.hud__count.is-bump {
  animation: hudBump 0.42s var(--mo-ease);
  display: inline-block;
}
@keyframes hudBump {
  0%   { transform: scale(1); }
  40%  { transform: scale(1.14); color: var(--accent); }
  100% { transform: scale(1); }
}

/* 换站：旧图淡出，新图淡入 */
.scene__art {
  transition: opacity var(--mo-fade) ease;
}
.scene__art.is-out { opacity: 0; }
.scene__art--next {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity var(--mo-fade) ease;
}
.scene__art--next.is-in { opacity: 1; }
"""

if "15. 角色四态" not in s:
    s = s.rstrip() + MOTION

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("motion css appended,", len(s), "bytes")
