# -*- coding: utf-8 -*-
"""write_docs_p2finish.py · P2 收尾落文档：AGENTS A7 进度 / ASSETS 增补 / poses 核对台文案"""
import io

ROOT = r"D:\小勺一路向南\ui-kit"

# 1) AGENTS.md A7
p = ROOT + r"\AGENTS.md"
s = io.open(p, encoding="utf-8").read()
old = """### A7 下一步（P3，交给 A 联调时按此顺序）
1. 角色四态接动画：idle 呼吸 → 点击 eat → 出行 fly → 事件 trapped
2. `scene__art` 换成 `<picture>` 支持三站切换 + 预加载
3. 食物气泡位置由数据注入（现在硬编码在 CSS `.bub-a/b/c`）
4. 图鉴剪影换真实鸟种 SVG（`svg/birds/` 下按 `silhouette.svg` 复制改 path）"""
new = """### A7 进度与下一步
已完成（P2 收尾）：
- fly / eat 重画为侧视 v4：fly 横身扬翅收腿加气流弧；eat 低头喙插沙、`g-ground`（沙面/贝壳/溅沙）整组可删。截图验证过，勿回退正面版。
- 图鉴分鸟种剪影：`svg/birds/{great_knot,bar_tailed,red_knot,oystercatcher}.svg`，由 `_dev/make_birds.py` 参数化生成（改喙形/腿长改 REGISTRY 重跑）；未知鸟种仍用 `silhouette.svg`。
- 导师老塍独立立绘 `svg/tutor-chen.svg`（斑尾塍鹬：超长上翘喙 / 圆眼镜 g-glasses 可整组删 / 锈红横斑腹羽 g-belly / 头顶纵纹），已接 04-quiz，不再用母版占位。
- 小课堂底部 `.quiz-tip` 冷知识卡（文案键 `quiz.tip`），填白兼科普位。

剩余（P3，交给 A 联调时按此顺序）：
1. 角色四态接动画：idle 呼吸 → 点击 eat → 出行 fly → 事件 trapped
2. `scene__art` 换成 `<picture>` 支持三站切换 + 预加载
3. 食物气泡位置由数据注入（现在硬编码在 CSS `.bub-a/b/c`）"""
assert old in s, "A7 block not found"
s = s.replace(old, new)
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("AGENTS.md A7 updated")

# 2) ASSETS.md 增补
p = ROOT + r"\ASSETS.md"
s = io.open(p, encoding="utf-8").read()
add = """
## v0.5 收尾增补（P2 完成态）
| 资产 | 路径 | 来源 / 改法 |
| --- | --- | --- |
| 飞行 / 进食侧视 v4 | `svg/quill-fly.svg` `svg/quill-eat.svg` | 手绘矢量，母版同族色与描边 2.6；eat 的 `g-ground` 整组可删 |
| 导师老塍立绘 | `svg/tutor-chen.svg` | 手绘矢量；部件 g-shadow/g-leg/g-body/g-belly/g-cap/g-cheek/g-eye/g-glasses/g-bill；眼镜可整组删 |
| 分鸟种剪影 ×4 | `svg/birds/great_knot.svg` 等 | `_dev/make_birds.py` 参数化生成，改 REGISTRY 重跑；通用占位仍为 `silhouette.svg` |
| 冷知识卡样式 | `screens/_shell.css` `.quiz-tip` | 文案键 `quiz.tip`，图标复用 `icons/quiz.svg` |
| 收尾补丁脚本 | `_dev/patch_quiz.py` `_dev/make_birds.py` | 批量改 HTML/CSS 一律走 Python，勿在 PowerShell 拼引号替换 |
版权：以上全部自绘矢量，无外部素材；AI 背景三张见上表 v0.5 节。
"""
if "v0.5 收尾增补" not in s:
    s = s.rstrip() + "\n" + add
    io.open(p, "w", encoding="utf-8", newline="\n").write(s)
    print("ASSETS.md appended")

# 3) poses.html 过期比例文案
p = ROOT + r"\_dev\poses.html"
s = io.open(p, encoding="utf-8").read()
old = "四张同源，比例锁一致：喙长 51 / 体宽 90 / 头宽 62。改造型只改母版，再重新派生。"
new = "四张同源（母版 v6 比例锁：体宽 108 / 帽占三成 / 喙长 57 / 描边 2.6）。fly、eat 为侧视派生；trapped 在母版上加 g-net。改造型只改母版，再重新派生。"
if old in s:
    s = s.replace(old, new)
    io.open(p, "w", encoding="utf-8", newline="\n").write(s)
    print("poses.html note updated")
else:
    print("poses note already current")
