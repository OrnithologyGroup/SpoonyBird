# 小勺一路向南 · UI 协作骨架（AI 入口文件）

> 本文件是给 AI 读的施工契约，不是给人读的设计说明。
> 人只做 §9 列出的 5 次打勾（合计 ≤ 1.5 小时），其余全部由 AI 产出。
>
> 版本 v0.1 · 2026-11-30 · 维护：B（前端/视觉）
> 上游依据：`../小勺一路向南_游戏设计说明文档与分工方案.docx`（第七、八、十章）

---

## 0. 读法（每次开工前按序读完，≤ 2 分钟）

1. **§2 硬规则** —— 违反即作废，不讨论、不解释
2. **§3 Token** —— 所有数值只从 `tokens.css` 取
3. **§4 母版规则** —— 小勺全项目只有一张母版
4. **§6 任务卡** —— 找到本次任务号，只做该卡范围内的事
5. **§8 自检** —— 交付前逐条跑完

冲突处理：任务卡与硬规则冲突时，**以硬规则为准**，停止并只输出一行 `BLOCKED: <原因>`。

交付格式固定三行，不写别的：

```
FILES: <产出文件绝对路径，逗号分隔>
DOD:   <§8 自检条目编号，逗号分隔，全部 PASS 才写>
OPEN:  <需要人决定的唯一问题；没有就写 none>
```

---

## 1. 上下文（30 秒）

- **产品**：《小勺，一路向南》——鸻鹬迁徙主题放置科普游戏。竖屏网页、纯前端、打开即玩、无后端。
- **本仓边界**：只做 UI 与视觉实现（五屏 + 小勺立绘 + 动效 + 适配）。核心循环、事件抽取、存档、数值由 A / C / D 负责，**本仓不得实现业务逻辑**。
- **框架未定**：Vue3 或 React 由 A 决定。因此所有产出必须是**框架无关的原生 HTML + CSS + SVG**，由 A 包成组件。禁止引入任何第三方库（UI 库 / 动画库 / 图标库 / CDN 样式）。
- **数据未定**：文案、题目、鸟种、事件全部来自 JSON。UI 里不得内置文案：可见文字必须带 `data-copy="<key>"`，中文只是占位样本，引擎按键替换。改文案不用碰 HTML。
- **参照图**：`../UI提案/*.png` 只是构图参考。**禁止当素材、禁止描摹其文字与错误细节**（反例见 §7）。

五屏：主页（收菜）/ 地图（南迁之路）/ 小屋（收藏）/ 答题（老塍的小课堂）/ 图鉴（滩涂图鉴）。

---

## 2. 硬规则 R1–R15

| 编号 | 规则 | 判定方式 |
|---|---|---|
| R1 | 画布 390×844（±10），内容 max-width 480，只做竖屏 | §8-C3 |
| R2 | 颜色只能写 `var(--*)`；组件内出现 hex / rgb / hsl 即违规 | §8-C1 |
| R3 | 主色板 6 个封顶，不得新增色值；站点色只能用 `--st-1..6` | 人工看 §3 |
| R4 | 描边只用 `--stroke`(3px) / `--stroke-thin`(2px)；圆角只用 `--r-sm/md/lg/pill` | §8-C2 |
| R5 | 字号只用 5 档（`--fs-display/title/body/cap/num`） | §8-C2 |
| R6 | SVG 内禁止 `<text>`，所有文字走 DOM | §8-C4 |
| R7 | 界面背景禁止位图；位图只能作为"卡片内容"出现（明信片、照片） | §8-C5 |
| R8 | 位图白名单仅 `postcards/*.png`、`textures/*.webp`；AI 探索图不得进仓 | §8-C5 |
| R9 | 小勺只有一张母版 `svg/quill-master.svg`，所有姿态由母版派生 | §8-C6 |
| R10 | 动画只用 `transform` / `opacity`；时长取 `--t-*`；必须支持 `prefers-reduced-motion` | §8-C7 |
| R11 | 触控区 ≥ `--touch`(44px)；正文对比度 ≥ 4.5:1 | 人工 |
| R12 | 不得实现业务判断（食物够不够、抽不抽事件），只渲染状态 + 抛事件 | 人工 review |
| R13 | 每个页面单文件可在浏览器直接打开（无构建可跑） | §8-C8 |
| R14 | 首屏资源 ≤ 1MB；单 SVG ≤ 80KB；单屏 DOM 节点 ≤ 400 | §8-C9 |
| R15 | 所有产出必须能在 360px 宽下不横向溢出 | §8-C3 |
| R16 | 素材必须可单文件替换：换图只换文件，不改引用路径、不改容器尺寸 | 人工 review |

---

## 3. Token（唯一数值来源 = `tokens.css`）

改值只改 `tokens.css`，组件里不许出现第二份数值。

| 类别 | 变量 | 值 |
|---|---|---|
| 主色 | `--c-sand` `--c-sand-deep` `--c-sea` `--c-ink` `--c-paper` `--c-quill` | `#F2D7A8` `#E0B77F` `#5EC5C0` `#2B2B2B` `#FFF7E8` `#C4553B` |
| 站点色 | `--st-1` … `--st-6` | 楚科奇冷 → 莫塔马暖（见 css） |
| 场景辅助色 | `--sc-sky-top` `--sc-sky-bottom` `--sc-tundra` `--sc-tundra-deep` `--sc-hill` | 只允许 `scenes/*.svg` 使用，禁止进 UI |
| 字号 | `--fs-display/title/body/cap/num` | 28 / 20 / 15 / 13 / 22 px |
| 间距 | `--sp-1` … `--sp-6` | 4 / 8 / 12 / 16 / 24 / 32 px |
| 圆角 | `--r-sm/md/lg/pill` | 12 / 16 / 24 / 999 px |
| 描边 | `--stroke` `--stroke-thin` | 3px / 2px |
| 布局 | `--w-canvas` `--w-max` `--h-hud` `--h-nav` `--touch` | 390 / 480 / 56 / 88 / 44 px |
| 动效 | `--t-fast/base/travel` | 180 / 300 / 3400 ms |
| 层级 | `--z-scene/hud/nav/modal/toast` | 0 / 10 / 20 / 30 / 40 |

用法铁律：**组件只引用语义别名**（`--surface` `--text-main` `--line` `--accent` `--bg-scene-top`），不直接引用 `--c-*`。换皮只改别名映射，不动组件。

---

## 4. 小勺母版规则

文件：`svg/quill-master.svg`，`viewBox="0 0 200 200"`，描边 `--stroke`，颜色走 CSS 变量。

**部件 id 契约（缺一不可，顺序不得调换）**

`g-shadow` `g-leg` `g-body` `g-wing` `g-head` `g-cap` `g-bill` `g-eye` `g-cheek`

**比例锁（改动需人批准）**

- 喙长 : 体宽 = **0.60 ± 0.05**（勺嘴鹬的辨识度全靠这一条）
- 勺端宽 : 喙柄宽 = **3 : 1**
- 头径 : 体宽 = **0.68 ± 0.04**

**派生授权（只允许改这些）**

| 允许 | 不允许 |
|---|---|
| `g-leg` 位移、`g-wing` 展开、`g-bill` 旋转 0/±15° | 新增部件、改配色、改描边粗细 |
| 整体 rotate / translate / scale | 另存第二版母版 |
| `g-net` 异物层（仅 `quill-trapped.svg` 可用） | 用 AI 重新生成一只"差不多的"小勺 |

派生产物：`quill-fly.svg` `quill-eat.svg` `quill-trapped.svg`（均从母版复制后只改授权项）。

---

## 5. 组件契约（与 A 的接口，W1 内定稿）

**根级三 slot**：`home` / `traveling` / `event`。A 的状态机决定当前显示哪个，B 不判断。

**事件弹窗统一一个 `EventModal`**，props 固定：

```
{ type: 'nature'|'crisis'|'warm'|'egg', iconKey, title, body, card?: {conclusion, action}, onClose }
```

**动画与结算的责任划分（最容易扯皮，先定死）**

| 环节 | 谁做 |
|---|---|
| 播放飞行/转场动画 | B（组件内部） |
| 动画结束通知 | B 暴露 `onAnimationEnd` 回调 / 抛 `anim:end` |
| 结算奖励、推进状态机、写存档 | A（在回调里执行） |
| 动画时长与可跳过 | B 定，`--t-travel` 默认 3400ms，必须可点击跳过 |

**B 不做**：读 localStorage、算离线收益、抽事件、判断资源是否足够。全部接收 props + 抛事件。

---

## 6. 阶段任务卡（每张卡 = 一次 AI 会话，做完即停）

> 通用规则：一次会话只做一张卡；输出只报 FILES / DOD / OPEN；不写解释性长文。

### P0 · 视觉地基（W1）　状态：T1 ✅ T2 ✅ T3 ✅ T4 ✅
| 卡号 | AI 做什么 | 产出路径 | DoD |
|---|---|---|---|
| P0-T1 | 校准并补全 `tokens.css`，含语义别名层与 `prefers-reduced-motion` 兜底 | `tokens.css` | C1 C2 |
| P0-T2 | 五屏线框（纯灰盒、无美术，文字带 `data-copy` 键） | `screens/01-home.html` … `05-atlas.html` + `screens/_shell.css` | C3 C8 |
| P0-T3 | 母版 SVG 重绘，部件 id 齐全、比例锁达标 | `svg/quill-master.svg` | C6 |
| P0-T4 | 组件契约 props 表 | `CONTRACT.md` | 人工 review |

### P1 · 灰盒可跑（W2）
| 卡号 | AI 做什么 | 产出路径 | DoD |
|---|---|---|---|
| P1-T1 | 六个组件壳：HudBar / SceneSlot / BottomNav / CardGrid / QuestionCard / EventModal | `components/*.html` | C1 C2 C3 |
| P1-T2 | 全套 mock 数据（站点/日志/事件/题目/鸟种），字段严格按 A 的 schema，缺字段按 §5 提议而非自造 | `mock/*.json` | C10 |
| P1-T3 | 点击流联通：home → travel → event → quiz → home（hash 路由，无业务逻辑） | `screens/_flow.html` | C8 C12 |

### P2 · 视觉一版（W3–W4）　状态：**全部完成**　T1 ✅（3/3 站）　T2 ✅　T3 ✅　T4 ✅　T5 ✅
| 卡号 | AI 做什么 | 产出路径 | DoD |
|---|---|---|---|
| P2-T1 | 三站分层场景 SVG（`g-sky` `g-far` `g-near` 三层，可独立替换） | `svg/scenes/{chukotka,yalu,tiaozini}.svg` | C4 C6 |
| P2-T2 | 小勺四个动作，全部由母版派生 | `svg/quill-{fly,eat,trapped}.svg` | C6 |
| P2-T3 | 15 个图标（24×24，描边 2，无文字） | `svg/icons/*.svg`（注册表 `_dev/make_icons.py`） | C2 C4 |
| P2-T4 | 地图卷轴：6 站热区 + 三态（`.st-done` / `.st-now` / `.st-locked`） | `svg/map.svg` | C4 C6 |
| P2-T5 | 明信片 6 张：AI 出图 → 统一 4:5 裁切 + CSS 描边 → 登记台账 | `postcards/*.jpg` + `ASSETS.md` | C5 C11 |

**P2 核对台**（改完随手开一眼）：`_dev/look.html` 母版与场景 · `_dev/poses.html` 四动作 · `_dev/scenes.html` 三站并排 · `_dev/icons.html` 图标 · `_dev/map.html` 地图 · `_dev/postcards.html` 明信片

### P3 · 动效（W4）
| 卡号 | AI 做什么 | 产出路径 | DoD |
|---|---|---|---|
| P3-T1 | 飞行转场：地图头像沿路径 + 场景交叉淡入，3400ms，可跳过，暴露 `onAnimationEnd` | `motion/travel.css` + `motion/travel.html` | C7 C13 |
| P3-T2 | 收菜反馈：食物飞入 HUD + 数字滚动（只动画 transform/文本内容由 A 给） | `motion/harvest.css` | C7 |
| P3-T3 | 潮汐水面两态（涨/退）纯 CSS | `motion/tide.css` | C7 |
| P3-T4 | 弹窗入场 scale+fade 300ms + 知识卡"一键关闭" | `motion/modal.css` | C7 C12 |

### P4 · 适配（W5）
| 卡号 | AI 做什么 | 产出路径 | DoD |
|---|---|---|---|
| P4-T1 | 360 / 390 / 414 三档断点 + 底部安全区 + 横屏提示页 | `layout/responsive.css` | C3 C14 |
| P4-T2 | PC 居中卡片 + 背景延展（不拉伸、不出现双滚动条） | `layout/desktop.css` | C3 |
| P4-T3 | 体积治理：SVG 压缩、字体子集、首屏预算核算 | `layout/budget.md` | C9 |

### P5 · 展示包（W6）
| 卡号 | AI 做什么 | 产出路径 | DoD |
|---|---|---|---|
| P5-T1 | 预置"中进度"画面：小屋满墙明信片 + 图鉴满格（最出效果，单独打磨） | `screens/_demo-state.html` | C3 C8 |
| P5-T2 | 30 秒展示动线：地图卷轴 → 小屋 → 答题，逐帧可停 | `screens/_demo-flow.md` | 人工 |
| P5-T3 | 五屏投稿级截图（2× 导出，1080p 不糊） | `shots/*.png` | 人工 |

---

## 7. 反例清单（出现在产出里即返工）

| 编号 | 反例 | 正确做法 |
|---|---|---|
| N1 | 勺形喙画成圆黑块（提案 05） | 严格按 §4 比例锁，勺端宽:柄宽 = 3:1 |
| N2 | 食物图标用螃蟹（提案 05） | 小虾 / 小贝，对应真实食谱 |
| N3 | 图鉴四种鸟喙形雷同（提案 06） | 蛎鹬厚直红喙 / 塍鹬长直略上翘 / 滨鹬短直 / 勺嘴鹬勺形，形态必须可辨 |
| N4 | 图里出现汉字（提案 04 的"勺子形象"错字） | 文字一律 DOM，图内零文字 |
| N5 | 老塍画成普通褐鸟（提案 04） | 斑尾塍鹬：斑尾 + 长直喙，导师鸟形象不能错 |
| N6 | 未解锁项用问号占位（提案 03） | 剪影 + 名称"未解锁"，不破坏氛围 |
| N7 | 交付整屏 PNG | 只交付分层 SVG / HTML |
| N8 | 水印、一张图塞多姿态当素材 | 单主体单图，禁止拼版 |

---

## 8. 自检（交付前逐条跑，全部 PASS 才准交付）

**机器可判（AI 自己执行，建议 `rg`）**

| 编号 | 检查 | 通过条件 |
|---|---|---|
| C1 | `rg -n "#[0-9A-Fa-f]{3,8}\b\|rgba?\(\|hsl" --glob '!tokens.css'` | 0 命中 |
| C2 | 字号/圆角/描边是否只出现 token 值 | 0 处裸数值 |
| C3 | 360 / 390 / 414 三宽渲染 | 无横向滚动、无遮挡 |
| C4 | `rg -n "<text" ` | 0 命中 |
| C5 | `rg -n "\.png\|\.jpg\|\.webp" --glob '!postcards/**' --glob '!textures/**'` | 0 命中 |
| C6 | 母版比例：喙长/体宽 ∈ [0.55, 0.65]；勺端/柄宽 = 3±0.3 | 实测通过 |
| C7 | `rg -n "transition:.*\(width\|height\|top\|left\|margin\)" ` | 0 命中 |
| C8 | 双击 HTML 直接打开可跑 | 无报错 |
| C9 | 首屏资源总量 | ≤ 1MB；单 SVG ≤ 80KB |
| C10 | mock JSON 字段与 A 的 schema 一致 | 逐字段对齐 |
| C11 | 每张位图在 `ASSETS.md` 有来源与授权一行 | 无遗漏 |
| C12 | 组件内无 `if (food >= cost)` 类业务判断 | 0 处 |
| C13 | 动画可跳过、`onAnimationEnd` 有触发 | 手动验一遍 |
| C14 | 底部导航不被 Home 条遮挡 | 真机或模拟器 |

**人工可判（B 只做这 3 秒）**

- 三秒检验：缩到手机尺寸，还认得出勺形喙吗？认不出 → 退回。
- 缩略图检验：五屏并排，像同一款游戏吗？不像 → 退回。
- 去字检验：把文字全遮住，界面还立得住吗？立不住 → 依赖文字太多。

---

## 9. 人的 5 个介入点（合计 ≤ 1.5 小时）

| 编号 | 时机 | 人做什么 | 耗时 |
|---|---|---|---|
| H1 | P0 末 | 色板 / 线框打勾，只回"过"或"改 X" | 20 min |
| H2 | P2 中 | 3 版构图里选 1 版，不解释理由 | 15 min |
| H3 | P1 / P3 末 | 合并到主分支（A 主导） | 20 min ×2 |
| H4 | P4 末 | 真机玩 5 分钟，提 1 条反馈 | 15 min |
| H5 | P2 末 | 素材版权确认（字体 / 音效 / 明信片） | 15 min |

除此之外人不再介入。AI 不得因为"等人确认"而停下，除非触发 `BLOCKED`。

---

## 10. 会话启动模板（直接粘贴给 AI）

```
读 D:\小勺一路向南\ui-kit\AGENTS.md。
执行 <卡号>。只输出文件，不解释过程，按 §0 三行格式交付。
若与 §2 冲突，输出 BLOCKED 并停止。
```

一次性多卡（同一阶段内、无依赖时）才允许：`执行 P2-T1 P2-T2 P2-T3`。

---

## 11. 文件索引

```
ui-kit/
├─ AGENTS.md              本文件，AI 唯一入口
├─ tokens.css             数值唯一来源（颜色/字号/圆角/描边/时长）
├─ CONTRACT.md            ✅ 组件 props 表与事件表（与 A 的接口）
├─ ASSETS.md              ✅ 素材台账（明信片六张 + 矢量清单 + 风格锁）
├─ screens/
│  ├─ _shell.css          ✅ 五屏共用壳：改组件外形来这里
│  ├─ _template.html      ✅ 空壳范例（新屏从它复制）
│  ├─ 01-home.html        ✅ 主页·收菜
│  ├─ 02-map.html         ✅ 地图·南迁之路
│  ├─ 03-cabin.html       ✅ 小屋·收藏
│  ├─ 04-quiz.html        ✅ 答题·老塍的小课堂
│  └─ 05-atlas.html       ✅ 图鉴·滩涂图鉴
├─ svg/
│  ├─ quill-master.svg    ✅ 小勺母版 v2（比例已锁）
│  ├─ quill-fly.svg       ✅ 飞行
│  ├─ quill-eat.svg       ✅ 吃食（含滩涂与食物道具）
│  ├─ quill-trapped.svg   ✅ 被困（含捕鸟网）
│  ├─ map.svg             ✅ 地图卷轴：六站三态
│  ├─ scenes/             ✅ 三站分层场景 chukotka / yalu / tiaozini
│  └─ icons/              ✅ 15 个图标（24×24）
├─ postcards/
│  ├─ 01-chukotka.jpg … 06-mottama.jpg   ✅ 交付版 820×1024
│  └─ raw/                原图留档，不进代码
├─ _dev/                  核对台与生成脚本，都是给人和 AI 用的工具
│  ├─ theme.html          ✅ 调参台：拖滑块改 token，实时看效果，可导出 CSS
│  ├─ look.html           ✅ 母版 + 场景合成
│  ├─ poses.html          ✅ 四动作并排
│  ├─ scenes.html         ✅ 三站并排对照
│  ├─ icons.html          ✅ 图标总览（含 20px 与深底反白）
│  ├─ map.html            ✅ 地图卷轴 + 缩略图
│  ├─ postcards.html      ✅ 明信片六张
│  ├─ sync_tokens.py      ✅ tokens → SVG 兜底值（改色后必跑）
│  ├─ make_icons.py       ✅ 图标注册表，改图标改这里
│  └─ make_postcards.py   ✅ 明信片统一裁切压缩
├─ mock/                  P1-T2 待产
├─ components/            P1-T1 待产（A 包框架时用）
├─ motion/                P3 待产
└─ layout/                P4 待产
```

---

## 12. 改哪里（改动映射表）

**看到一条需求，先查这张表，不要在别的文件里改。**

| 你想改什么 | 只改这里 | 不用碰 |
|---|---|---|
| 全局配色 / 字号 / 圆角 / 描边 / 动效时长 | `tokens.css`，改完**必须**跑 `python ui-kit/_dev/sync_tokens.py` | 所有页面与组件 |
| 先试色、找手感 | 打开 `_dev/theme.html` 拖滑块，满意后复制 CSS 回 `tokens.css` | 代码 |
| 核对母版与场景 | 打开 `_dev/look.html`（母版 300px + 实际 150px + 场景合成） | 代码 |
| 核对四个动作 | 打开 `_dev/poses.html`（四张并排 + 比例锁标注） | 代码 |
| 某一屏的元素顺序、增减区块 | `screens/0X-*.html` | `tokens.css` |
| 按钮 / 卡片 / 选项 / 导航条的外形 | `screens/_shell.css` 里对应的类 | 页面结构 |
| 小勺的造型 | `svg/quill-master.svg`（比例锁 §4 不动） | 场景、界面 |
| 小勺某个动作 | `svg/quill-{fly,eat,trapped}.svg` | 母版 |
| 某一站背景 | `svg/scenes/*.svg` 里对应的一层（`g-sky` / `g-far` / `g-near`） | 其他层、页面 |
| 站点顺序或解锁状态 | `02-map.html` 的 `.station` 顺序与 `data-state` | 地图底图 |
| 明信片画面 | 替换 `postcards/*.jpg`（4:5，同名） | 小屋布局 |
| 图标 | 改 `_dev/make_icons.py` 后重跑，或直接换 `svg/icons/*.svg`（24×24，描边 2） | 界面 |
| 地图三态 | 引擎切换节点的 `class`（`st-done` / `st-now` / `st-locked`） | `map.svg` 的几何 |
| 界面文案 / 题库 | 改 JSON，或按 `data-copy` 键批量替换 | HTML 结构 |
| 灰盒 ↔ 上色 | 删掉 `body` 的 `class="wire"` | 其他任何东西 |

**可替换性三原则（R16 的落地）**
1. 换素材只换文件，**引用路径与容器尺寸不变**——所以每个槽位都写死了宽高比例（明信片 4:5、图鉴 1:1、图标 24×24、导师 148×148）。
2. 一个视觉元素一个文件，绝不把两张图合成一张。
3. 颜色、圆角、描边只在 token 里改，组件里写死数值即违规。

**R17 · SVG 兜底值同步（v0.3 新增，必须遵守）**
SVG 以 `<img src>` 引入时是独立文档，**不继承页面 CSS 变量**，只认 `var(--x, 兜底值)` 里的兜底值。
因此：改完 `tokens.css` 必须执行 `python ui-kit/_dev/sync_tokens.py`，把新值刷进所有 SVG 的兜底值；
`--check` 参数只报告差异不写入，可进 CI。脚本只改兜底值，绝不动路径、结构、id。
自检 C15：`python ui-kit/_dev/sync_tokens.py --check` 输出「一致」才算 PASS。

**R18 · 画面密度下限（v0.3 新增，针对「太平太丑」的返工）**
场景与角色不允许出现「上了色的线框」。每个场景至少满足：
天空有渐变与多瓣云（禁止圆角矩形当云）；远景 ≥ 3 重山脊且雪线裁进山体（禁止浮空白块）；
水陆之间有过渡岸线；地面有渐变 + 颗粒材质 + ≥ 6 组道具；底部有前景框景与暗角。
角色必须有体积渐变、腹部高光、羽片分隔、眼高光；翅贴身走体侧，禁止做成肚皮上的独立色块。

---

## 13. 变更记录

- v0.1 / 2026-11-30 / 首版：锁定 6 项视觉决定、15 条硬规则、母版比例锁、A/B 接口、P0–P5 任务卡、14 条机器自检。依据设计文档第七/八/十章与 6 张 UI 提案图的反例复盘。
- v0.2 / 2026-11-30 / P0 完成：五屏灰盒 + 共用壳 `_shell.css`、母版定稿、`CONTRACT.md` 组件契约、`_dev/theme.html` 调参台；文案约定由 `{{copy.key}}` 改为 `data-copy` 键（可直接看样本又便于机器替换）；新增 R16 与 §12 改动映射表（可替换性三原则）。
- v0.3 / 2026-11-30 / 视觉重做（人评「太单调太丑，不如原始提案」后返工）：母版与四动作全部升级到 v2（体积渐变 / 腹部高光 / 羽片分隔 / 眼高光 / 尾羽 / 三趾 / 真实勺形喙）；楚科奇场景 v2（多瓣积云 / 三重山脊 + 裁进山体的雪线 / 湿泥岸 / 地面颗粒 / 巢址等 8 组道具 / 前景框景 / 底部暗角）；tokens 新增角色与道具色 32 项；新增 `_dev/sync_tokens.py` 与 R17（SVG 兜底值同步）、R18（画面密度下限）、`_dev/look.html` 核对台。参考基准：旅行青蛙一类放置游戏的层次与道具密度。
- v0.4 / 2026-11-30 / **P2 全部完成**：鸭绿江口（河口青 / 芦苇芦穗 / 树枝状潮沟 / 潮池）与条子泥（暖沙金 / 海上风机 / 辐射沙脊 / 退潮波痕 / 碱蓬红滩）两站场景；15 个图标（`_dev/make_icons.py` 为注册表，含虾、贝、沙蚕）；`svg/map.svg` 六站三态卷轴（不画国界与海岸线，只做路线示意图，规避地图合规风险）；六张明信片（seedream 5.5，统一风格锁，820×1024 JPEG，22MB 原图压到 1.1MB）与 `ASSETS.md` 台账；新增五个核对台。tokens 增加三站专属色与地图色。
