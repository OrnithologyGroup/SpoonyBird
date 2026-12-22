# SpoonyBird（《小勺，一路向南》）项目级 AI 与协作总控契约（AGENTS.md）

> **本文件定位**：整个 `SpoonyBird/` 仓库的**顶层施工与文档同步契约**。任何人类成员或 AI 在修改策划大纲、编写代码、扩充剧情/小挑战/地理短片或调整数据时，**开工前必须先读本文件**。  
> **与子契约的关系**：
> - 涉及 `ui-kit/` 下的视觉 Token、SVG 母版、场景画法与 CSS 规则时，**同时严格遵守**《[ui-kit/AGENTS.md](./ui-kit/AGENTS.md)》与《[ui-kit/CONTRACT.md](./ui-kit/CONTRACT.md)》；
> - 若业务玩法/数据契约发生演进，以本文件规定的**「四文档强联动机制」**为准并同步刷新 `ui-kit/CONTRACT.md`。

---

当前设计文档位于 [docs/design](docs/design/)。[文档索引](docs/README.md)提供重构前的原件和导出方式，后续改动请更新当前文档。

## 1. 六份核心设计文档的强关联架构

本项目的顶层设计拆分为 `docs/design/` 下的 **6 份高内聚、强关联文档**，它们不是彼此孤立的草稿，而是**同一系统的六个正交视图**：

```mermaid
graph TD
    V0["docs/design/v0-0_overall_functions.md<br/>【系统架构总纲】<br/>前后端分离 · 目录结构 · 科学权威防线"]
    V1["docs/design/v0-1/v0-1_01_plots.md<br/>【剧情与角色蓝图】<br/>雌/雄/幼鸟身份 · 10主站+9支线 · 26结局 · 40成就"]
    V2["docs/design/v0-1/v0-1_02_games.md<br/>【小挑战与数值设计】<br/>三层参数字典 · 21小挑战 GAME-01~21 · 5大微引擎"]
    V3["docs/design/v0-1/v0-1_03_scenarios.md<br/>【地理短片与地图】<br/>13真实地理 LOC-01~13 + 3微场景 SUB-S4~S6 · 4镜短片 · 迁飞地图"]
    V4["docs/design/v0-1/v0-1_04_type_system.md<br/>【后端精简类型系统】<br/>4文件 rules/content/state/bridge · Visual 双画风解耦"]
    V5["docs/design/v0-1/v0-1_05_aesthetics.md<br/>【前端美学与视觉工程总方案】<br/>全屏无底栏情景交互 · 无损矢量地图 · AI 可控管线 · 定制游戏图标"]
    UI["ui-kit/tokens.css & ASSETS.md<br/>【底层视觉 Token 与素材台账】<br/>晨雾图鉴工艺参数 · 版权登记"]

    V0 ---|"业务边界 / 科学校验"| V1
    V0 ---|"微引擎网关架构"| V2
    V0 ---|"场景数据契约"| V3
    V0 ---|"落盘 src/types/ 4文件规范"| V4
    V1 ---|"GAME-01~21 双向锚点 & 结局/成就回写"| V2
    V1 ---|"10主站+9支线 ↔ LOC-01~13 & SUB-S4~S6"| V3
    V2 ---|"每个地点挂载的挑战与生态原型一致"| V3
    V4 ---|"上位抽象：Condition/Effect/Story/Ending/Badge"| V1
    V4 ---|"上位抽象：MiniGame/MiniGameConfig/Result"| V2
    V4 ---|"上位抽象：Place/intro短片/routes"| V3
    V4 -->|"Visual 与 GameAPI 只读投影契约"| V5
    V3 -->|"无国界地理坐标与站点情绪光谱"| V5
    V5 -->|"落地 Token 工艺与素材台账约束"| UI
```

---

## 2. 单一真源（SSOT）与统一 ID 归属规则

**铁律**：每一类核心概念**只允许在一份主文档中定义权威全集**，其余文档仅通过**统一 ID 引用**，严禁在不同文档中各自发明新 ID、另起新参数名或单边修改数值口径。

| 实体 / 概念类别 | 唯一真源（SSOT 主控文档） | 统一 ID 命名规范 | 下游强引用文档 |
| :--- | :--- | :--- | :--- |
| 目录结构、前后端分离边界、科学审校防线 | `docs/design/v0-0_overall_functions.md` | 目录规范、`src/data/global/facts.json`、`src/data/global/citations.json` | `v0-1`, `v0-2`, `v0-3`, `v0-4` |
| 后端精简类型体系（`rules / content / state / bridge`）与 `Visual` / `GameAPI` 协议 | `docs/design/v0-1/v0-1_04_type_system.md` | `src/types/{rules,content,state,bridge}.ts`（4 个核心文件） | `v0-0`, `v0-1`, `v0-2`, `v0-3`, `ui-kit/CONTRACT.md` |
| 角色身份分殊（雌/雄/成/幼）、主/支线剧情、隐藏任务、结局与成就 | `docs/design/v0-1/v0-1_01_plots.md` | `End 01` ~ `End 26`；成就 `①` ~ `㊵`；`【主/支/支站/微景 X-X】` | `v0-2`（结算跳转结局与成就）, `v0-3`（站点映射） |
| 全局参数字典、子任务局部参数、21 个小挑战与 5 套微引擎协议 | `docs/design/v0-1/v0-1_02_games.md` | `GAME-01` ~ `GAME-21`；`RunGlobalParams` 字段名（如 `fatReserve`, `moltProgress`, `springDaysLeft`） | `v0-1`（剧情内嵌 `[小挑战：GAME-XX]`）, `v0-3`（地点关联挑战）, `v0-0`（类型同步） |
| 真实地理地点、人文风俗、当地鸟类群落谱、4 镜到站短片、迁徙地图 | `docs/design/v0-1/v0-1_03_scenarios.md` | `LOC-01` ~ `LOC-13`；`SUB-S4` ~ `SUB-S6` | `v0-1`（站点与支线锚定）, `v0-2`（挑战生态原型）, `ui-kit/`（地图与背景图） |
| 颜色/字号/描边/圆角/动效 Token、角色比例锁与组件 Props | `ui-kit/tokens.css` & `ui-kit/CONTRACT.md` | CSS `--*` 变量、SVG 部件 `g-*` id | `v0-0`, `v0-1`, `v0-3`, `v0-5` |
| 全屏沉浸构图、情景交互布局、多源资产/AI 可控管线、无损矢量地图与定制图标规范 | `docs/design/v0-1/v0-1_05_aesthetics.md` | `ico_*` 图标 ID、气候光谱 `[data-climate]`、资产交付格式规范 | `src/ui/`, `ui-kit/ASSETS.md`, `v0-3` |

---

## 3. 「一动全动」强制联动修改矩阵（Change Impact Matrix）

**硬性规则**：任何一次文档或需求改动，**必须先查下表，找出全部受影响文档并在同一次任务中完成联动更新**；严禁“只改了剧情文档，忘了同步小挑战、地理档案或类型系统”。

| # | 改动场景 | 主改文档 | 必须联动同步的文档 | 同步验收动作 |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **新增 / 删除 / 调整一个地理地点或支线场景** | `v0-1_03_scenarios.md` | `v0-1_01_plots.md`<br>`v0-1_02_games.md`<br>`v0-0_overall_functions.md` | ① `v0-3` 补齐 `LOC/SUB` 档案与 4 镜短片；<br>② `v0-1` 补齐 ≥3 个强交互主线、分支与美术卡并更新全景流向图；<br>③ `v0-2` 挂载对应 `GAME-XX`（如有）并更新总索引表；<br>④ `v0-0` 确认 `StationId` / `LocationId` 类型与目录覆盖。 |
| **2** | **新增 / 删除 / 重做一个小挑战游戏** | `v0-1_02_games.md` | `v0-1_01_plots.md`<br>`v0-1_03_scenarios.md`<br>`v0-0_overall_functions.md` | ① `v0-2` 分配唯一 `GAME-XX`、归属 5 大微引擎之一、写明局部参数与 S/A/B/F 全局结算；<br>② `v0-1` 在精确任务位添加/更新 `[小挑战：GAME-XX]` 锚点及关联成就；<br>③ `v0-3` 在对应 `LOC-XX` 总表更新 `linkedChallengeIds`；<br>④ `v0-0` 同步 `ChallengeId` 联合类型。 |
| **3** | **新增 / 重命名 / 删除一个贯穿全局参数** | `v0-1_02_games.md` | `v0-1_01_plots.md`<br>`v0-0_overall_functions.md` | ① `v0-2` 更新表 1.2 全局参数字典、初值、阈值与相关小挑战结算公式；<br>② `v0-1` 全局替换剧情里引用的旧参数名与触发条件；<br>③ `v0-0` 更新 `RunState` / `BirdVitals` / `StatKey` TypeScript 定义。 |
| **4** | **新增 / 修改结局（`End XX`）或隐藏成就** | `v0-1_01_plots.md` | `v0-1_02_games.md`<br>`v0-0_overall_functions.md`<br>`v0-1_03_scenarios.md` | ① `v0-1` 更新独立结局总表（保证单局唯一编码）与成就列表；<br>② `v0-2` 更新触发该结局/成就的小挑战结算规则；<br>③ `v0-0` 同步 `EndingDef` / 结局计数描述；<br>④ 如为某海域离别结局，确认 `v0-3` 地图银色羽毛印记覆盖该海域。 |
| **5** | **调整主角性别（雌/雄）或年龄段（成/幼）设定** | `v0-1_01_plots.md` | `v0-1_02_games.md`<br>`v0-0_overall_functions.md` | ① `v0-1` 核对性别/年龄分殊表与各站差异剧情；<br>② `v0-2` 核对开局初值与各小挑战中的 `actorIdentity` 修正器；<br>③ `v0-0` 核对 `SpeciesProfile` / `RunState` 身份字段。 |
| **6** | **新增当地代表鸟种 / 修改图鉴物种** | `v0-1_03_scenarios.md` | `v0-1_01_plots.md`<br>`v0-0_overall_functions.md`<br>`ui-kit/ASSETS.md` | ① `v0-3` 在对应 `LOC-XX` 鸟类群落谱补齐拉丁学名、IUCN 等级与种群意义；<br>② `v0-1` 安排该鸟种在剧情或微场景中的自然解锁点；<br>③ 核验学名符合 IOC 与《中国鸟类分类与分布名录》第四版。 |
| **7** | **发现并修正一条鸟类学科学事实 / 统计口径** | `v0-0_overall_functions.md`（及 `src/data/global/facts.json`） | **`v0-1`, `v0-2`, `v0-3` 全量核查** | 全文检索旧数字或旧表述并同步刷新，确保 4 份文档不存在任何口径打架。 |
| **8** | **调整后端类型或前后端协议（`Visual` / `Action` / `GameEvent` / `GameAPI`）** | `v0-1_04_type_system.md` & `ui-kit/CONTRACT.md` | `v0-0_overall_functions.md`<br>`v0-1`, `v0-2`, `v0-3`, `v0-5` | 保持 4 文件精简结构，禁止新增冗余顶层类型或把业务细节写死进状态接口。 |
| **9** | **调整空间布局、资产管线、图标清单或地图渲染工艺** | `v0-1_05_aesthetics.md` | `ui-kit/tokens.css`<br>`ui-kit/ASSETS.md`<br>`src/ui/` | 严守全屏情景交互、全站零 Emoji、无国界无损矢量地图与受控生图 6 道防线，并在 `ASSETS.md` 同步登记新入仓位图。 |

---

## 4. 全仓不可违背的工程与科学硬红线

### 4.1 鸟类学科学权威性红线（严防课程评审硬伤）
1. **信源准入**：所有生物学、迁徙、种群与保护事实必须来自 **T1（*Birds of the World* / IUCN / BirdLife / EAAFP / IOC & 中国鸟类名录第四版）**、**T2（同行评议期刊）** 或 **T3（国家林草局 / UNESCO / Ramsar / WWT / HKBWS / BirdReport）**。严禁凭想象或未经核验的 AI 生成内容编造食性、分布、数字或保护区历史。
2. **已锁定的科学基准口径（全仓统一，禁止写偏）**：
   - 学名：勺嘴鹬写作 ***Calidris pygmaea***（斜体，属名首字母大写、种加词小写；旧异名 *Eurynorhynchus pygmeus* 仅作备注）；
   - 喙形表述：全球唯一喙尖呈显著铲状/勺状的**鹬科（鸻鹬类）鸟类**（注意存在黑脸琵鹭 *Platalea minor* 等其他勺喙鸟类）；
   - 体型与性二态：**反向体型二态**，雌鸟均重约 **34g** > 雄鸟约 **29.5g**，雌雄繁殖期同披锈红婚羽；
   - 迁徙距离：**单程约 8,000 公里（年往返约 16,000 公里）**；
   - 种群估算口径：2024 年通报的繁殖季末全球**成熟个体估算均值约 443 只（95% 置信区间 331–554 只）**；
   - 换羽与年龄分殊：**成鸟**在条子泥停留约 **72 天**完成初级飞羽全换羽（锈红 → 银灰冬羽）；**当年幼鸟（1CY）**无亮锈红繁殖羽、首秋**不换主飞羽**，野生个体多在 **2 岁**首次繁殖，部分 1 岁幼鸟在东南亚/黄海**越夏（Oversummering）**；
   - 繁殖分工：每窝通常 **4 枚**蛋，雌雄轮班孵卵约 **19–21 天**，早成雏鸟天生具迷你勺嘴，出壳约 **5 天后雌鸟率先南迁**，**雄鸟独自育雏 15–20 天**；Headstarting 早期收卵可触发雌鸟**补窝机制（Replacement clutch）**；
   - EAAFP 脚旗色标：**亮绿**=楚科奇野生、**白**=Headstarting 人工孵育、**黄**=停歇地、**橙**=越冬地，采用两位刻字编码；
   - 斑尾塍鹬连续飞行纪录：**13,560 公里、约 11 天 1 小时**（2022 年 10 月，编号 234684 / B6，阿拉斯加至塔斯马尼亚）；
   - 条子泥 720 高地：**720 亩**（约 48 公顷）固定高潮位修复栖息地（2020 年建成），非海拔 720 米；
   - 严禁出现违背食性（如吃林地落果/面包）或违背野生动物救助伦理（如抱回家私自饲养）的情节。

### 4.2 工程、视觉定案与协作硬红线
1. **双风格视觉定案（Style E 为主 × Style D 俏皮像素点缀）**：
   - **主世界（`Visual.mode = 'storybook'`）**：沿用并升级现有 `ui-kit`「晨雾图鉴」治愈绘本风（Style E），承载主舞台、4 镜短片、迁徙地图、严肃危机与全部 10 种感人离别结局，**严禁将离别/陨落结局做成搞笑像素风**；
   - **俏皮点缀（`Visual.mode = 'pixel'`）**：精选 9 个街机/幽默感小挑战（`GAME-01, 04, 06, 08, 09, 11, 14, 20, 21`）及趣味彩蛋微演出切入精致现代像素风（Style D），通过 `Visual.mode` 数据配置驱动，后端 0 耦合。
2. **游戏逻辑与界面分离**：`src/game/` 依赖共享类型和静态数据，由 `src/main.ts` 创建本地 GameAPI 并交给界面。`src/game/`（逻辑后端）**零 DOM 依赖**，拥有全部业务判断与状态裁决；`src/ui/`、`src/minigames/` 和 `src/assets/` 只消费只读视图与派发 `Action`，严禁在界面里硬编码业务公式或状态判定。
3. **地图合规红线**：迁徙地图必须采用手绘自然地理/洋流/湿地意象路线图，**严禁绘制国界线与敏感争议边界**。
4. **Markdown 图表兼容红线**：所有 `docs/design/*.md` 文档内的 Mermaid 流程图统一采用高兼容语法（`graph TD` / `graph LR` / `classDiagram`），且跨 `subgraph` 连线必须放在对应 `subgraph` 定义之后，确保在 VS Code `Markdown Preview Enhanced` 及各类预览插件下均可正常渲染。

---

## 5. 每次修改文档后的强制自检清单（AI / 开发者必跑）

完成任意大纲修改后，必须确认以下 6 项全部通过再交付：

1. **小挑战 1-to-1 闭环**：`v0-1_01_plots.md` 中引用的每一个 `GAME-XX`，均在 `v0-1_02_games.md` 总目录和详案中存在且锚点一致，同时同步登记在 `v0-1_03_scenarios.md` 对应地点的 `对应小挑战` 列。
2. **地理与站点全覆盖**：`v0-1_01_plots.md` 的每一个主站与支线场景，均能映射到 `v0-1_03_scenarios.md` 中的唯一 `LOC-XX` 或 `SUB-SX`。
3. **结局与参数零冲突**：`v0-1_02_games.md` 结算引用的所有 `End XX` 编号和 `RunGlobalParams` 变量名，与 `v0-1_01_plots.md` 结局表和 `v0-0_overall_functions.md` 类型定义逐字一致。
4. **场景交互密度底线**：`v0-1_01_plots.md` 中每个主线站与支线场景均保持 `>= 3` 个强交互主线任务。
5. **科学事实无自相矛盾**：无旧口径残留（如“往返 8000 公里”“全球唯一勺形喙鸟类”“幼鸟条子泥换飞羽”“捡秋落果”等）。
6. **相对链接与 Mermaid 可用**：四份文档间的 Markdown 相对链接均指向真实文件，所有 Mermaid 块语法规范无报错。

---

## 6. 团队分工与目录归属速查

| 成员 | 角色 | 主责目录 / 文档 |
| :---: | :--- | :--- |
| **A** | 后端架构与引擎 | `src/types/`、`src/game/`、`scripts/`、`tests/`、[架构](docs/design/v0-0_overall_functions.md)、[玩法](docs/design/v0-1/v0-1_02_games.md)、[类型](docs/design/v0-1/v0-1_04_type_system.md) |
| **B** | 前端交互与视觉 | `src/main.ts`、`src/ui/`、`src/minigames/`、`src/assets/`、`ui-kit/`、`docs/design/v0-1/v0-1_05_aesthetics.md`、`ui-kit/AGENTS.md`、`ui-kit/CONTRACT.md` |
| **C** | 内容策划与科普审校 | `src/data/packs/`、`src/data/global/citations.json`、[剧情](docs/design/v0-1/v0-1_01_plots.md)、[场景](docs/design/v0-1/v0-1_03_scenarios.md) |
| **D** | 数值测试与 PM | `src/data/global/balance.json`、数值模拟测试、版权台账与课程展示材料 |
