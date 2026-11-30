import io, os, datetime

kit = r"D:\小勺一路向南\ui-kit"

def rd(p):
    with io.open(p, encoding="utf-8") as f:
        return f.read()

def wr(p, s):
    with io.open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(s)

# ============ AGENTS.md 追加 v0.5 ============
agents = os.path.join(kit, "AGENTS.md")
s = rd(agents) if os.path.exists(agents) else ""

block = """

---

## 附录 A · v0.5 风格定案（2026-11-30，覆盖此前所有画法）

> 本节优先级高于上文任何与「柔和渐变」「细描边」相关的描述。
> 冲突时以本节为准；只改风格不动 §2 的规则编号。

### A1 风格锚点
唯一参考：`UI提案/01–06`（Z.AI 生成，仅取风格与构图，物种错误不可照抄）。
特征：奶油底、饱和平涂、粗黑描边只用在 UI 与角色上、背景无描边、
云是纯白团、暖沙色占大面积、青绿海水一条、太阳带两层光晕。

### A2 资产分工（**这是 v0.5 的核心决定**）
| 层 | 形式 | 为什么 | 怎么改 |
|---|---|---|---|
| 场景背景 | AI 整张 JPG，`ui-kit/scenes/0N-*.jpg`（780×1387） | 手绘矢量做不出插画密度，背景只求好看、不动 | 换同名文件即可，尺寸比例 9:16 |
| 角色 | SVG 母版 + 派生，`ui-kit/svg/quill-*.svg` | 要动、要换部件、要做动作 | 改母版再派生，部件 `g-*` 可整块替换 |
| 界面 chrome | CSS 组件，`screens/_shell.css` + `tokens.css` | 全局统一、改一处全站生效 | 只改 token |
| 图标 | 24×24 SVG，`svg/icons/*.svg` + `_dev/make_icons.py` | 需要线条统一 | 改注册表重跑脚本 |
| 明信片 / 图鉴 | JPG / 剪影 SVG | 静态展示 | 换文件 |

一句话：**背景图化，角色矢量化，界面 token 化。**

### A3 三层替换入口（写代码时只碰这三处）
1. 背景 → `<img class="scene__art" src="../scenes/01-chukotka.jpg">`
2. 角色 → `<div class="scene__actor"><img src="../svg/quill-master.svg"></div>`
3. 界面 → 改 `tokens.css`，然后必须跑 `python _dev/sync_tokens.py`

### A4 角色母版 v6 的比例锁（改了就重算，别凭感觉）
体宽 108（x 46–154）／帽高占身高三成／喙长 57 = 0.53／
勺端宽 34 : 柄 17 = 2.0／描边 2.6（不是 v3 的 5）。
母版部件顺序 = 层级顺序：影 → 腿 → 身 → 帽 → 腮 → 眼 → 喙。
**不要**再把喙画成横向伸出（v3–v4 的错，读起来像管子）；
喙是竖垂在脸中央的「勺」，这是提案里那颗大鼻子的正确解法。

### A5 场景图规范
- 尺寸 780×1387（≈9:16），JPEG q88，单张 ≤250 KB
- 构图留白：画面中央 40% 高度不要放关键物，角色要站在这里
- 三站情绪：楚科奇=夏绿冷调；条子泥=大晴天开阔；鸭绿江口=黄昏暖调
- 生成提示词模板见 `ASSETS.md`，换站只改色板与道具词

### A6 已废弃的画法（不要再回去）
- 体积渐变塑造角色（v2，被否）
- 5px 粗描边 + 贴纸投影用在角色上（v3–v5，太硬）
- 背景用分层 SVG 手绘（v3–v5，密度不够）——SVG 场景文件保留作备选，不再作为主路径

### A7 下一步（P3，交给 A 联调时按此顺序）
1. 角色四态接动画：idle 呼吸 → 点击 eat → 出行 fly → 事件 trapped
2. `scene__art` 换成 `<picture>` 支持三站切换 + 预加载
3. 食物气泡位置由数据注入（现在硬编码在 CSS `.bub-a/b/c`）
4. 图鉴剪影换真实鸟种 SVG（`svg/birds/` 下按 `silhouette.svg` 复制改 path）
"""

if "附录 A · v0.5 风格定案" not in s:
    wr(agents, s + block)
    print("AGENTS.md +附录A")
else:
    print("AGENTS.md 已存在附录A，跳过")

# ============ ASSETS.md 追加 ============
assets = os.path.join(kit, "ASSETS.md")
a = rd(assets) if os.path.exists(assets) else ""

ablock = """

---

## v0.5 新增素材（2026-11-30）

### scenes/ 三站场景背景（AI 整张）
| 文件 | 站点 | 尺寸 | 大小 |
|---|---|---|---|
| `scenes/01-chukotka.jpg` | 楚科奇苔原 | 780×1387 | 169 KB |
| `scenes/02-tiaozini.jpg` | 条子泥沙洲 | 780×1387 | 161 KB |
| `scenes/03-yalu.jpg` | 鸭绿江口 | 780×1387 | 218 KB |

- 生成：seedream 5.5，提示词见下；原图 `scenes/bg-0N-*-raw.png` 保留可重切
- 版权：AI 生成，团队自有，无第三方素材
- 替换：同名覆盖即可，保持 9:16 与「中央留白」

**提示词模板（改站只改括号里的词）**
> 竖屏 9:16 扁平卡通插画，儿童科普绘本风格，画面里没有任何文字。〔站点气候与时段〕，
> 天空〔色板〕，〔太阳位置与形态〕，〔云〕；中景〔地形〕；
> 前景大面积〔地面材质与颜色〕，点缀〔植被与动物道具〕；
> 画面底部一条〔水带〕。全部饱和平涂，没有黑色描边，边缘圆润手绘感，
> 构图留出中间空白给角色站立。

### svg/birds/silhouette.svg
未解锁鸟种的通用剪影（120×120）。图鉴里所有空槽都用它，
满足「未解锁不画问号、给剪影」。换具体鸟种：复制此文件改 path。

### 角色母版
`svg/quill-master.svg` v6 —— 梨形蛋身 + 锈红大帽 + 竖垂勺喙。
派生：`quill-fly.svg` / `quill-eat.svg` / `quill-trapped.svg`（同部件 id）。
"""
if "v0.5 新增素材" not in a:
    wr(assets, a + ablock)
    print("ASSETS.md +v0.5")
else:
    print("ASSETS.md 已存在，跳过")
