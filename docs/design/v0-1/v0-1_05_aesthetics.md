# 《小勺，一路向南》前端美学与视觉工程总方案（`v0-1_05_aesthetics.md`）

> **文档版本**：`v0.2` · 2026-12-07（已增补 2D 生图 API 与 3D 模型生成 API 离线协同生产方案，并同步 M1/M2 落地进度）  
> **定位**：全项目前端视觉美学、沉浸式空间架构、混合资产生产管线、无损矢量地图、定制手绘图标与 AI 可控出图工程的**最高视觉总纲**。  
> **上下游联动**（遵循 [AGENTS.md](../../../AGENTS.md)）：
> - 承接 [v0-1_04_type_system.md](./v0-1_04_type_system.md) 中的 `Visual` 画风无关语义指令（`mode: 'storybook' | 'pixel'`），**零业务逻辑耦合**；
> - 统筹升级 [ui-kit/tokens.css](../../../ui-kit/tokens.css)（v1.0「晨雾图鉴」）、[ui-kit/ASSETS.md](../../../ui-kit/ASSETS.md) 与 [src/ui/](../../../src/ui/) 的真实落地工艺；
> - 严格遵守 [v0-1_03_scenarios.md](./v0-1_03_scenarios.md) 的无国界地理合规红线与 [v0-1_01_plots.md](./v0-1_01_plots.md) 的严肃离别美学基调。

---

## 南迁上篇场景与操作

[海岸道具](../../../src/assets/coast.ts)在场景和故事卡上复用。场景用金色箭头指向当前物件，短片保留调查红签。720 高地使用堤内小岛，救护站使用纸箱和窗台，黑脸琵鹭在图鉴和海湾共用侧视立绘。

[海岸挑战](../../../src/minigames/coast.ts)共用 300 × 400 逻辑画布及预览。画布在打开时读取 `--coast-*` 配色。绘本按两倍分辨率绘制，像素挑战保持原始网格。赶海时用方向键选格会出现描金框，点按画布恢复触控提示。竖屏上下排布，短横屏分栏。短横屏的故事卡在左侧排列插图和旁白，右侧展示选择。拖动跟群或穿过缺口，点泥格寻路，趁手电光圈亮起鸣叫。纸页沿用现有装订和按钮，救护场景使用 `--coast-sill` 与 `--coast-grain`。

泰国湾用 `--coast-brine` 标出浅池，红虾上下浮动。云幕压暗时用金箭头指向左上树丛。河口用金圈和引线把鸣警时机与小船相连，鸣叫后出现水波。两站复用原有背景、明信片及无国界迁飞图，已开放站点只绘制一次。

---

## 1. 现状诊断与审美跃迁总纲

综合复盘旧版 `ui-kit`（v0.5 → v1.0）与首版 `src/ui` 第 1 站原型，当前前端虽然逻辑完整，但存在 **5 个决定“像工具软件还是像精品独立游戏”的根源痛点**：

| # | 当前痛点 | 表现症结 | 本方案根本解法 |
| :-: | :--- | :--- | :--- |
| **1** | **画面被 UI 切割，“SaaS 看板化”严重** | 顶栏 + 仅 256px 高的小舞台 + 下方 3 张堆叠白卡 + 底部 5 格导航栏；主场景只占屏幕不到 30%，按钮杂乱、视线分散。 | **全屏沉浸画布（Full-Bleed 100vh）**：主世界始终铺满整个视口；**彻底取消底栏与下方堆叠任务面板**，让玩家永远置身于自然湿地之中。 |
| **2** | **剧情与分支脱离世界（待办清单感）** | 主线/支线被排成一列按钮条，破坏了探索感；页面上充斥大量冗余文字与低价值开关（如手动切涨退潮、视角调试按钮）。 | **情景化交互（Diegetic UI）**：水洼、环志帐篷、白布围笼、地平线鸟群、浮木上的老塍就是入口本身；推行**极简去字化与按钮减法**。 |
| **3** | **试图用代码硬扛全部美术** | 纯手写 SVG 画地理地图显得粗糙失真；纯硬边几何矢量难以做出水彩晕染、纸纹渗透与丰富环境层次。 | **多源协同混合管线**：无损开源地理矢量（Natural Earth）做地图 + **受控 AI 生图**做高精背景/贴片/图标母版 + 程序化骨骼做动效与状态联动。 |
| **4** | **原生 Emoji 与扁平科技图标出戏** | 界面混用系统原生表情（`🪶🗺🔥⚙`）和现代极简线框图标，跨系统样式不统一且与自然绘本美学严重割裂。 | **全站零 Emoji**：定制 **Style E 水彩博物印章图标** + **Style D 暖色高精像素图标**，形成独一无二的视觉签名。 |
| **5** | **已有优秀工艺未能贯穿全站** | `ui-kit/tokens.css` v1.0 的暖墨细描边（1.4/2.2px）、冷压纸纤维噪点、暖褐三层影、手账非卡片造型未充分接入新版前端。 | **全面继承并进化「晨雾图鉴」工艺**：以纸张、矿物水彩、和纸胶带、邮戳与暗角统一整部作品的触感。 |

### 核心美学北极星（三大铁律）
1. **世界即界面（The World IS the Interface）**：任何非弹窗阅读时刻，**≥ 88% 的屏幕面积必须留给活态自然场景**。
2. **克制即精致（Restraint Creates Craft）**：能用景物光晕、角色动作、颜色变化表达的信息，**绝不堆一行文字或再加一个按钮**。
3. **专业工具各司其职（Right Pipeline per Layer）**：不盲目手写全部图形，也不把不受控的生图原片直接塞进代码；每一类视觉资产都走最稳定、最精致、无损可维护的生产管线。

---

## 2. 空间构图与「无底栏·全屏世界」布局方案

### 2.1 彻底重构视口：从“五屏 App”转为“单画布活态世界 + 浮层抽屉”

参考《旅行青蛙》《GRIS》《Alto's Odyssey》《Florence》《Wingspan（展翅翱翔）》的沉浸设计，**完全废除底部 5 格导航栏**，将所有功能自然收束为 **1 个全屏活态主画布 + 2 个角落手绘印章 + 场景内情景热区**：

```mermaid
graph TD
    VP["全屏 9:16 活态场景画布 (100% 视口)"]
    TOP_L["左上极简生理浮标<br/>仅图标 + 细腻进度条/数字，零冗长汉字"]
    TOP_R["右上仅 2 枚手绘印章<br/>① 迁飞罗盘(地图)  ② 野外手账(图鉴/小屋/设置)"]
    SCENE["中景与前景：全屏自然湿地 + 活态小勺"]
    HS1["情景热区 · 浅水涟漪 → 觅食 / GAME-01"]
    HS2["情景热区 · 迷彩帐篷 → 环志 / GAME-02"]
    HS3["情景热区 · 远坡白布围笼 → 微场景 SUB-S6"]
    HS4["情景热区 · 地平线鸟群与风纹 → 起飞抉择 / 南迁"]
    HS5["情景热区 · 浮木上的导师老塍 → 迁徙小课堂"]
    BOT["底部留白：水面倒影 + 自动淡出的 1 句轻声旁白（无底栏！）"]

    VP --- TOP_L
    VP --- TOP_R
    VP --- SCENE
    VP --- BOT
    SCENE --- HS1
    SCENE --- HS2
    SCENE --- HS3
    SCENE --- HS4
    SCENE --- HS5
```

### 2.2 精确画面分区规范（以 390×844 竖屏为基准，横屏调整见 M1.1）

| 区域 | 纵轴占比 | 视觉承载内容 | 交互与视觉克制红线 |
| :--- | :---: | :--- | :--- |
| **天空呼吸带** | `0% – 12%` | 极淡顶部渐变遮罩（仅保证浮标可读，无实体白条）<br>• 左上：地点水墨微印（如 `楚科奇 · 62.5°N`）+ **3 枚极简状态徽章**（油滴体脂弧条、羽毛健康标、小虫食袋数），**去文字化**（长按/轻触才弹出具体数值与食转脂微气泡）<br>• 右上：**仅 2 枚圆润手绘印章按钮**（`黄铜罗盘` 开全屏迁飞地图；`麻布手账` 开统一抽屉，内含图鉴 / 小屋纪念馆 / 参考文献 / 存档设置） | 顶栏**绝不放白色通栏背景**；常驻角落控件总数严格 **≤ 5 个**；禁止放任何开发调试按钮在顶栏！ |
| **远景与地平线** | `12% – 42%` | 动态漂移极地云层、远山雪线、迁徙鸟群剪影、天气粒子（细雾 / 降雪 / 油雾暗光） | 满足启程条件后，地平线浮现**轻缓起伏的候鸟队形与风向金线**——点击即可直入【起风抉择】或起飞，无需底部大按钮。 |
| **中景活态舞台** | `42% – 76%` | **核心情景交互物件层**（独立透明贴片叠加在背景之上）+ **主角勺嘴鹬**：<br>• 未完成主线物件：带极其柔和的**手绘暖金星芒 / 涟漪呼吸动效**（克制，绝不用刺眼红点！）<br>• 已完成物件：星芒熄灭并发生**真实视觉状态变化**（如环志完成后帐篷收起或小勺腿上戴上亮绿脚旗、营地网门打开）<br>• **导师老塍（斑尾塍鹬）**：直接立在岸边一块苔原浮木/礁石上，戴圆眼镜微微点头——点击他直接开启小课堂！ | **彻底删除场景下方的任务列表白卡**！若玩家偶尔找不到某个分支，轻点左上角地点名可轻柔高亮当前可探索景物 2 秒（视觉引导而非清单罗列）。 |
| **前景水岸与底部** | `76% – 100%` | 前景摇曳的极地苔草/碱蓬草/芦苇框景、可点击泛起涟漪的浅水滩涂（直接点水面即可扫食觅食，无需单独“退潮扫食”按钮！）、极轻的 1 行生态耳语（3 秒自动淡出） | **零底栏、零按钮排、零阴影盒子**；让水面与草叶自然延伸至手机屏幕最底端安全区。 |

### 2.3 低价值 UI 与冗余控件「大瘦身」清单

| 原首版前端元素 | 裁决 | 新去向与理由 |
| :--- | :---: | :--- |
| 底部 5 格导航栏（当前站 / 航线 / 小屋 / 课堂 / 图鉴） | **彻底删除** | 航线→右上罗盘印章 & 地平线鸟群；课堂→场景中浮木上的导师老塍；图鉴+小屋+成就+设置→合并进右上唯一「野外手账」翻页抽屉。 |
| 下方白色数值状态卡片（4 条进度条 + 6 个胶囊标签） | **大幅精简并情景化** | 仅保留左上角 3 枚去文字核心徽标（体脂 / 健康 / 食物）；鸟群、信任、探索、导航收进「手账 → 旅途状态页」，**只在数值发生变动时以优雅微飘字反馈**。 |
| 「切涨/退潮」手动按钮 | **移出主画面** | 场景水面随剧情或地点绘制。首站取消手动涨退潮，完成首餐后可随时啄虫。 |
| 「退潮扫食」「转脂 (+9)」按钮 | **融回场景交互** | 直接**点击浅水滩涂水面**即触发小勺低头扫水（+食物 +水波动画）；点击左上食物小袋气泡即可一键消化转脂！ |
| 「重看风物短片」「视图切换」「🎨 视图台」按钮 | **收纳进手账/设置抽屉** | 主游玩画面只留纯粹的沉浸世界，不暴露开发/展示用控件；手账内保留「重温本站风物」与「多视图标本室」入口。 |
| 主线/支线任务卡片列表 | **融回场景物件** | 每个任务化作画面里一个活生生的物件/生灵，完成后物件外观实时演化；仅在手账的「旅途备忘」页留一份安静的进度记录。 |

---

## 3. 多源协同资产生产管线（不再单靠代码硬绘）

核心原则：**承认代码手绘的边界，也正视 AI 生图的不稳定性**。全项目视觉资产拆为 **5 条独立且高度可控的专业管线**，每条管线都做到无损高清或高保真可替换：

```mermaid
graph LR
    P1["管线 1 · 权威无损地理矢量<br/>Natural Earth 50m + TopoJSON + d3-geo"] --> M["无国界 4K 锐利迁飞地图"]
    P2["管线 2 · 受控 AI 场景与物件<br/>ControlNet 构图锁 + Style LoRA + RMBG 抠图"] --> BG["9:16 沉浸背景 + 透明可动热区贴片"]
    P3["管线 3 · 混合骨骼角色系统<br/>SVG 解剖骨骼 → 水彩肌理滤镜 / 分件贴图"] --> RIG["5 视图 × 4 羽色活态小勺"]
    P4["管线 4 · 定制游戏图标工坊<br/>AI 水彩图标表 + 矢量化/精修切片"] --> ICO["Style E 水彩印章 + Style D 像素小图标"]
    P5["管线 5 · 程序化氛围与动效<br/>CSS/Canvas 粒子 · 水波 · 纸纹 · LUT 统一"] --> FINAL["统一「晨雾图鉴」成品画面"]
```

### 3.1 管线 1：迁飞地图 —— 采用「Natural Earth 开源无损矢量」替代手写粗糙色块与有损 JPG

绝对不要使用有损 `.jpg` 地图截屏，也不要手写十几行粗略 SVG `<path>` 冒充东亚海岸线。推荐业界最优雅、免费、无损且 100% 合规的方案：

1. **权威无损数据源（Public Domain / CC0，免费可商用、零版权风险）**：
   - **Natural Earth `1:50m` Physical Vectors**（物理地貌层）：
     - `ne_50m_land`（真实高精度欧亚大陆与岛弧陆地轮廓）
     - `ne_50m_coastline`（锐利海岸线）
     - `ne_50m_bathymetry`（海洋等深线：浅海大陆架 `0–200m` 到深海 `4000m`，用来烘托黄渤海浅滩与深蓝大洋的绝美水彩层次！）
     - `ne_50m_rivers_lake_centerlines`（主要入海大河，自然呈现鸭绿江、长江口、湄公河、萨尔温江/莫塔马湾河口！）
   - **绝对剔除层**：**完全不引入** `ne_*_admin_0_boundary_lines` 等任何政治国界线层——从数据源头上 100% 满足本项目的无国界自然地理红线！
2. **无损轻量集成方式（预烘焙 SVG / TopoJSON 双方案）**：
   - **方案 A（最轻量，零运行时包体膨胀 · 强烈推荐）**：编写一个 `scripts/build-eaaf-map.ts` 离线构建脚本，使用 `d3-geo`（`geoConicEqualArea` 等积圆锥投影，专为东亚—澳大利西亚 `90°E–180°E, 10°N–68°N` 定制，不变形！）+ `world-atlas` / Natural Earth 50m TopoJSON，直接输出一张 **约 45–80 KB 的纯净无损矢量 `eaaf-base-map.svg`**，同时导出一份精确投影函数 `projectCoord(lat, lon) -> [svgX, svgY]`！
   - **方案 B（可缩放交互地图）**：前端直接内置精简后的东亚裁切 TopoJSON（`< 40 KB` gzip 后仅 `~14 KB`），配合 `d3-geo` 支持双指缩放、拖拽查看湿地细节，永不失真！
3. **美学润色（把科学矢量变成古雅博物水彩海图）**：
   - 陆地填色：温润棉纸米色（`#EFE8D6`）+ 内发光柔和地形晕渲 + 极细暖墨海岸线（`#8C7B63`, `0.8px`）；
   - 海洋等深线：由浅滩灰青（`#C9E1E5`）逐层晕染至远洋雾蓝（`#9CBEC9`），叠加冷压水彩纸纤维滤镜；
   - 航线与站点：严格按 `places.json` 真实 `[coord]` 经纬度自动落点，绘制手绘风虚线弧线（顺风洋流动态流光）、站点水彩晕点、离别结局银色压花羽毛印记，以及角落一枚手绘复古航海风玫瑰罗盘。

### 3.2 管线 2：场景底图、可交互物件与明信片 —— 是否需要 AI 生图？如何精准控制？

**明确结论：必须引入受控 AI 生图模型协作，但绝不能“抽卡式裸生成”！**
手写代码无法稳定做出有呼吸感的水彩笔触、苔原植物群落密度与戏剧性天光；而未经约束的 AI 生图又会出现**画风漂移、构图挡住主角、物种解剖出错、无法做局部点击动画**四大硬伤。因此建立 **「6 道可控生图工程锁」**：

#### （1）推荐模型组合与适用场景

| 资产类型 | 首选模型组合 | 备选方案 | 交付格式（严控无损/高保真） |
| :--- | :--- | :--- | :--- |
| **13 站 9:16 沉浸场景底图** | **Flux.1 Dev + 自选水彩绘本 Style LoRA + ControlNet (Depth/Canny)** | Midjourney v6.1 (`--sref` 风格锁 + `--ar 9:16`) / Seedream 5.5 | 原始留档无损 PNG → 交付 **WebP 高保真（q92，单张 ≤ 280KB，分辨率 1080×1920）** |
| **场景内独立可点击物件贴片**（帐篷/白布围笼/浮木老塍/滩涂潮池/碱蓬草前景） | **Flux.1 + 同套 Style LoRA** 单独白底出图 → **BiRefNet / RMBG-2.0 自动无损抠图** → 人工修边 | 手绘板（Procreate / Clip Studio）描线补修 | **Lossless WebP / PNG-32（完整透明通道）**，与背景分离，点击可独立高亮/摇曳/换态！ |
| **26 张结局卡 & 湿地明信片** | 严格沿用同一 `--sref` / LoRA，复用已有 `ui-kit/postcards/` 的暖棕水彩风格基调并升级分辨率 | Seedream 5.5 / Gemini Imagen 3（同批统一调色） | 4:5 或 16:10 **高保真 WebP (q90)** |
| **全站 24 枚定制游戏图标** | **Flux.1 / GPT-Image-1** 生成 `4×4` 统一风格白底水彩小画网格 → Python 脚本自动切片 + 抠透明底 + 统一暖墨微描边校准 | 人工微调 / Vectorizer.ai 转多色矢量 SVG | **`128×128@2x` 透明 Lossless WebP**（或精简多色 SVG） |
| **Style D 像素小游戏精灵与瓦片** | **Aseprite 人工/半自动点绘** 或 **PixelLab / Retro Diffusion**（原生真像素网格模型，禁止普通文生图模糊降采样！） | 程序化 Canvas 像素绘制（当前 `GAME-01` 已实现基础版，可升级更丰富的 32×32 精灵帧） | **Lossless PNG 精灵图集（严禁有损压缩，否则像素溢色变糊！）** |

#### （2）解决“AI 难以控制”的 6 道工程防线
1. **构图灰盒锁（ControlNet Layout Blockout）**：
   - 出任何一站场景前，先用纯色块画一张 9:16 构图草图（标死：上 15% 纯净天空、中下 50%–72% 主角留白滩涂、左侧 25% 浅水洼、右侧 70% 营地/帐篷锚位）。
   - 将草图输入 **ControlNet Depth / Canny**，模型只能在锁定的空间骨架里填充水彩质感，**确保画面与前端热区坐标 100% 严丝合缝**！
2. **单一风格母本锁（Style Reference Lock）**：
   - 全项目选定 **1–2 张最满意的基准图**（如从现有 `01-chukotka` 升级精绘的母版）作为唯一风格参考（Midjourney `--sref <seed>` / Flux IP-Adapter Style / 自定义 LoRA），所有站点、物件、明信片、图标必须共享同一套参考权值，**绝不允许不同站点混用不同提示词风格词**。
3. **主场景与可交互道具「解耦出图」**：
   - 场景底图提示词中**明确排除**主角与动态任务物件（`empty mudflat center, no birds, no tents, no people`），只画绝美静态自然地貌；
   - 帐篷、围笼、导师老塍、候鸟群等任务物件单独生成透明贴片并由前端根据 `HomeView` 实时拼装——于是**任务完成前有微光，完成后帐篷收起、围笼门打开、潮水上涨淹没浅滩，画面真正“活”起来**！
4. **鸟类学防幻觉负向词锁（Negative Prompt & Anatomy Checklist）**：
   - 生成任何含鸟类图像时，强制挂载负向提示词：`spoonbill Platalea, long wading legs, flamingo, duck bill, yellow beak, cartoon stickers, thick black outline, text, letters, watermark, borders, modern UI`。
   - 每一张含鸟类/生态的生成图必须经过 **5 秒鸟类学核验**：① 勺嘴鹬是否短黑勺喙而非琵鹭长弯喙？② 幼鸟是否确实无锈红头？③ 脚旗是否在上胫部而非套在脚趾上？④ 滩涂是否有违和的棕榈树/林果？⑤ 斑尾塍鹬长喙是否微上翘？
5. **批量后期色彩与纸纹统一脚本（Color Harmonization）**：
   - 在 `scripts/` 中增加图片预处理脚本：对所有新入仓位图统一执行**暖米白平衡校准 + 轻微饱和度钳制（防止过艳荧光感）+ 去 EXIF 元数据 + 转为高保真 WebP**，并强制登记到 [ui-kit/ASSETS.md](../../../ui-kit/ASSETS.md)。
6. **图内零文字与零边框**：
   - 一切文字、邮戳编号、脚旗两位码、圆角阴影**全部交由前端 CSS/SVG 渲染**，图内绝不允许烧录汉字、英文或相框。

### 3.3 管线 3：主角勺嘴鹬精绘升级路线（打破纯 SVG 塑料感）

当前 [spoony-rig.ts](../../../src/assets/spoony-rig.ts) 已建立起极其扎实的解剖框架（5 大视图 × 4 套真实羽色 × 反向性二态 × 上胫部动态脚旗 × 分部位骨骼动画），但纯几何平涂矢量在特写时仍偏“干净平面”。我们规划清晰的**两级质感跃升**：

- **Level 1（零外部素材依赖 · 立即见效的 SVG 绘本肌理升级）**：
  1. **水彩纸纤维与微毛边滤镜**：在 `<defs>` 中引入极轻量的 `<feTurbulence>` + `<feDisplacementMap scale="1.2">` 边缘扰动滤镜（作用于羽片与色块而非眼部高光与脚旗文字），瞬间把机械贝塞尔曲线转化为温润的手绘水彩边缘！
  2. **暖墨变速描边（Tapered Warm-Sepia Ink）**：将冷灰硬边 `#38302B` 全面对齐 `tokens.css` 的暖墨 `#3B322A`，外轮廓细至 `1.4px`，内部羽片衔接改用柔和水彩叠色而非全圈黑线，避免“儿童贴纸感”。
  3. **真实光影环境融合（Ambient Tint）**：根据当前站点的 `--station-a/b` 与天气（晨雾 / 夕阳 / 油雾），动态在角色身上叠加一层 `10%–18%` 的环境色柔光（`mix-blend-mode: soft-light`）与湿泥地镜面微倒影，彻底消除“角色像贴纸漂浮在背景上”的割裂感！
- **Level 2（精品级演进 · 水彩手绘分件骨骼贴图 Cutout Rig）**：
  - 使用受控 AI + 人工修边，绘制**同一光影角度的高精水彩分件透明图**（躯干、覆羽翼片、头颈、宽勺喙、双腿、4 羽色叠加层），保留现有 `spoony-rig.css` 骨骼驱动曲线，只把 `<path>` 替换为透明高精水彩贴片（`<image>`），并将**上胫部 EAAFP 彩色脚旗与动态两位码**保留为程序化矢量层！
  - 这样既获得了**绘本插画师级别的毛绒水彩质感**，又 100% 保留了**四羽色切换、任意脚旗编号、实时呼吸眨眼拍翅**的程序可控性！

---

## 4. 定制游戏图标系统（彻底告别 Emoji 与现代极简科技 Icon）

### 4.1 图标设计宪法
1. **全站零原生 Emoji**：严禁在任何按钮、标签、弹窗、导航或状态条里出现 `🪶 🗺 🏠 🎓 📖 🔥 💚 🥄 🌊 ⚙ ✨` 等 Unicode 表情符号。
2. **拒绝“企业 SaaS 细线图标”**：不直接照搬 Lucide / Heroicons / Material 机械几何线条——这些图标传达的是“效率办公软件”，而非“极地自然博物之旅”。
3. **双画风两套专属图标语言**：
   - **Style E 主世界图标 ——「手绘水彩博物小画 / 铜版手账印章」**：
     - 规格：`128×128@2x` 透明 Lossless WebP（或双层暖墨水彩 SVG），显示尺寸 `24px–44px`；
     - 工艺：暖褐沾水笔微变速轮廓（`#3A2E26`，折算显示约 `1.5px`）+ 手工水彩偏位上色（色块略微溢出或留白 1px，极富手绘温度！）+ 温暖矿物主色（海青、锈红、砂金、苔绿、米白）+ 左上轻微纸白留光。
   - **Style D 像素小挑战图标 ——「暖色高精像素小物件」**：
     - 规格：`16×16` 或 `24×24` 严格整数倍像素，暖褐外轮廓（`#2B211C`），禁用纯黑与模糊抗锯齿，与像素画布浑然一体。

### 4.2 全站 24 枚核心游戏图标资产清单（SSOT）

| 分组 | 图标 ID | 替代的旧 Emoji | 定制游戏视觉意象（绝非通用符号） | 动态/状态表现 |
| :--- | :--- | :---: | :--- | :--- |
| **核心生理 HUD** | `ico_fat` | 🔥 | **琥珀色脂肪能量油滴 / 饱满金羽囊**（暖砂金水彩渐变） | 随体脂比例实时变化液面高度；低于警戒值微微晃动 |
| | `ico_health` | 💚 | **一片柔软完整的锈红覆羽**（手绘细羽枝） | 健康满格时完整有光泽；低健康时边缘微散、偏灰 |
| | `ico_food` | 🪱 | **一只弯曲的粉橙潮间带沙蚕 + 小蛤蜊**（真实食性！） | 进食时弹跳一下并弹出 `+3` 手写体微字 |
| | `ico_nav` | 🧭 | **古铜星象候鸟罗盘**（指针为一小只飞翔剪影） | 迷航/偏航时指针轻颤偏转 |
| **顶层角落印章** | `ico_map_seal` | 🗺 | **卷边羊皮纸航图 + 黄铜圆规印章** | 有可起飞航线时边缘亮起极淡的暖金微环 |
| | `ico_journal_seal` | 🏠/📖/⚙ | **麻绳装订的野外观察手账本**（书脊夹着一根小勺锈红羽毛） | 有新图鉴/新成就未读时，羽毛书签轻轻探出一点 |
| **场景情景符号** | `ico_forage_ripple` | 🥄 | **浅水面扩散的双层手绘水波 + 隐约小黑勺轮廓** | 仅在水洼热区悬停/脉冲时呈现 |
| | `ico_banding_flag` | 🌿 | **倾斜 15° 的 EAAFP 塑料脚旗特写**（支持动态换 4 色） | 亮绿/白/黄/橙实时映射主角真实脚旗 |
| | `ico_camp_tent` | 🏕 | **极地防风白布保育围笼微缩章** | 微场景 `SUB-S6` 专属标志 |
| | `ico_wind_depart` | ✈ | **三只极简飞鸟剪影乘着青金色卷云风纹** | 满足启程条件时随风轻缓飘动 |
| | `ico_tutor_chen` | 🎓 | **戴圆框金丝眼镜的斑尾塍鹬小圆徽章** | 课堂入口与知识卡片专属印记 |
| **玩法与知识反馈** | `ico_insight` | ✨ | **鎏金八角星芒羽眸**（代表鸟类学知识直觉） | 解锁金色直觉选项时流过一道柔和金光 |
| | `ico_citation` | 📚 | **线装标本索引卡 + 小放大镜** | 故事卡翻面看学术脚注的专属按钮 |
| | `ico_pixel_mode` | 🕹 | **一枚俏皮的 16-bit 迷你像素小勺徽标** | 标识即将切入 Style D 像素趣味小挑战 |
| | `ico_storybook_mode` | 🌿 | **一枚水彩小树叶与画笔徽标** | 标识 Style E 绘本氛围小挑战 |
| | `ico_tide_low` / `ico_tide_high` | 🌊 | **弯月与退潮滩涂纹 / 满月与拍岸海浪纹** | 仅作为极简天象微标出现 |
| **档案与威胁体系** | `ico_silver_feather` | 🪶 | **压花银白色长尾羽纪念印记**（冷雾银微光） | 离别结局 `End 17–26` 与地图纪念点专属 |
| | `ico_badge_medal` | 🏅 | **铜绿做旧湿地探索徽章盘**（带细针脚缝线） | 小屋成就墙未解锁呈凹印压痕，解锁呈釉色珐琅 |
| | `ico_threat_fog` | 🌫 | **浓雾漩涡 + 暗海迷航三角标** | 萨哈林偏航与恶劣气象提示 |
| | `ico_threat_oil` | ⚠ | **暗虹色水面油滴警告章** | 工业溢油威胁标识（IUCN 9.2） |
| | `ico_threat_net` | 🕸 | **暗褐撕裂渔网角标** | 后续站点非法捕网危机标识 |
| | `ico_lock_wax` | 🔒 | **温润米褐火漆封蜡印**（替代生硬金属挂锁！） | 用于未解锁剧情/航线，贴合手账美学 |

---

## 5. 色彩、光影、材质、排版与微动效全细节规范

### 5.1 沿迁飞纬度的全航线色温光谱（继承并扩展 `ui-kit/tokens.css`）

不把全游戏锁死在单一蓝白冷调，而是让 **10 主站 + 6 地理支站拥有随纬度渐变的自然地理情绪光谱**，通过切换根节点 `[data-climate="..."]` 自动驱动 CSS 语义变量平滑过渡：

| 地理气候段 | 代表站点 | 主氛围基调 | 纸面/雾气光感 | 站点强调色 |
| :--- | :--- | :--- | :--- | :--- |
| **极地繁殖带（62.5°N）** | `LOC-01` 楚科奇、`SUB-S6` 营地 | 极昼冷雾青 × 苔原嫩草绿 × 锈红婚羽 | 清透微冷极光晨雾 | `--st1: #4E7385` |
| **冷海雾岸带（53°N）** | `LOC-13` 萨哈林雾岸 | 铅灰海雾 × 暗虹油光 × 冷灯红点 | 低饱和冷峻薄雾 | `#5A6772` |
| **黄渤海金秋滩涂（32°–40°N）** | `LOC-03` 鸭绿江口、`LOC-04` 条子泥、`LOC-02` 渤海湾 | 暖沙金泥滩 × 碱蓬草暗红 × 落日琥珀 | 温暖通透的秋日斜阳 | `--st3: #C79A55` |
| **东亚岛弧与华南滨海（21°–34°N）** | `LOC-11` 九州、`LOC-05` 湛江/阳江、`LOC-06` 雷州 | 红树林深翠 × 亚热带海青 × 霓虹雨夜（危机场） | 湿润柔暖海风 | `--st4: #567C57` |
| **东南亚热带越冬带（13°–22°N）** | `LOC-07` 泰国湾、`LOC-08` 莫塔马湾、`LOC-10` 恒河三角洲 | 热带落日暖橙 × 盐田粉霞 × 湿润陶土褐 | 丰沛金黄热带霞光 | `--st6: #A55F41` |

### 5.2 纸张触感与「非卡片语言」工艺（深度复活 `ui-kit/tokens.css` v1.0 精髓）

在阅读剧情弹层、手账抽屉、结局卡片等需要呈现文字的界面中，**全面杜绝“千篇一律的白底圆角矩形”**：
1. **全局冷压水彩纸纤维层**：在应用外壳最顶层叠一层 `pointer-events: none` 的 SVG 细腻噪点（`opacity: 0.045`, `mix-blend-mode: multiply`），让整屏画面像翻开一本精装手绘鸟类图鉴。
2. **三层暖褐投影 + 细暖墨描边**：
   - 描边全线锁定 `--stroke: 1.4px`（常规）与 `--stroke-bold: 2.2px`（重点卡片），色彩一律用暖墨 `--line: #3B322A`，**禁用纯黑 `#000`**；
   - 投影一律用暖褐半透明（`rgba(64, 48, 30, 0.14–0.24)`），采用“贴地硬影 + 环境柔影 + 顶边 `1px` 纸白高光”三明治结构，营造真实纸片浮于桌面之感。
3. **每类弹层拥有专属「非矩形博物造型」**：
   - **故事决策卡**：上方带半透明**和纸胶带（Washi Tape）**斜贴角，底端配手账缝线分隔；点击右上翻面，背面是**浅蓝方格野外科研记录纸**样式呈现学术脚注与 T1–T3 引文！
   - **野外手账抽屉（图鉴+小屋+状态）**：做成**右侧带错落彩色索引纸标签（Tab）的线装笔记本**，每张鸟种页配压花邮戳与拉丁学名斜体标牌。
   - **离别纪念结局卡（`End 17–26`）**：极度克制的**冷雾灰棉纸 + 淡银边线 + 压花银羽水印 + EAAFP 环志档案钢印**，无任何欢快弹跳动画，只留庄重、温柔与现实保护的微光。

### 5.3 字体层级与「去字化」排版原则

- **主标题 / 地点名 / 结局名**：人文衬线体（`"Noto Serif SC", "Songti SC", Georgia, serif`），赋予想象空间与绘本文学感；
- **剧情正文 / 解析**：高易读现代无衬线体，行高宽松（`1.65–1.72`），单页正文严控在 **3–4 句（≤ 110 字）** 以内，绝不出现密密麻麻的大段学术论文墙（学术细节统统藏进「翻面看脚注」）；
- **拉丁学名**：全站强制 `Georgia` 斜体（*Calidris pygmaea*）；
- **数字 / 坐标 / 脚旗码**：`ui-monospace` 等宽字 + `tabular-nums`，避免跳动。

### 5.4 活态环境粒子、微动效与声景协同（Game Feel）

1. **三层微视差呼吸**：云层极缓横移（`60s` 周期）+ 远景雾气微幅明暗呼吸 + 前景草穗轻摇（`4.5s`）；点击场景不同区域时，小勺不仅播放动作，还能平滑迈步或转向面向该物件！
2. **双画风切换转场仪式感**：
   - 进入 `Visual.mode = 'pixel'` 挑战（如 `GAME-01`）时：先做一个 `280ms` 的“水彩画面快速像素马赛克化 + 复古快门咔哒缩放”转场，俏皮幽默、边界清晰；退出时柔和水彩晕开回到主世界。
   - 严守 `prefers-reduced-motion: reduce` 降级开关。
3. **轻量化自然声景规划（可选扩展，默认柔和且支持一键静音）**：
   - **主世界环境音**：极低音量的风过苔原草声、远处隐约海浪与偶发清脆鸻鹬短哨；
   - **交互 Foley 音效**：翻动硬棉纸声（开手账/翻脚注）、浅水轻啄涟漪声（扫食）、轻柔木扣声（选选项）、极轻巧的 8-bit 水泡音（仅限像素小游戏）。

---

## 6. 2D 生图 API 与 3D 模型生成 API 离线协同生产方案

当项目接入外部 **2D 生图 API** 与 **3D 模型生成 API** 时，统一通过 **`scripts/` 离线自动化生产脚本**调用，产出的高保真静态资产（`Lossless/q92 WebP`、`PNG`、`Draco 压缩 .glb`）直接沉淀至仓库资源目录并登记到 [ui-kit/ASSETS.md](../../../ui-kit/ASSETS.md)。**前端运行时零 API 调用、零密钥暴露、秒开稳定。**

### 6.1 离线自动化生产闭环

```mermaid
graph LR
    ENV["本地 .env 密钥<br/>(git 忽略，不入仓)"] --> SCRIPT["scripts 离线出图/建模拟脚本"]
    REF["基准风格锚图 &<br/>构图灰盒草图"] --> SCRIPT
    SCRIPT --> API2D["2D 生图 API<br/>(支持参考图 / 透明底)"]
    API2D --> RAW2D["raw/ 原图留档"]
    RAW2D --> QA["鸟类学形态审校 +<br/>自动抠图 / 统一调色 / 压 WebP"]
    QA --> FE2D["src/assets/<br/>背景 · 物件贴片 · 图标 · 图鉴"]
    QA -->|"高精三视图参考"| API3D["图生 3D API<br/>(Image-to-3D)"]
    API3D --> OPT3D["纹理哑光校准 +<br/>Draco 轻量化压缩 (.glb)"]
    OPT3D --> FE3D["独立标本台 & 图鉴 3D 立体检视"]
```

### 6.2 2D 生图 API 核心赋能矩阵

优先选用**支持参考图风格锁定（Reference Image / Image-to-Image）与原生透明背景**的接口（如 `gpt-image-1`、Flux.1 Kontext、Seedream、Gemini Image 等），以第 1 张最满意的楚科奇基准图作为全仓风格锚点，稳定批量升级四大核心视觉层：

| 生产批次 | API 调用策略 | 自动化后期处理（`scripts/`） | 前端直接收益 |
| :--- | :--- | :--- | :--- |
| **① 场景内独立可交互物件贴片** | 挂风格锚图 + 启用原生透明底（或纯白底）单件生成：环志帐篷、白布保育围笼、矮柳丛、浮木、浅水潮池、前景碱蓬草/芦苇 | 自动去背修边（必要时用 `RMBG-2.0 / BiRefNet`）、裁切紧致边界框、统一暖光色温、转透明 Lossless WebP | 全屏湿地里的每个点击热区从代码矢量跃升为细腻手绘水彩道具，点击时支持独立高亮、晃动与状态切换 |
| **② 13 主站 + 9 支线沉浸底图 & 26 结局卡** | 以基准图锁定画风 + 灰盒构图参考锁定“顶部天空留白 + 中下主角滩涂留白 + 底部水带” | 统一裁切 9:16（`1080×1920`）、轻微暖米色阶校准、压缩为 WebP（`q92`, `≤ 280KB`） | 全航线（楚科奇 → 黄海 → 华南 → 东南亚）实现绘本级大气层次与严格一致的视觉世界观 |
| **③ 24 枚水彩手账图标 & 鸟类博物图鉴** | 按 4×4 网格或单枚参考图统一生成，图鉴严格挂载物种特征条款与参考剪影 | 自动网格切片、居中留白归一化、输出 `128×128@2x` 透明图标与 `1:1` 博物插画卡 | 达到《展翅翱翔》级别的手绘自然图鉴质感 |
| **④ 主角勺嘴鹬水彩分件贴图（Level 2）** | 基于现有 5 视图解剖骨架作为结构参考，分件生成水彩躯干、覆羽翼片、头颈与 4 套羽色图层 | 透明通道对齐现有 `spoony-rig.css` 关节锚点，保留程序化动态脚旗与两位刻字编码 | 兼得顶级水彩毛绒笔触与 100% 程序可控的骨骼动画和实时换旗 |

### 6.3 3D 模型生成 API 专项赋能方案（鸟类学 3D 立体标本与关键物件）

采用 **「2D 精准定型 → 图生 3D（Image-to-3D）→ 轻量化哑光渲染」** 的高可控链路（适配 Tripo3D、Hyper3D Rodin、Hunyuan3D 等生成 `.glb` 的 API），把 3D 能力精准用在最能体现鸟类学专业度与交互惊喜感的场景：

1. **核心应用 ①：勺嘴鹬 3D 形态学标本检视台（课程答辩与科普亮点）**
   - **生产链路**：先用 2D 生图 API 生成严格通过鸟类学核验的勺嘴鹬多角度标准参考图（重点清晰呈现**立体宽扁黑色铲状勺喙**、头颈繁殖羽/冬羽/幼羽色区与上胫部脚旗位），再输入 Image-to-3D API 生成 `.glb` 模型；
   - **集成位置**：按需懒加载嵌入 [rig-showcase.html](../../../art/rig-showcase.html) 新增的「3D 立体标本」页签，以及「野外手账 → 鸟类图鉴」中重点物种的「切换 3D 立体观察」按钮；
   - **教学与交互体验**：玩家与教师可 **360° 自由旋转、双指缩放近观勺嘴鹬宽扁勺喙的三维构造**，并配合 3D 热点标针点击查看赫布斯特小体分布、初级飞羽结构与 EAAFP 上胫部脚旗佩戴位。
2. **核心应用 ②：关键湿地/博物微缩物件 3D 检视**
   - 可按需为「野外手账」内的珍藏纪念品（如 EAAFP 亮绿/白色刻字脚旗实物特写、复古黄铜迁飞罗盘、贝类/沙蚕微缩标本）生成超轻量化 `.glb` 交互徽章，支持手指拨动旋转把玩。
3. **3D 视觉融合与性能规范**
   - **绘本柔和光影融合**：前端使用轻量 `<model-viewer>` 或按需动态导入的 `Three.js`，配置**暖米白柔光摄影棚光照 + 哑光水彩质感材质调校（低金属度、高粗糙度 `roughness ≥ 0.78`）+ 暖褐柔和落地阴影**，确保 3D 标本与「晨雾图鉴」纸艺美学自然融合；
   - **包体与按需加载**：经 `gltf-transform` 网格简化与 Draco/WebP 纹理压缩，单个 `.glb` 控制在 **`1.0–2.5 MB`** 以内，且**仅在用户点击打开 3D 标本视图时动态加载**，不影响主场景首屏加载速度。

### 6.4 本地配置与脚本规范

- **密钥隔离**：API 凭证统一存放在本地 `SpoonyBird/.env`（须确保 `.gitignore` 已忽略 `.env`），推荐使用统一变量命名：
  ```bash
  # 2D 生图 API（按实际选型填写其一即可）
  ART_2D_PROVIDER=openai          # 可选: openai | flux | seedream | gemini
  ART_2D_API_KEY=your_key_here
  ART_2D_BASE_URL=                # 如使用中转或自定义端点

  # 3D 模型生成 API（Image-to-3D）
  ART_3D_PROVIDER=tripo           # 可选: tripo | rodin | hunyuan3d
  ART_3D_API_KEY=your_key_here
  ```
- **标准 CLI 命令规划**（落盘至 `scripts/`）：
  - `npm run art:gen-props`：按场景热区清单批量生成透明水彩物件贴片并自动压缩入仓；
  - `npm run art:gen-scenes`：基于基准风格锚图批量生成指定站点 9:16 场景底图与结局明信片；
  - `npm run art:gen-icons`：生成统一水彩图标表并自动切片校准；
  - `npm run art:gen-3d`：以核验后的鸟类 2D 标准图调用图生 3D API，输出压缩版 `.glb` 标本至 `src/assets/models/`。

---

## 7. AI 精准出图提示词工程手册（Prompt Kit v2.0）

为确保团队或后续工具生成的所有新素材**风格高度锁死、解剖零错误、可直接进仓使用**，以下 4 套母版提示词已做好参数化隔离（每次只需替换 `{花括号}` 内容）：

### 模板 A：9:16 全屏沉浸式无角色自然底图（配 ControlNet 留白锁）
```text
[STYLE_LOCK] Vertical 9:16 mobile indie game background painting, cozy botanical watercolor and gouache storybook illustration on cold-press cotton paper, soft warm sepia undertones, delicate painterly brush texture, luminous mist atmosphere, inspired by Gris and Travel Frog.
[COMPOSITION] Clean airy open sky in top 18%, distant layered terrain in upper-middle, wide open unobstructed shallow tidal mudflat center (45%-78% height) deliberately left empty for character placement, subtle foreground coastal grass framing bottom corners, shimmering shallow water strip along very bottom edge.
[SCENE] {站点专属地貌、光影时段与植被，例如：Chukotka Arctic coastal gravel spit and tundra pools in pale late-August sunrise mist, low dwarf willow moss tufts, distant misty snowy mountain ridges}
[NEGATIVE] no birds, no animals, no people, no tents, no buildings, no text, no letters, no UI buttons, no borders, no watermark, no thick black outlines, no oversaturated neon colors.
```

### 模板 B：独立可交互透明物件贴片（用于抠图后叠加于场景热区）
```text
[STYLE_LOCK] Isolated single indie game environment prop painted in warm botanical watercolor and gouache storybook style, delicate warm dark-brown ink contours (#3B322A), subtle paper-grain wash shading, soft top-left daylight.
[OBJECT] {单个可交互物件，例如：a small low-profile olive-green field ornithologist banding tent with subtle guy-lines, seen from gentle three-quarter perspective}
[BACKGROUND] Pure solid flat white background (#FFFFFF) with clean outer silhouette and zero cast shadow on the ground, centered with generous padding for alpha cutout.
[NEGATIVE] no scenery, no horizon, no grass patch under object, no text, no letters, no watermark, no frame.
```

### 模板 C：4×4 统一手绘水彩游戏图标网格表（Icon Sprite Sheet）
```text
[STYLE_LOCK] A neatly aligned 4x4 grid of 16 hand-painted watercolor & gouache indie game UI icons, vintage ornithology field-journal aesthetic, delicate warm sepia ink outline (#3A2E26), charming slightly loose mineral-pigment wash fills (muted teal, rufous clay, ochre gold, moss green, cream paper), crisp readable silhouettes even at 32px size.
[ITEMS] Row 1: golden fat energy droplet, soft rufous contour feather, intertidal polychaete worm and tiny clam, antique brass bird compass. Row 2: rolled parchment flyway map, linen-bound field journal with tucked red feather, low-tide crescent moon wave, high-tide full moon wave. Row 3: lime-green plastic bird leg flag, white plastic bird leg flag, embossed silver memorial feather, glowing golden ornithology insight star. Row 4: magnifying glass specimen card, misty fog cloud swirl, iridescent oil drop warning, vintage wax seal lock.
[BACKGROUND] Pure uniform flat white background (#FFFFFF), generous equal margins between every icon, zero grid lines, zero labels, zero text, zero numbers.
```

### 模板 D：鸟类博物图鉴精准立绘（防物种幻觉强约束）
```text
[STYLE_LOCK] Scientific natural history watercolor field-guide illustration on warm cream cotton paper, delicate sepia pen linework and translucent mineral watercolor wash, ornithologically rigorous proportion and feather tract detail.
[SPECIES] {物种中英文与精确形态锁定，例如：Adult breeding Spoon-billed Sandpiper (Calidris pygmaea) in three-quarter profile, unmistakable short jet-black flat spatulate spoon-shaped bill tip, rich chestnut-rufous head and upper breast, crisp white belly, dark scalloped mantle feathers with rufous edges, slender dark legs with a tiny bright lime-green plastic leg flag on the upper tibia}
[BACKGROUND] Pure clean warm-ivory background (#FBF5E6) fading softly to empty edges, single bird only, no text, no Latin label in image, no watermark.
[NEGATIVE] long curved spoonbill beak, Platalea, flamingo legs, duck bill, incorrect toe count, cartoon sticker border, text.
```

---

## 8. 前端分阶段改造路线图与验收红线

> **架构铁律**：以下阶段全部只在 `src/ui/`、`scripts/`（辅助出图/建模拟/地图预烘焙脚本）与素材目录内演进，**后端 `src/game/` 与 `src/types/` 接口契约保持 0 破坏**！

### 阶段 M1：全屏沉浸与「无底栏情景交互」架构重构（✅ 已落地首版）
1. **重构 `index.html` 与 `src/ui/styles/app.css`**：全面接入 [ui-kit/tokens.css](../../../ui-kit/tokens.css) v1.0 的纸墨色阶、细暖墨描边（`1.4px/2.2px`）、三层暖褐影与全局棉纸纤维噪点层。
2. **拆除底栏与下方堆叠面板**：主画面变为 100% 视口全屏场景；左上精简为 3 枚去文字状态徽标，右上精简为 2 枚手绘印章（`罗盘` + `野外手账`）。
3. **情景热区映射**：将第一站楚科奇的 3 主线 + 2 支线 + 老塍课堂全部锚定为场景中的具体视觉物件（浅水涟漪、环志帐篷、远坡白布围笼、地平线鸟群、浮木老塍），点击水面直接扫食。
4. **合并「野外手账」抽屉**：将图鉴、小屋纪念馆、旅途状态、参考文献、存档演示与独立多视图展示台统一收进一本可切页签的线装手账抽屉。

### 阶段 M2：无损 Natural Earth 迁飞地图 + 全站 24 枚定制图标替换（✅ 已落地首版）
1. **无损矢量地图工具链**：编写 `scripts/build-eaaf-map.ts`，基于 Natural Earth `50m` 纯物理海岸线（Public Domain）生成无国界无损 `eaaf-map-data.ts`，替换粗糙手写路径，并按 `places.json` 真实经纬度精确落点。
2. **全站清零原生 Emoji**：按第 4 节清册产出并接入 24 枚定制手绘水彩图标（`src/assets/icons.ts`），全仓 Emoji 0 命中。

### 阶段 M3：接入 2D/3D 生成 API 的美术精修与质感跃升（下一阶段）
1. **2D 生图 API 批量精修**：接入离线脚本将情景物件贴片、24 枚水彩图标、后续站点 9:16 沉浸底图与 26 张结局明信片升级为统一风格的细腻水彩手绘高保真 WebP，并同步更新 [ui-kit/ASSETS.md](../../../ui-kit/ASSETS.md)。
2. **主角水彩分件与 3D 形态标本**：落地主角 Level 2 水彩分件骨骼升级，并通过图生 3D API 生成轻量化 `.glb` 勺嘴鹬 3D 形态学标本接入标本展示台与图鉴立体视角。
3. **双画风转场与自然声景**：落地水彩 ↔ 像素的俏皮转场动效与可选环境声景。

### 五项视觉交付验收铁律（每次前端改版必查）
1. **88% 全屏画布率检验**：主界面非弹窗态下，活态场景可见面积 ≥ 88%，零底栏、零下方任务卡片堆叠。
2. **去字检验（Text-Off Test）**：遮掉主画面全部文字后，玩家依然能一眼读懂体脂余量、哪片水洼/帐篷/鸟群可以点击互动、哪里点开地图与手账。
3. **零 Emoji / 零机械科技图标检验**：全局代码扫描业务 UI 文本，Unicode Emoji 命中数为 `0`。
4. **3 秒辨喙与鸟类学红线检验**：小勺缩到手机尺寸仍一眼认出黑扁勺喙与上胫部脚旗；地图 100% 无国界线且在 200% 缩放下海岸线锐利无锯齿/无 JPEG 噪块。
5. **双画风情绪底线检验**：Style D 像素只出现于指定俏皮挑战，离别结局与主世界始终保持庄重温润的 Style E「晨雾图鉴」气质。

### 阶段 M1.1：开局引导与图鉴插画

楚科奇短片中，「调查」箭头和单行红签共享点击区域，置于小勺对侧。旁白与笔记共用纸面。手账切页时保留封面、装订和页签，只翻正文。挑战在操作处示范，横屏时将环志、脚旗和觅食的操作与预览并排。

1. **开局引导**。每次新建旅程，到站短片结束或跳过后，弹出全屏「迁徙手记」。依次照亮体脂与食物、浅水洼、环志帐篷、老塍、矮柳、营地、手账和地图。白旗幼鸟先在营地认识阿白和放飞门，回到苔原再读八页手记。读完才能操作场景，金色箭头继续标记建议目标。
2. **重看入口**。开局引导允许前后翻页，刷新后从当前页继续。进度保存在游戏存档之外。「手账 → 旅途 → 玩法」可重看当前场景的引导，重看时可随时合上或按 Esc 退出。
3. **材质与布局**。地点用皮革名牌，地图用黄铜罗盘和折页，手账用装订环和纸质索引签。图鉴等级和计数采用双线油墨印章。翻页按键用纯文字，表面低反光。选鸟页的「观察羽色」沿用皮革封套、苔原水彩和纸页，窄屏将选项放在鸟图下方，宽屏左右对照。横屏宽度达到 720 像素时，选鸟预览与选项、地图与航线分别并排，图鉴排三列。引导纸页避开高亮物件，随窗口尺寸重新定位。剧情的科学资料放在「野外笔记」，答题后显示解析并可展开参考资料。课堂可随时翻看已点亮的直觉。
4. **五种繁殖羽图鉴插画**：勺嘴鹬、红颈滨鹬、黑腹滨鹬、斑尾塍鹬、大滨鹬使用统一 260×220 原创 SVG，保留喙形与羽色辨识差异；原生成器未入库，素材登记见 [ui-kit/ASSETS.md](../../../ui-kit/ASSETS.md)。


### 阶段 M1.2：主角与图鉴立绘统一（2026-12-22 已落地）

1. **单一素材来源**：主场景小勺、首次欢迎页与图鉴勺嘴鹬统一复用 `ui-kit/svg/birds/sbs.svg`，主场景按 `HomeView.plumage` 调整羽色和眉纹，脚旗沿用 `renderLegFlag` 并随角色一起运动。
2. **动作与图像解耦**：主场景呼吸、雀跃、扫食与漂浮反馈由 `src/ui/styles/app.css` 的 `.hero-actor-art` 仅通过 `transform` 驱动，并遵守 `prefers-reduced-motion`。
3. **旧原型入口退役**：`ui-kit/` 仅保留共享 Token、正式素材与维护工具；旧 `screens/*.html` 独立原型和 `serve.bat` 不再作为游玩入口，正式版本统一从 `index.html` 启动。

### 阶段 M1.3：圆头立绘与场景文字可读性（2026-12-22 已落地）

1. **圆头统一**：图鉴五种侧视鸟采用独立圆形头部与身体分层绘制；`SpoonyRig` 的侧站、扫食、飞行、正脸视图同步改为圆头，保留各鸟种喙形、羽色和脚旗辨识特征。备用小勺动作母版与导师老塍同步去除窄长下垂头形。
2. **场景标签反白**：地点、交互标签和底部生态耳语采用深青灰半透明衬底与暖白文字，保证复杂场景背景上的稳定对比度，而非仅把文字直接改成纯白。
3. **样式入口修复**：`tokens.css` 改由两个 TypeScript 页面入口显式导入，避免开发服务器将旧相对链接回退成 HTML，导致纸张弹层透明、正文叠在风景上。
