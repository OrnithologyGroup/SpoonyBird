# 《小勺，一路向南》（SpoonyBird）总体功能与系统架构设计方案

> **文档版本**：`v0.3`（四文档强联动架构总纲：高密度多分支 × 雌雄/成幼身份 × 21 轻量小挑战 × 13 地 4 镜短片与地图 × 26 独立结局 × 40 成就）  
> **顶层同步契约**：《[AGENTS.md](../../AGENTS.md)》（修改本系列文档须遵循「一动全动」同步矩阵）<br>
> **适用对象**：全体项目成员（A 后端逻辑引擎 / B 前端与视觉 / C 内容与科普 / D 数值与测试）及课程指导教师  
> **上下游与联动文档**：
> - 剧情、角色身份、10 主站 + 9 支线场景、26 结局与 40 成就：《[v0-1/v0-1_01_plots.md](./v0-1/v0-1_01_plots.md)》；
> - 21 个小挑战（`GAME-01~21`）、三层参数与 5 大微引擎：《[v0-1/v0-1_02_games.md](./v0-1/v0-1_02_games.md)》；
> - 13 大地理地点（`LOC-01~13`）+ 3 微场景、到站短片与迁徙地图：《[v0-1/v0-1_03_scenarios.md](./v0-1/v0-1_03_scenarios.md)》；
> - 后端精简类型系统（4 文件 CSAE 标准）与双画风 `Visual` 契约：《[v0-1/v0-1_04_type_system.md](./v0-1/v0-1_04_type_system.md)》；
> - 兼容现有视觉地基《[ui-kit/CONTRACT.md](../../ui-kit/CONTRACT.md)》与《[ui-kit/AGENTS.md](../../ui-kit/AGENTS.md)》，并承接《[小勺一路向南_游戏设计说明文档与分工方案.docx](../小勺一路向南_游戏设计说明文档与分工方案.docx)》与《Idea_draft.md（仓库外的早期草稿）》。

---

## 一、核心定位、设计原则与旧案科学体检

### 1.1 游戏一句话定义

《小勺，一路向南》是一款**以真实鸟类学为基础的第一人称多分支迁徙叙事游戏**。  
玩家陪伴一只极危涉禽——**勺嘴鹬（*Calidris pygmaea*）“小勺”**，沿东亚—澳大利西亚迁飞区（EAAF）踏上单程约 8,000 公里的南迁之旅。**每一局都是一次不可逆的生命旅程**：你的每一次觅食取舍、航路分岔、危机应对，甚至你在课堂里学到的鸟类学知识，都会悄然改变小勺的命运走向——它可能平安抵达莫塔马湾、可能提前留在华南湿地过冬、可能解开跨越国界的保护者秘密，也**可能在残酷的自然考验与人类威胁中永远停留在半途**，化作全球环志数据库里一段令人动容的“最后目击记录”。

### 1.2 核心设计取舍（聚焦主轴，砍掉冗余）

为了把开发精力与玩家情感体验 100% 集中在**“讲好一段真实、感人、值得反复探索的迁徙故事”**上，本方案明确**做什么**与**不做什么**：

| 维度 | 核心聚焦（重投入） | 刻意精简（做减法） |
| :--- | :--- | :--- |
| **玩法重心** | **高密度多分支剧情（含迷失/奇遇/10 种真实生态离别）+ 雌雄/成幼双维度视角 + 21 个 15–45 秒轻量小挑战（5 套微引擎驱动）+ 4 镜到站交互短片与迁飞地图 + 26 结局与 40 成就收集** | 砍掉与剧情割裂的繁杂附带功能（如白噪音番茄钟桌宠、复杂商城合成、重型视频播片） |
| **节奏设计** | **单局可完整体验（约 15–25 分钟走完一局看一个结局）**，鼓励多周目探索不同分支；站内保留极简“轻觅食休整”即可推进，不靠漫长挂机卡死剧情 | 取消“纯挂机 5–7 天才能走完一局”的沉重等待，仅保留可选的轻量离线补给 |
| **生死与情感** | **允许在迁徙中因真实生态原因死亡或失联**；死亡结局以**哀而不伤、克制感人、尊重生命**的方式呈现，并在终幕给出真实保护进展与希望 | 摒弃“永不失败导致保护议题失重”的温室设定，但绝不出现血腥猎奇画面，且跨局保留全部收集与图鉴，不制造挫败感 |
| **知识与题库** | **题库大容量可扩展，且与剧情深度咬合**：在老塍的小课堂答对特定鸟类学知识，可在关键剧情解锁**【鸟类学直觉】隐藏求生选项** | 避免题库成为与故事割裂的“纯刷分工具” |
| **鸟种图鉴** | 随剧情分支、停歇地偶遇与隐藏事件自然收录伴生鸟类，点击可翻面查看严谨形态鉴别键与参考文献 | 不再做独立门票付费抽奖式观鸟 |

### 1.3 五大愿景的实现映射

| 核心愿景 | 剧情与机制如何承载 | 工程如何保障 |
| :--- | :--- | :--- |
| **1. 普及鸟类知识** | 隐式融入体脂续航、潮汐窗口、条子泥 72 天换羽、群体避敌；显式呈现于老塍的小课堂、知识卡与双面日记批注 | 知识点标签树 + 题库与剧情选项的联动协议 |
| **2. 认识保护鸟类与生境的重要性** | 当玩家悉心陪伴的小勺因围垦无处落脚、因玻璃光污染撞窗、因互花米草未完成换羽而离去时，共情远胜一切口号；而触发“720 高地”“护鸟队”奇迹救援时，又真切感受到人类善意的重量 | 严格映射 IUCN 威胁分类的危机节点 + 真实案例引文 |
| **3. 放松身心，有趣味** | 治愈手账画风、吃货第一视角幽默日常、轻决策零操作门槛、收集结局与隐藏线的探索乐趣 | 单局快慢由人、自动随时存档、无高压倒计时 |
| **4. 真实性强，无科学硬伤** | 每一条生死判定、路线分岔、食谱、换羽、脚旗编码皆有权威论文与国际机构依据 | 科学事实常量注册表 + Schema 强制引文 + 生态 Linter |
| **5. 题库与内容可长期 Scaling** | 内容全数据驱动：可无限扩展剧情支线、结局、隐藏任务、数百道题、二周目春季北归及第二季新主角鸟种 | 声明式剧情图 DSL + 插件化物种包 `SpeciesPack` + 本地/云端可切换网关 |

---

### 1.4 对现有策划案与 UI 原型的「鸟类学科学体检与纠偏清单」

对照最新权威资料（Cornell *Birds of the World*、EAAFP 2025–2035 行动计划、Chang et al. 换羽研究、IUCN Red List），先纠正旧文档与原型中的 **7 处潜在科学瑕疵**，避免在专业老师评审时失分：

| 序号 | 旧案/原型中的隐患 | 权威事实与统一修正口径 |
| :---: | :--- | :--- |
| **1** | **迁徙距离口径打架**：旧文档写“往返约 8,000 公里”，地图页写“单程约 8,000 公里”。 | 楚科奇至莫塔马湾沿东亚海岸线**单程约 8,000 公里（年往返约 16,000 公里）**。全项目统一引用常量表。 |
| **2** | **“全球唯一勺形喙鸟类”表述过宽**：忽略了琵鹭属（*Platalea*）、琵嘴鸭等。 | 精确表述为**“全球唯一喙尖呈显著铲状/勺状的鹬科（鸻鹬类）鸟类”**。 |
| **3** | **幼鸟设定与“锈红繁殖羽 + 条子泥换飞羽”生理冲突**：当年幼鸟无亮锈红繁殖羽，且首秋不在条子泥进行初级飞羽全换羽。 | 将小勺设定为**刚经历首次繁殖季的年轻成鸟**（带锈红繁殖羽出发，在江苏沿海更换初级飞羽约需 72 天，体羽逐渐转为银灰冬羽）；同时在题库/批注中对比成鸟与当年幼鸟的迁徙差异。 |
| **4** | **“捡秋—林地落果”事件违背食性**：勺嘴鹬绝不进林地吃落果。 | **删除该事件**。勺嘴鹬为潮间带/苔原湿地底栖无脊椎动物与生物膜觅食者，改为**过度商业赶海、无人机惊飞、盐田硬化**等真实事件。 |
| **5** | **脚旗编号 `HU-01` 不符合 EAAFP 真实色标体系**。 | 按 EAAFP 勺嘴鹬工作组真实规范：**亮绿色（Lime）脚旗**=楚科奇野生个体（刻两位编码，如著名雄鸟 `01` 或 `E7`）；**白色脚旗**=Headstarting 人工孵育放归个体；**黄色**=停歇地；**橙色**=越冬地。 |
| **6** | **斑尾塍鹬世界纪录过旧**（旧案写 11,000 多公里）。 | 更新为吉尼斯纪录：**2022 年 10 月幼鸟 234684（B6）从阿拉斯加不间断飞至塔斯马尼亚，13,560 公里、约 11 天 1 小时**。 |
| **7** | **“全球仅 443 只”缺少统计口径**。 | 准确口径：**2024 年发表的多年调查显示，繁殖季末全球成熟个体估算均值约 443 只**，95% 置信区间为 331–554 只。 |

---

## 二、以情节为核心的玩法设计：分支、隐藏任务与多结局体系

### 2.1 双层轮回结构：「单局不可逆命运 × 跨局永久记忆」

为了兼顾**“单局每次只能走到一种结局（含感人离别结局）”**的沉浸重量与**“多周目重玩探索所有分支与知识”**的成就感，游戏状态严格拆分为两层：

```mermaid
graph TB
    subgraph META["跨局永久层 MetaState（永远保留在小屋）"]
        M1["结局纪念馆（26 结局明信片与离别档案）"]
        M2["剧情分支星图（展示已探索/未解锁的分岔脉络）"]
        M3["隐藏成就徽章架 & 滩涂鸟类图鉴"]
        M4["老塍课堂题库掌握度 & 已解锁【鸟类学直觉】"]
    end

    subgraph RUN["单局旅程层 RunState（每一局一只小勺的完整命运）"]
        R1["开局：楚科奇苔原启程（可选雌/雄与成鸟/幼鸟）"]
        R2["到站短片 + 主线/支线交互 + 嵌入小挑战"]
        R3["关键决策：生理消耗 / 危机抉择 / 路线分岔 / 知识直觉选项"]
        R4["结局裁决：单局严格只锁定 1 个唯一结局"]
        R1 --> R2 --> R3 --> R4
    end

    M4 -.->|"知识转化为关键剧情与小挑战中的隐藏提示"| R3
    R4 -->|"本局结局、新遇鸟种与隐藏成就写入纪念馆"| M1
    R4 -->|"翻开新一年迁徙季：开启新一局探索不同分支"| R1
```

### 2.2 决定剧情走向的四大隐藏/显性维度

每一条分支与死亡判定都不是凭空抽签，而是由**真实鸟类学生理与生态逻辑**自然推导出来的：

1. **生理状态三维（显性可见）**：
   - **体脂燃料（`fatReserve`, 0–100）**：决定跨海起飞与对抗逆风的续航上限；过低强飞可能触发力竭坠海分支。
   - **身心健康（`health`, 0–100 + 状态标签）**：如“良好 / 惊扰应激 / 轻伤 / 虚弱”，受捕鸟网、鸟撞、高频惊飞影响。
   - **换羽完成度（`moltProgress`, 0–100）**：第 3 站条子泥核心指标，反映成鸟初级飞羽更新与从**锈红繁殖羽 → 银灰冬羽**的蜕变；未换完强行南飞将开启高风险残翼航段。
2. **关系与性格隐性值（记录于 `RunState`）**：
   - **群体羁绊（`flockBond`）**：是否愿意融入大滨鹬/同种群；高羁绊在遇游隼或强风时解锁“鸟浪稀释效应”安全分支，低羁绊易独自迷航。
   - **人鸟善缘（`humanTrust`）**：一路上与环志科学家、护林员大叔、文明观鸟人、护鸟村民建立的交集；前期埋下的善意伏笔，能在致命危机中触发“及时救援 / 救助站休养”分支！
   - **探索好奇心（`curiosity`）**：是否愿意在退潮期深入偏僻沙洲、靠近异常声音，是触发多条隐藏任务链的关键。
3. **剧情旗标与路线选择（`storyFlags`）**：
   - 记录所有做过的关键决定（例如是否见过白旗同伴、是否在 720 高地躲潮、是否偏航至东海孤岛、是否决定留在华南越冬）。
4. **【鸟类学直觉】跨系统联动（题库 → 剧情）**：
   - 在**老塍的小课堂**中，玩家只要答对并掌握某一知识点（例如 `topic.high_tide_roost`、`topic.nocturnal_star_nav`、`topic.flock_dilution`、`topic.spartina_impact`），在剧情面临对应险境时，选项栏就会亮起一枚金色徽记的**【鸟类学直觉】专属选项**！
   - 这让“科普答题”真正服务于“改写小勺命运”，同时赋予题库极强的游戏内价值。

---

### 2.3 非线性迁徙路线分岔设计

地图不再是一条唯一的死直线，而是在真实 EAAF 迁飞走廊上设计了 **3 处真实地理与生态分岔点**：

```mermaid
graph TD
    S1["① 楚科奇苔原（LOC-01）"] --> S2["② 鸭绿江口（LOC-03）"]
    S2 -->|"主航线：黄海西岸南下"| S3["③ 江苏条子泥（LOC-06）"]
    S2 -.->|"跨海支线 S1"| S_KR["☆ 韩国酉夫岛（LOC-04）"]
    S2 -.->|"台风/幼鸟偏航 S2"| S_JP["☆ 东海/日本偏航孤岸（LOC-05）"]
    S_KR --> S3
    S_JP -->|"星辰归航"| S3
    S_JP -.->|"体能不足·留驻过冬"| E_STRAY["End 13：异乡海湾的独行客"]

    S3 -->|"主航线：换羽/特训完成"| S4["④ 华南湿地（LOC-07）"]
    S3 -.->|"未换羽强飞或力竭"| E_FAIL1["End 17/18：最后一次目击 / 未换完的秋羽"]

    S4 -->|"抉择 A：留在华南暖冬"| E_SOUTH["End 02：北回归线的慢冬"]
    S4 -->|"抉择 B：继续跨海向南"| S5["⑤ 泰国湾生态盐田（LOC-08）"]
    S4 -.->|"夜航撞窗分流"| E_FAIL2["支线 S5 救助站 / End 19：熄灭在霓虹之前"]

    S5 -->|"主航线：西抵越冬地"| S6["⑥ 缅甸莫塔马湾（LOC-09）"]
    S5 -.->|"季风支线 S3"| S_BD["☆ 孟加拉国索纳迪亚岛（LOC-10）"]
    S6 --> E_WIN["上篇结局群 / 启程下篇春季北归"]
    S_BD --> E_BD["End 03：风向孟加拉湾 / 启程北归"]
```

---

### 2.4 隐藏任务链与隐藏成就设计

每条隐藏任务都需要跨站点收集伏笔或满足特定条件，在剧情推进中悄然触发，给反复游玩的玩家带来“原来前面那个小选择埋着伏笔！”的惊喜：

| 隐藏任务名 | 现实原型 | 跨站触发链路 | 解锁奖励 / 结局 |
| :--- | :--- | :--- | :--- |
| **1. 《两面旗帜的约定》** | Headstarting 人工孵育放归计划 | 孵育营地相约 → 720 高地认出阿白 → 莫塔马湾找阿白 → 相伴越冬 | End 07 和成就「两面旗帜的重逢」 |
| **2. 《追寻亮绿 01》** | 真实雄鸟 Lime 01 与后代 EA | 答对脚旗题 → 调查鸭绿江口鸟群和条子泥旧飞羽 → 向阿泰问起亮绿 01 → 查找 EA 的越冬记录 | End 08 和成就「传奇见证者」 |
| **3. 《守护者拼图》** | 迁飞区保护合作 | 调查楚科奇营地、条子泥高地和雷州楼窗 → 在莫塔马湾鸣警成功 | End 06 和成就「温柔的远方」 |
| **4. 《风暴里的迷航者》** | 真实观测中勺嘴鹬偶然飘散至日本/外围孤岛 | 在鸭绿江口选择独自先飞 + 遭遇秋季气旋 + 凭借【鸟类学直觉】靠泥表生物膜与星辰辨向脱困 | 解锁隐藏支站 + 成就「孤独的航海家」 |
| **5. 《老塍的得意门生》** | 题库 × 剧情深度联动 | 单局内触发 ≥3 次【鸟类学直觉】隐藏选项并全程零伤通关 | 隐藏成就「滩涂博学者」 + 专属导师纪念明信片 |
| **6. 《最后一次回声》** | 真实物种监测与保护反思 | 首次触发任意离别/陨落结局后，在新一局中飞过上一只小勺曾失联的同一海域，收到巡护站“已拆除该处网具 / 已贴防撞贴”的后续回信 | 隐藏成就「风记得你的名字」（把悲伤转化为跨周目的治愈力量！） |

---

### 2.5 多结局图鉴设计举例（每局仅得一种）

编号与完整的 26 项规划见[剧情结局表](v0-1/v0-1_01_plots.md)。

每一局结束后，弹出专属的**《本季迁徙终章》纪念卡**（记录本局路线、飞行里程、关键选择回顾、科学注脚与唯一结局编号），永久收入小屋的**「结局纪念馆」**。

#### A. 平安越冬结局（3 种）
1. **End 01 · 《莫塔马湾的第一个暖冬》**（主线标准结局）：完成南迁、飞抵缅甸莫塔马湾浑浊温暖的大河口，在一片此起彼伏的潮声里平安过冬。
2. **End 02 · 《北回归线的慢冬》**（分岔越冬结局）：在华南湛江/雷州半岛选择留下越冬，不必透支体力跨海，成为留守中国南海滩涂的珍稀冬客。
3. **End 03 · 《风向孟加拉湾》**（隐藏终点结局）：乘东北季风跨海飞抵另一处全球核心越冬地——孟加拉国索纳迪亚岛。

#### B. 隐藏传奇与真结局（3 种）
4. **End 06 · 《八千公里外，有人为你留了一片潮汐》**（True Ending）：集齐四处保护者善意拼图，亲历湿地修复、熄灯行动与前猎人护鸟的跨国接力，解锁长卷致谢终章。
5. **End 07 · 《两面旗帜的重逢》**（Headstarting 隐藏结局）：小勺与白旗同伴阿白携手抵达莫塔马湾，并肩在夕阳浅水里左右扫食。
6. **End 08 · 《飞越十年的信标》**（Lime 01 传奇结局）：致敬真实传奇雄鸟，完成了从青涩旅人到迁飞区领路者的蜕变。

#### C. 特殊际遇结局（2 种）
7. **End 11 · 《救助站的温暖纸箱》**（受伤被救结局）：在鸟撞或雾网中受伤失去飞行能力，但因前期与人类结下善缘，被巡护员及时送往野生动物救助站精心照料过冬，静待来年春天放归——活了下来，却以另一种方式度过这个冬天。
8. **End 13 · 《异乡海湾的独行客》**（迷鸟偏航结局）：偏航至东海/日本偏僻海岸，独自熬过整个寒冬，成为当地观鸟者口口相传的奇迹访客。

#### D. 陨落与离别结局（4 种 · 感人克制、直击保护立意）
> **死亡结局创作红线**：绝不渲染血腥恐惧，而是以**“克制留白的文学独白 + 一条定格的环志目击档案 + 一段真实生态改善进展”**收尾，让玩家在感动与惋惜中真正记住“为什么保护一片湿地就是拯救一条生命”。

9. **End 17 · 《最后一次目击》**（体脂耗尽 / 栖息地围垦结局）：因高潮位被侵占反复盘旋，或在体脂严重不足时强行跨海，最终力竭滑进暮色海面。终章画面是一张泛黄的环志追踪表——*“脚旗 E7，最后目击于黄海海岸，此后未再记录。如果那片滩涂还在，它本可以再飞三千公里。”*
10. **End 18 · 《未换完的秋羽》**（换羽未完强飞结局）：在条子泥因互花米草挤占与频繁惊扰未能完成 72 天初级飞羽换羽，带着残缺翅羽硬闯秋风而坠落。背面附上中国《互花米草防治专项行动计划（2022–2025）》复滩进展。
11. **End 19 · 《熄灭在霓虹之前》**（光污染与玻璃鸟撞结局）：在华南暴雨夜被摩天大楼玻璃反射的假天空迷惑，撞窗后被路过的女孩轻轻捧在手心，却没能等到天亮。终章最后一句写着：*“次年秋天，那栋写字楼的玻璃上，多出了一排排 5×5 厘米的防鸟撞圆点。”*
12. **End 20 · 《黑色的雾》**（非法雾网结局）：在黎明前的滩涂落入盗猎雾网，无人察觉。终章呈现真实希望：*“在现实的莫塔马湾，保护组织与当地村落携手推行‘以护代猎’，昔日的张网者如今成了拆网护鸟的巡护员。”*
*(注：另有可选自然淘汰支线结局 **End 23 · 《天空的法则》**，表现虚弱离群遇游隼或极端台风的自然选择，以及二周目春季北归大结局 **End 14 · 《苔原之春·四羽齐飞》**，均可通过同一套数据包无缝扩充。)*

---

### 2.6 与现有五屏（`ui-kit`）的精简映射

完全复用 B 同学已打磨好的 v1.0「晨雾图鉴」五屏，不增加无谓入口，把每个屏幕的作用收束到最清晰的状态：

| 屏幕 | 新定位（聚焦情节） | 交互内容 |
| :--- | :--- | :--- |
| **`01-home` 主页** | **故事主舞台** | 当前站点场景、小勺实时羽色/状态、点浅水洼啄虫、点贝壳补体脂；核心操作是**推进当前站点剧情卡片（`StoryModal`）**——支持多选项抉择、金色【鸟类学直觉】选项与双面学术批注。 |
| **`02-map` 地图** | **分岔航线与出发台** | 展示主线 6 站 + 已发现的隐藏分岔支站；清晰呈现下一航段的**体脂/换羽风险评估**与**路线分岔选择**，确认后启程并播放飞行转场。 |
| **`03-cabin` 小屋** | **结局纪念馆与手账墙** | 展示**明信片墙（含各结局专属纪念明信片与离别档案）**、**结局收集度（如 4/12）**、**剧情分支脉络概览**、**隐藏成就徽章架**与**参考文献总览**；也提供「开启新一局迁徙」入口。 |
| **`04-quiz` 小课堂** | **老塍的小课堂（知识赋能剧情）** | 多题型大容量题库（单选/判断/图谱辨识/情景题）；答对既得补给食物，更会**点亮对应主题的【鸟类学直觉】标签**，直接解锁主线隐藏选项。 |
| **`05-atlas` 图鉴** | **旅途伴生鸟图鉴** | 随旅途剧情与分支自然解锁 25–30 种真实伴生鸟类；点击已解锁卡片翻面看**拉丁学名、形态鉴别键、易混种对比与权威引文**。 |

---

## 三、浏览器游戏架构与目录

### 南迁上篇的实现范围

当前内容包包括 6 个主站、萨哈林偏航和 3 个微场景。`LOC-01 → LOC-03 → LOC-06 → LOC-07 → LOC-08 → LOC-09` 串起 GAME-01 至 GAME-10。地点与航线在 [places.json](../../src/data/packs/sbs-eaaf/places.json) 定义。`SUB-S4` 和 `SUB-S5` 由挑战结算带入，`SUB-S6` 可由出身或支线进入。共 16 张结局卡，其中 15 张使用规划编号，另 1 张为萨哈林偏航纪念。雷州至泰国湾消耗 22 点体脂，泰国湾至莫塔马湾消耗 12 点。两段示意里程分别为 1,520 和 570 公里。终站任务见 [winter.json](../../src/data/packs/sbs-eaaf/stories/winter.json)。

[引文库](../../src/data/global/citations.json) 中 `yalu_benthos` 支撑鸭绿江口底栖食物，`yang_moult` 对应江苏沿海成鸟的初级飞羽更换时长，`roost_720` 对应 720 亩高潮栖息地，`leizhou` 对应雷州半岛越冬记录。`bfs_status` 记录黑脸琵鹭更新为 VU 易危。`thai_salt` 支撑盐田生境，`mottama`、`mudflats` 与 `patrol` 分别对应河口湿地、觅食微生境与社区巡护。`lime01` 记录亮绿 01 与后代 EA。鸣叫引船是剧情演绎，时间、体力、信任和碰撞数是游戏参数。


### 3.1 运行方式与依赖方向

Vite 负责开发服务和生产构建。玩家的浏览器加载静态文件后，`src/main.ts` 创建本地 GameAPI。下文设计中的“逻辑后端”对应 `src/game/`，可独立在 Node.js 中测试，无需启动应用服务器。

```mermaid
graph LR
    Main["src/main.ts"] -->|创建 GameAPI| Game["src/game"]
    Main -->|编排| UI["src/ui 和 src/minigames"]
    UI -->|调用接口| Types["src/types"]
    Game -->|共享协议| Types
    Game -->|载入 JSON| Data["src/data"]
    UI --> Art["src/assets 和 ui-kit"]
    Tools["scripts 和 tests/game"] --> Game
```

玩家在课堂作答时，界面派发 `ANSWER_QUIZ`。逻辑层判断答案、计算奖励并保存状态，界面收到 `UPDATED` 事件后通过 `getView()` 获取新视图。南迁上篇使用独立存档键 `spoony_bird_save_v3`，旧试玩存档不参与加载或导入，引导偏好另存于 `spoony_bird_onboarding_v3`。

### 3.2 当前目录

```text
SpoonyBird/
├── index.html                    游戏主入口
├── art/rig-showcase.html         角色展示台入口
├── src/
│   ├── main.ts                   初始化、界面编排和事件分发
│   ├── types/                    rules、content、state、bridge 与统一导出
│   ├── data/
│   │   ├── global/               引文、科学事实、物种分类和数值
│   │   └── packs/sbs-eaaf/       地点、剧情、题库、鸟种、小游戏、成就和结局
│   ├── game/
│   │   ├── api.ts                LocalGameAPI
│   │   ├── core/                 loader、rules、save、store
│   │   └── modules/              run、story、travel、quiz、minigame、views
│   ├── ui/
│   │   ├── screens/              home、map、cabin、quiz、atlas
│   │   ├── overlays/             引导、身份选择、到站短片、剧情、手账、结局
│   │   └── styles/               游戏样式
│   ├── minigames/                觅食、环志和沿海挑战的输入、计分与绘制
│   └── assets/                   场景、图标、角色渲染、矢量地图数据
├── ui-kit/                       共享 SVG、场景、明信片、样式变量与素材台账
├── scripts/                      内容检查、审查表导出与地图生成
├── tests/
│   ├── game/                     单元测试和剧情流程
│   └── browser/                  使用 Chrome 测试 dist/ 下的两个入口
├── docs/                         设计、文案、分工与协作指南
└── .github/workflows/ci.yml      测试与构建，主分支通过后发布到 GitHub Pages
```

本节列出当前实现。其余章节和各分册保留完整课程设计目标，包括 21 个小挑战、5 套微引擎、26 个结局与 40 项成就。扩充内容时，按[剧情](v0-1/v0-1_01_plots.md)、[小挑战](v0-1/v0-1_02_games.md)和[地点](v0-1/v0-1_03_scenarios.md)分册中的 ID 对照数据包。新增 JSON 文件还需要在 [loader.ts](../../src/game/core/loader.ts) 注册。

### 3.3 模块边界与分工

- A 维护类型、游戏逻辑和脚本。逻辑层不引用 DOM 或界面模块。
- B 维护界面、小游戏、角色渲染和素材。界面通过 Action 传递操作，结算规则由游戏逻辑统一处理。
- C 维护内容包、物种和引文。D 维护数值平衡、测试与展示材料。
- 源码按职责命名。设计分册、站点和挑战保留原有编号，方便对照课程计划。

---

## 四、可扩展类型系统设计（Domain Type System）

面向“强情节分支 + 多结局 + 大容量题库 + 长期可插拔扩展”，整个环境划分为 **八大核心类型域**。所有扩展均围绕**判别联合类型（Discriminated Unions）+ 声明式规则 DSL + 注册表（Registry）+ 数据包清单（ContentPack）**展开。

### 4.1 核心类型域关系图

```mermaid
classDiagram
    class ContentPackManifest {
        +PackId id
        +string schemaVersion
        +SpeciesId protagonistSpeciesId
        +StationId startStationId
        +NodeId entryNodeId
    }
    class SpeciesProfile {
        +SpeciesId id
        +TaxonInfo taxon
        +IUCNStatus iucn
        +FoodCategory[] allowedDiet
        +MoltStrategy moltStrategy
        +ScientificMeta scientific
    }
    class Station {
        +StationId id
        +GeoCoord coord
        +boolean isHiddenBranch
        +RouteEdge[] outboundRoutes
        +FoodCategory[] nativeFoods
        +IUCNThreatCode[] realThreats
        +ScientificMeta scientific
    }
    class StoryNode {
        +NodeId id
        +StoryNodeKind kind
        +StationId stationId
        +ConditionExpr entryWhen
        +StoryChoice[] choices
        +KnowledgeCard knowledgeCard
        +ScientificMeta scientific
    }
    class QuestDef {
        +QuestId id
        +boolean isHidden
        +QuestStage[] stages
        +BadgeId rewardBadgeId
    }
    class EndingDef {
        +EndingId id
        +EndingTone tone
        +number priority
        +ConditionExpr unlockWhen
        +string memorialPostcardId
        +ScientificMeta scientific
    }
    class Question {
        +QuestionId id
        +QuestionType type
        +TopicId[] topicIds
        +InsightTag grantsInsight
        +ScientificMeta scientific
    }
    class SaveEnvelope {
        +number schemaVersion
        +MetaSaveState meta
        +RunState activeRun
    }

    ContentPackManifest --> SpeciesProfile : defines protagonist
    ContentPackManifest --> Station : maps flyway graph
    Station --> StoryNode : anchors plot
    StoryNode --> QuestDef : advances stages
    StoryNode --> EndingDef : resolves into
    Question --> StoryNode : unlocks insight choices
    SaveEnvelope --> ContentPackManifest : plays
```

---

### 4.2 基础原语与强制科学溯源类型（`primitives.ts` & `provenance.ts`）

```ts
// Branded IDs：编译期杜绝把 StationId / NodeId / EndingId 传混
export type Brand<K, T> = K & { readonly __brand: T };
export type PackId      = Brand<string, 'PackId'>;
export type SpeciesId   = Brand<string, 'SpeciesId'>;
export type StationId   = Brand<string, 'StationId'>;
export type NodeId      = Brand<string, 'NodeId'>;
export type QuestId     = Brand<string, 'QuestId'>;
export type EndingId    = Brand<string, 'EndingId'>;
export type QuestionId  = Brand<string, 'QuestionId'>;
export type BadgeId     = Brand<string, 'BadgeId'>;
export type TopicId     = Brand<string, 'TopicId'>;
export type InsightTag  = Brand<string, 'InsightTag'>; // 题库解锁的【鸟类学直觉】标签
export type StoryFlag   = Brand<string, 'StoryFlag'>;  // 剧情伏笔旗标
export type CitationId  = Brand<string, 'CitationId'>;

export type IUCNStatus = 'LC' | 'NT' | 'VU' | 'EN' | 'CR' | 'EW' | 'EX' | 'DD';
export type SourceTier = 'T1_AUTHORITATIVE_DB' | 'T2_PEER_REVIEWED' | 'T3_OFFICIAL_CONSERVATION';
export type ReviewStatus = 'draft' | 'peer_checked' | 'verified';

export interface TaxonInfo {
  chineseName: string;
  englishName: string;
  scientificName: string;     // 严格遵循 IOC &《中国鸟类分类与分布名录》第四版
  order: string;
  family: string;
  chinaProtectionClass?: 'I' | 'II' | 'none';
}

export interface CitationRef {
  citationId: CitationId;
  locator?: string;           // 页码、章节或数据口径说明
}

// 非空元组：强制所有科普实体至少绑定一条权威信源
export interface ScientificMeta {
  citations: [CitationRef, ...CitationRef[]];
  reviewStatus: ReviewStatus;
  reviewedBy?: string;
  artSimplificationNote?: string;
}
```

---

### 4.3 环境、分岔路线与生态白名单类型（`environment.ts`）

```ts
// 扩展设计中的潮窗条件。当前首站仅由 Visual.tide 控制画面。
export type TidePhase = 'low' | 'high';
export type HabitatType =
  | 'arctic_tundra' | 'estuarine_mudflat' | 'radial_sand_ridge'
  | 'high_tide_roost' | 'mangrove_wetland' | 'traditional_saltpan' | 'coastal_islet';

export type FoodCategory =
  | 'polychaete' | 'bivalve' | 'crustacean' | 'intertidal_biofilm' | 'tundra_insect_larvae';

export type IUCNThreatCode =
  | '1.1_housing_urban' | '2.1_saltpan_conversion' | '3.3_renewable_energy'
  | '5.1_hunting_trapping' | '5.4_fishing_harvesting' | '6.1_human_disturbance'
  | '8.1_invasive_species' | '9.2_industrial_oil' | '9.6_light_pollution';

// 有向迁徙航段（支持主线 + 隐藏分岔航线）
export interface RouteEdge {
  toStationId: StationId;
  label: string;              // 如 "沿黄海主线南下" / "乘季风直飞孟加拉湾"
  distanceKm: number;
  baseFatCost: number;
  isHiddenRoute?: boolean;
  unlockWhen?: ConditionExpr; // 满足隐藏条件才在地图显现
  transitEntryNodeId: NodeId; // 航程途中触发的剧情节点入口
}

export interface Station {
  id: StationId;
  order: number;
  name: string;
  englishName: string;
  accentToken: string;        // 对齐 ui-kit/tokens.css 的 --st1..6
  coord: { lat: number; lng: number };
  role: 'breeding' | 'stopover' | 'molt_hub' | 'wintering' | 'stray_refuge';
  isHiddenBranch?: boolean;
  habitats: HabitatType[];
  nativeFoods: FoodCategory[];       // 生态食谱白名单（Linter 校验用）
  realThreats: IUCNThreatCode[];     // 真实威胁白名单（Linter 校验用）
  encounterableBirds: SpeciesId[];
  outboundRoutes: RouteEdge[];
  arrivalNodeId: NodeId;             // 抵达本站首幕剧情节点
  assets: { sceneBg: string; postcardId: string };
  scientific: ScientificMeta;
}
```

---

### 4.4 物种模板与单局生理状态类型（`species.ts`）

```ts
export type PlumageStage = 'breeding' | 'molting' | 'non_breeding' | 'juvenile';
export type FlagColor = 'lime_green' | 'white' | 'yellow' | 'orange';

export interface LegFlag {
  color: FlagColor;           // 亮绿=楚科奇野生, 白=Headstarting 人工孵育
  code: string;               // 两位刻字码，如 "E7" / "01"
  originType: 'wild_banded' | 'headstarted';
}

export interface SpeciesProfile {
  id: SpeciesId;
  taxon: TaxonInfo;
  iucn: IUCNStatus;
  allowedDiet: FoodCategory[];
  moltStrategy: {
    requiresMidwayPrimaryMolt: boolean;
    moltStationId?: StationId;
    typicalDurationDays?: number; // 勺嘴鹬约 72 天
  };
  plumageAssets: Record<PlumageStage, { idle: string; eat: string; fly: string; trapped: string }>;
  scientific: ScientificMeta;
}

export interface BirdVitals {
  fatReserve: number;         // 0..100/108（续航命脉）
  health: number;             // 0..100（健康度，归零触发离别或救助分支）
  moltProgress: number;       // 0..100（成鸟条子泥换羽进度）
  forageSkill: number;        // 0..100（幼鸟觅食避险熟练度）
  plumage: PlumageStage;
  legFlag: LegFlag | null;
  statusTags: ('stressed' | 'injured' | 'exhausted' | 'disoriented' | 'oiled' | 'tailwind' | 'well_rested')[];
}
```

---

### 4.5 核心扩展引擎：声明式条件与效果 DSL（`rules.ts`）

所有剧情分支门控、隐藏任务推进、知识直觉解锁、成就判定与结局裁决，全部统一走这套**可组合、可静态分析、可插件扩展**的 DSL：

```ts
export type StatKey =
  | 'fatReserve' | 'health' | 'moltProgress' | 'forageSkill'
  | 'flockBond' | 'humanTrust' | 'curiosity' | 'navConfidence'
  | 'springDaysLeft' | 'plumageGlow' | 'eggCount' | 'chickCount' | 'food';

export type ConditionExpr =
  | { op: 'all'; conditions: ConditionExpr[] }
  | { op: 'any'; conditions: ConditionExpr[] }
  | { op: 'not'; condition: ConditionExpr }
  | { op: 'stat_gte'; key: StatKey; value: number }
  | { op: 'stat_lte'; key: StatKey; value: number }
  | { op: 'station_is'; stationId: StationId }
  | { op: 'tide_is'; phase: TidePhase }
  | { op: 'plumage_is'; stage: PlumageStage }
  | { op: 'has_flag'; flag: StoryFlag }
  | { op: 'has_insight'; tag: InsightTag }        // 【关键】校验是否已在老塍课堂掌握该鸟类学知识！
  | { op: 'quest_stage'; questId: QuestId; stage: number }
  | { op: 'ending_seen_before'; endingId: EndingId } // 支持跨周目彩蛋（如“飞过上一只小勺失联的海域”）
  | { op: 'custom'; handlerKey: string; params?: Record<string, unknown> };

export type EffectOp =
  | { op: 'delta_stat'; key: StatKey; amount: number }
  | { op: 'set_flag'; flag: StoryFlag }
  | { op: 'clear_flag'; flag: StoryFlag }
  | { op: 'add_status_tag'; tag: BirdVitals['statusTags'][number] }
  | { op: 'advance_quest'; questId: QuestId; toStage: number }
  | { op: 'assign_leg_flag'; color: FlagColor; code: string; originType: 'wild_banded' | 'headstarted' }
  | { op: 'unlock_bird'; speciesId: SpeciesId }
  | { op: 'unlock_postcard'; postcardId: string }
  | { op: 'unlock_badge'; badgeId: BadgeId }
  | { op: 'record_memory'; summary: string; stationId: StationId } // 写入本局终章回顾时间轴
  | { op: 'trigger_ending'; endingId: EndingId }  // 直接终止本局并落入指定结局（含死亡/救助结局）
  | { op: 'custom'; handlerKey: string; params?: Record<string, unknown> };

export interface RuleRegistry {
  registerCondition(key: string, fn: (ctx: EvalContext, params?: Record<string, unknown>) => boolean): void;
  registerEffect(key: string, fn: (ctx: MutateContext, params?: Record<string, unknown>) => DomainEvent[]): void;
}
```

---

### 4.6 剧情图、多分支抉择、隐藏任务与多结局类型（`story.ts`）

这是整个游戏后端的核心数据结构，直接支撑复杂的非线性分支、条件选项、隐藏线和死亡结局：

```ts
export type StoryNodeKind = 'arrival' | 'station_plot' | 'transit_crisis' | 'hidden_quest' | 'crossroads';
export type EventTone = 'nature' | 'crisis' | 'warm' | 'egg';

export interface KnowledgeCard {
  conclusion: string;           // 正面精简结论 ≤ 40 字
  publicAction: string;         // 普通人可执行的保护行动
  conservationHope?: string;    // 正在变好的现实保护进展
  academicNote: string;         // 背面展开的鸟类学专业机理
  topicIds: TopicId[];
}

export interface StoryChoice {
  id: string;
  label: string;                // 按钮文案
  style?: 'normal' | 'insight' | 'risky' | 'hidden'; // insight=答对题库点亮的金色选项
  visibleWhen?: ConditionExpr;  // 不满足则隐藏该分支选项
  enabledWhen?: ConditionExpr;  // 满足才可点击（否则灰显并给出 lockHint）
  lockHint?: string;            // 如 "在老塍的小课堂学过「高潮位栖息地」后解锁"
  outcomeText: string;          // 选择后的剧情反馈段落
  effects: EffectOp[];          // 数值变化、埋下旗标、推进隐藏任务，或直接触发离别结局
  nextNodeId?: NodeId | null;   // 指向下一个连续剧情节点；null 表示本段结束回到站点
}

export interface StoryNode {
  id: NodeId;
  kind: StoryNodeKind;
  tone: EventTone;
  stationId: StationId;
  threatCode?: IUCNThreatCode;  // tone === 'crisis' 时必填，由 Linter 校验
  iconKey: string;
  quillPose: 'idle' | 'fly' | 'eat' | 'trapped';
  title: string;
  body: string;                 // 正面第一人称叙述（3~5 句）
  ornithologyFootnote?: string; // 背面学术批注
  entryWhen?: ConditionExpr;    // 触发前置条件
  choices: StoryChoice[];       // 1 个=线性确认；2~4 个=多分支抉择
  knowledgeCard?: KnowledgeCard | null;
  scientific: ScientificMeta;
}

// 隐藏任务链定义
export interface QuestDef {
  id: QuestId;
  title: string;
  isHidden: boolean;            // 未触发前在小屋隐藏，触发第一步后现身
  stages: {
    stage: number;
    clueText: string;           // 小屋线索记录
  }[];
  rewardBadgeId?: BadgeId;
  leadsToEndingId?: EndingId;
}

// 多结局定义（单局严格只落入其中 1 个）
export type EndingCategory = 'arrival_safe' | 'hidden_legend' | 'special_twist' | 'poignant_mortality';

export interface EndingDef {
  id: EndingId;
  code: string;                 // 如 "END-01" .. "END-12"
  category: EndingCategory;
  isHidden: boolean;            // 未解锁前仅以编号与剪影占位
  priority: number;             // 结局判定优先级（防止多条件同时满足时冲突）
  title: string;
  subtitle: string;
  epilogueBody: string;         // 感人终章独白
  flagResightingLog?: string;   // 离别/传奇结局专属：拟真环志目击档案最后一条记录
  conservationMessage: string;  // 现实中的保护现状与希望
  postcardArt: string;
  unlockWhen?: ConditionExpr;   // 自动终局判定条件（也可由剧情节点 trigger_ending 直接触发）
  scientific: ScientificMeta;
}
```

---

### 4.7 大容量题库与图鉴类型（`quiz.ts` & `atlas.ts`）

```ts
export interface QuestionBase {
  id: QuestionId;
  difficulty: 1 | 2 | 3;
  topicIds: TopicId[];
  relatedStationIds?: StationId[];
  grantsInsight?: InsightTag;   // 答对本题（或该主题达标）后点亮的剧情【鸟类学直觉】！
  stem: string;
  explain: string;
  tutorTip?: string;
  scientific: ScientificMeta;
}

export type Question =
  | (QuestionBase & { type: 'mcq'; options: { key: 'A'|'B'|'C'|'D'; text: string }[]; answer: 'A'|'B'|'C'|'D' })
  | (QuestionBase & { type: 'boolean'; answer: boolean })
  | (QuestionBase & { type: 'visual_id'; mediaUrl: string; options: { key: 'A'|'B'|'C'|'D'; text: string }[]; answer: 'A'|'B'|'C'|'D' })
  | (QuestionBase & { type: 'scenario'; scenarioContext: string; options: { key: 'A'|'B'|'C'|'D'; text: string }[]; answer: 'A'|'B'|'C'|'D' });

export interface BirdSpeciesEntry {
  id: SpeciesId;
  catalogNo: string;
  taxon: TaxonInfo;
  iucn: IUCNStatus;
  stationIds: StationId[];
  artSvg: string;
  coldFact: string;
  diagnosticTraits: { dimension: 'bill' | 'plumage' | 'legs' | 'behavior'; summary: string }[];
  confusedWith?: { speciesId: SpeciesId; howToDistinguish: string }[];
  scientific: ScientificMeta;
}
```

---

### 4.8 双层存档与前后端网关协议（`persistence.ts` & `protocol.ts`）

```ts
// 单局状态（每开始一次新迁徙即重置）
export interface RunState {
  runId: string;
  packId: PackId;
  startedAt: number;
  updatedAt: number;
  currentStationId: StationId;
  activeNodeId: NodeId | null;        // 当前正在进行的剧情节点
  food: number;
  vitals: BirdVitals;
  hiddenStats: { flockBond: number; humanTrust: number; curiosity: number };
  visitedStationIds: StationId[];
  visitedNodeIds: NodeId[];
  storyFlags: StoryFlag[];
  questStages: Record<QuestId, number>;
  journeyTimeline: { stationId: StationId; summary: string }[]; // 供终章回忆录复盘
  resolvedEndingId: EndingId | null;  // 非空即本局已落幕，锁定唯一结局
}

// 跨局永久档案（永远保留）
export interface MetaSaveState {
  totalRuns: number;
  unlockedEndings: Record<EndingId, { firstReachedAt: number; runCount: number }>;
  discoveredNodeIds: NodeId[];        // 驱动小屋“剧情分支脉络图”
  unlockedBadgeIds: BadgeId[];
  unlockedBirdIds: SpeciesId[];
  unlockedPostcardIds: string[];
  unlockedInsights: InsightTag[];     // 通过题库永久学会的【鸟类学直觉】
  quizMastery: Record<QuestionId, { attempts: number; correct: number; nextReviewAt: number }>;
  readCitations: CitationId[];
  extensions?: Record<string, unknown>;
}

export interface SaveEnvelope {
  schemaVersion: number;
  meta: MetaSaveState;
  activeRun: RunState | null;
}

// 前后端唯一通信契约（本地运行与未来云端后端共享同一接口）
export interface IGameGateway {
  init(): Promise<void>;
  dispatch(cmd: GameCommand): Promise<CommandResult>;
  getHomeView(): HomeViewModel;
  getMapView(): MapViewModel;
  getCabinView(): CabinViewModel;
  getQuizView(mode?: 'recommended' | 'topic' | 'review', topicId?: TopicId): QuizViewModel;
  getAtlasView(filter?: 'all' | 'here' | 'got'): AtlasViewModel;
  subscribe(listener: (ev: DomainEvent) => void): () => void;
  exportSaveJson(): string;
  importSaveJson(raw: string): Promise<CommandResult>;
  loadDemoPreset(preset: 'tiaozini_choice' | 'ending_showcase' | 'true_ending_ready'): Promise<void>;
}
```

### 4.9 可扩展性检验矩阵

下表是扩展目标。当前内容包位于 [src/data/packs/sbs-eaaf/](../../src/data/packs/sbs-eaaf/)，表内的文件名相对此目录。独立任务表、插件注册和远程服务属于后续规划。

| 扩展需求 | 需要修改的文件 | 引擎代码改动量 |
| :--- | :--- | :---: |
| 新增一条隐藏任务与对应隐藏结局 | `stories/*.json` + 规划中的 `quests.json` + `endings.json` | **0 行** |
| 新增 100 道题并绑定剧情【鸟类学直觉】 | `quizzes/*.json` + [全局引文表](../../src/data/global/citations.json) | **0 行** |
| 新增一个可分岔支站与伴生鸟类 | `places.json` + `birds.json` + 对应剧情文件与场景图 | **0 行** |
| 开启二周目「春季北归」或第二季「斑尾塍鹬篇」 | 新增 `src/data/packs/<new_pack>/` 数据包 | **极少或 0 行** |
| 引入全新条件/机制（如天气风寒指数） | 往 `RuleRegistry` 注册插件函数 + 写入 `extensions` | **仅增独立插件** |
| 未来接入真实云端服务端与全服结局比例统计 | 实现 `RemoteHttpGateway` 替换注入的 `LocalEngineGateway` | **前端与数据 0 改动** |

---

## 五、科学权威性保障与防事实性错误体系

为了确保所有情节分支、死亡原因、题库解析与图鉴内容均经得起鸟类学专业教师的严格审查，项目建立**五道科学防线**：

### 5.1 四级权威信源准入制度

| 等级 | 准入信源 | 职责范围 |
| :---: | :--- | :--- |
| **T1（最高基准）** | • Cornell Lab — ***Birds of the World***<br>• **IUCN Red List** & **BirdLife International**<br>• **EAAFP & Spoon-billed Sandpiper Task Force**（《2025–2035 行动计划》、脚旗协议）<br>• **IOC World Bird List** & **《中国鸟类分类与分布名录》（第四版，郑光美主编）** | 分类地位、拉丁学名、中文标准名、濒危等级、迁飞路线、脚旗色标、生活史基准 |
| **T2（核心期刊）** | *Bird Conservation International*、*Ibis*、*Wader Study*、*Avian Research*、*Biological Conservation*（如 Green et al. 种群模型、Chang et al. 条子泥换羽研究、Kuwae/Elner 生物膜研究、Clark et al. Headstarting 研究） | 成熟个体估算区间、72 天初级飞羽换羽周期、赫布斯特小体与生物膜觅食、迁徙死亡风险机理 |
| **T3（官方机构）** | 国家林草局（《湿地保护法》2022、《互花米草防治专项行动计划 2022–2025》、国家重点保护名录）、UNESCO 世界自然遗产档案、Ramsar 湿地名录、WWT、香港观鸟会、中国观鸟记录中心（BirdReport） | 720 高地修复史、国内法规与保护区数据、鸟撞防治参数（如 5×5cm 防撞点阵间距）、地区实测分布 |
| **T4（严格禁区）** | 无来源自媒体、陈旧百科词条、**AI 未经核验自行生成的数字或习性描述** | **严禁入库**；所有文案数据必须人工回溯 T1–T3 并登记 `citationId` |

### 5.2 科学事实单一真源注册表（`facts.json`）

所有高频数字与专有名词统一保存在 [src/data/global/facts.json](../../src/data/global/facts.json)（如 `{{fact.sbs_headstart_release_age}}`、`{{fact.sbs_mature_pop}}`、`{{fact.sbs_oneway_km}}`、`{{fact.sbs_tiaozini_molt_days}}`、`{{fact.btg_nonstop_record}}`），任何剧情、结局、题目都通过占位符引用，根除“A 处写往返 8000 公里、B 处写单程 8000 公里”的内部矛盾。

### 5.3 三大自动化校验脚本

`npm run check` 检查内容与引文引用、剧情可达性、物种分类和禁用表述。以下列出各脚本的完整设计目标，部分规则尚未实现。

1. **[check-data.ts](../../scripts/check-data.ts)（引文与规范校验）**：
   - 强制所有 `StoryNode`、`EndingDef`、`Question`、`BirdSpeciesEntry` 必须带有非空 `scientific.citations`，且引文 ID 在 `citations.json` 存在；
   - 检查知识卡正面结论 ≤ 40 字、危机节点必须绑定 `IUCNThreatCode` 与现实希望进展。
2. **[check-science.ts](../../scripts/check-science.ts)（生态一致性 Linter）**：
   - 自动比对所有拉丁学名与中文标准名是否匹配 `src/data/global/taxonomy.json`（统一使用 ***Calidris pygmaea***，旧异名 *Eurynorhynchus pygmeus* 仅作备注）；
   - 校验剧情节点提及的食物/威胁是否落在该站 `nativeFoods` / `realThreats` 及主角 `allowedDiet` 白名单内（自动拦截“勺嘴鹬吃落果”类硬伤）；
   - 扫描“全世界唯一”“绝对”“100%”等高危绝对化措辞并告警。
3. **[check-story.ts](../../scripts/check-story.ts)（多分支剧情图论校验）**：
   - 从 `entryNodeId` 做全图搜索（BFS/DFS），检查**是否存在死链、不可达结局、死循环、只写不读或只读不写的悬空 `StoryFlag`**，确保 12 个结局和所有隐藏任务条条大路都能真正打出来！

### 5.4 专家前置审校 & 游戏内透明溯源

运行 `npm run export:review`，由 [export-review.ts](../../scripts/export-review.ts) 从当前数据生成[科学内容审查总表](scientific_review_sheet.md)。以下为完整审校方案。

- **一键导出教师审校单**：自动把全部剧情科学注脚、12 个结局的生态设定、题库答案解析与参考文献表打包成一份 2–3 页的《科学事实审校清单》，在结课展示前主动请**鸟类学任课教师/助教把关**（通过后标注 `verified`）。
- **游戏内完全透明**：设置页内置《参考文献与科学致谢》，所有剧情与图鉴卡片支持翻转查看背面学术批注；凡 Q 版立绘做了视觉简化之处（如老塍正面形象未画侧向超长喙），均通过 `artSimplificationNote` 坦诚注明真实形态特征。

### 5.5 鸟类学高危踩坑红线速查（内容编写必看）

- 拉丁名斜体、属名首字母大写、种加词小写：***Calidris pygmaea***；
- 区分**单程约 8,000 km** 与 **往返约 16,000 km**；
- 区分**繁殖羽成鸟（条子泥 72 天全换初级飞羽）**与**当年幼鸟（无亮锈红婚羽、晚迁、首秋不换主飞羽）**；
- 区分**唯一铲状喙的鹬科/鸻鹬类鸟类**与琵鹭/琵嘴鸭等其他鸟类；
- 准确说明 443 只为**繁殖季末全球成熟个体估算均值（95% CI 331–554）**；
- 720 高地是 **720 亩**高潮位栖息地（2020 年围垦鱼塘修复），不是海拔 720 米；
- 救助伦理：发现伤鸟绝不自行带回喂面包，应联系专业野生动物救助机构或拨打 110/12345。

---

## 六、分阶段实施计划与后端首批落地任务

### 6.1 分阶段里程碑

以下保留最初的分期目标和验收标准。当前实现见第三章，后端指浏览器内的游戏逻辑。

| 阶段 | 目标 | 核心交付物 | 验收标准 |
| :--- | :--- | :--- | :--- |
| **Phase 1：剧情引擎与前后端骨架** | 搭建 `src/types/`、`src/game/`、`src/data/`，跑通核心剧情状态机与双层存档，并接通现有 `ui-kit` 五屏 | `StoryGraphEngine`、`ConditionEvaluator`、`EndingResolver`、双层存档、前三站分支剧本（含 3~4 个可玩结局，含至少 1 个离别结局） | 浏览器打开即可在 5 分钟内走通一条完整分支并触发结局、写入小屋纪念馆、再开新一局走另一条分支；`npm run check:story` 与 `npm run check:data` 全绿 |
| **Phase 2：全线分支、隐藏任务与题库联动** | 补全 6 主站 + 隐藏分岔支站、隐藏任务链与【鸟类学直觉】联动 | 阶段目标中的 12 种结局均可达成、3~5 条跨站隐藏任务、60+ 多题型题库、25+ 伴生鸟种图鉴、`npm run check:science` 零警告 | 自动化测试能跑通全部 12 种结局；在课堂答对对应题库确实能点亮剧情中的金色直觉选项 |
| **Phase 3：视觉精修与课程答辩包** | 补齐 4–6 站背景图、结局纪念卡与分支脉络图，完成科学审校 | 完整竖屏+PC 适配、预设演示存档（一键直达关键分岔/满结局纪念馆）、导出《科学事实审校清单》给老师把关 | 课堂 5 分钟演示丝滑流畅；所有科学条目 100% 附权威引文 |
| **Phase 4：课后长期 Scaling** | 验证架构长期扩展能力 | 二周目「春季北归繁殖」包、第二季「斑尾塍鹬」包、可选 `RemoteHttpGateway`（含全服结局统计） | 仅新增 `src/data/packs/` 即可扩展全新主角与迁徙线 |

### 6.2 后端（A 同学）首批任务规划

1. **定稿共享契约（`src/types/`）**：按第四章将剧情、规则、存档、协议分别落到 `content.ts`、`rules.ts`、`state.ts`、`bridge.ts`，并与 B 同学对齐 `StoryModal`（多选项+金色直觉项+背面批注）和 `EndingOverlay` 的组件契约。
2. **搭建数据校验与剧情图检验器（`scripts/`）**：先写出 `check-data.ts`、`check-story.ts` 和 `check-science.ts`，让 C 同学每写完一站剧情和一批题目就能立刻自检“有没有死链、有没有科学硬伤”。
3. **实现核心剧情与生态后端（`src/game/`）**：优先实现 `RuleRegistry + ConditionEvaluator + EffectExecutor` → `StoryGraphEngine + QuestTracker + EndingResolver` → `QuizService`（含点亮 `InsightTag`）→ `RunState / MetaSaveState` 双层存档。
4. **编写真实前三站分支试跑剧本（`src/data/packs/sbs-eaaf/`）**：用可运行的 3 站分岔 + 1 条隐藏任务 + 4 个结局（含 2 个平安/特殊结局、2 个感人离别结局）打通端到端测试。
5. **对接五屏界面（`src/ui/`）**：由 `src/main.ts` 启动单页应用，复用 `ui-kit/` 的样式和素材，让整个多分支、多结局的故事在网页里真正流动起来。
