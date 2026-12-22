# 《小勺，一路向南》（SpoonyBird）总体功能与系统架构设计方案

> **文档版本**：`v0.3`（四文档强联动架构总纲：高密度多分支 × 雌雄/成幼身份 × 21 轻量小挑战 × 13 地 4 镜短片与地图 × 26 独立结局 × 40 成就）  
> **顶层同步契约**：《[../AGENTS.md](../AGENTS.md)》（修改本系列文档须遵循「一动全动」同步矩阵）  
> **适用对象**：全体项目成员（A 后端逻辑引擎 / B 前端与视觉 / C 内容与科普 / D 数值与测试）及课程指导教师  
> **上下游与联动文档**：
> - 剧情、角色身份、10 主站 + 9 支线场景、26 结局与 40 成就：《[v0-1/v0-1_01_plots.md](./v0-1/v0-1_01_plots.md)》；
> - 21 个小挑战（`GAME-01~21`）、三层参数与 5 大微引擎：《[v0-1/v0-1_02_games.md](./v0-1/v0-1_02_games.md)》；
> - 13 大地理地点（`LOC-01~13`）+ 3 微场景、到站短片与迁徙地图：《[v0-1/v0-1_03_scenarios.md](./v0-1/v0-1_03_scenarios.md)》；
> - 后端精简类型系统（4 文件 CSAE 标准）与双画风 `Visual` 契约：《[v0-1/v0-1_04_type_system.md](./v0-1/v0-1_04_type_system.md)》；
> - 兼容现有视觉地基《[ui-kit/CONTRACT.md](../ui-kit/CONTRACT.md)》与《[ui-kit/AGENTS.md](../ui-kit/AGENTS.md)》，并承接《[小勺一路向南_游戏设计说明文档与分工方案.docx](../小勺一路向南_游戏设计说明文档与分工方案.docx)》与《[Idea_draft.md](../../Idea_draft.md)》。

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
| **3** | **幼鸟设定与“锈红繁殖羽 + 条子泥换飞羽”生理冲突**：当年幼鸟无亮锈红繁殖羽，且首秋不在条子泥进行初级飞羽全换羽。 | 将小勺设定为**刚经历首次繁殖季的年轻成鸟**（带锈红繁殖羽出发，在条子泥停留约 72 天完成初级飞羽全换羽转为银灰冬羽）；同时在题库/批注中对比成鸟与当年幼鸟的迁徙差异。 |
| **4** | **“捡秋—林地落果”事件违背食性**：勺嘴鹬绝不进林地吃落果。 | **删除该事件**。勺嘴鹬为潮间带/苔原湿地底栖无脊椎动物与生物膜觅食者，改为**过度商业赶海、无人机惊飞、盐田硬化**等真实事件。 |
| **5** | **脚旗编号 `HU-01` 不符合 EAAFP 真实色标体系**。 | 按 EAAFP 勺嘴鹬工作组真实规范：**亮绿色（Lime）脚旗**=楚科奇野生个体（刻两位编码，如著名雄鸟 `01` 或 `E7`）；**白色脚旗**=Headstarting 人工孵育放归个体；**黄色**=停歇地；**橙色**=越冬地。 |
| **6** | **斑尾塍鹬世界纪录过旧**（旧案写 11,000 多公里）。 | 更新为吉尼斯纪录：**2022 年 10 月幼鸟 234684（B6）从阿拉斯加不间断飞至塔斯马尼亚，13,560 公里、约 11 天 1 小时**。 |
| **7** | **“全球仅 443 只”缺少统计口径**。 | 准确口径：**繁殖季末全球成熟个体估算均值约 443 只（95% 置信区间 331–554 只，标志重捕模型估算）**。正面可通俗说“成年伙伴仅剩约四百多只”，背面批注明示精确统计口径。 |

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
    S_JP -.->|"体能不足·留驻过冬"| E_STRAY["End 08：异乡海湾的独行客"]

    S3 -->|"主航线：换羽/特训完成"| S4["④ 华南湿地（LOC-07）"]
    S3 -.->|"未换羽强飞或力竭"| E_FAIL1["End 09/10：失联的亮绿信号 / 未换完的秋羽"]

    S4 -->|"抉择 A：留在华南暖冬"| E_SOUTH["End 02：北回归线的慢冬"]
    S4 -->|"抉择 B：继续跨海向南"| S5["⑤ 泰国湾生态盐田（LOC-08）"]
    S4 -.->|"夜航撞窗分流"| E_FAIL2["支线 S5 救助站 / End 11：熄灭在霓虹之前"]

    S5 -->|"主航线：西抵最大越冬地"| S6["⑥ 缅甸莫塔马湾（LOC-09）"]
    S5 -.->|"季风支线 S3"| S_BD["☆ 孟加拉国索纳迪亚岛（LOC-10）"]
    S6 --> E_WIN["上篇结局群 / 启程下篇春季北归"]
    S_BD --> E_BD["End 03：风向孟加拉湾 / 启程北归"]
```

---

### 2.4 隐藏任务链与隐藏成就设计

每条隐藏任务都需要跨站点收集伏笔或满足特定条件，在剧情推进中悄然触发，给反复游玩的玩家带来“原来前面那个小选择埋着伏笔！”的惊喜：

| 隐藏任务名 | 现实原型 | 跨站触发链路 | 解锁奖励 / 结局 |
| :--- | :--- | :--- | :--- |
| **1. 《两面旗帜的约定》** | WWT & 中俄 **Headstarting 人工孵育放归计划**（白旗） | ① 楚科奇好奇观察营地网笼记忆 → ② 条子泥低潮期探索外缘泥滩 → ③ 辨认出佩戴**白色脚旗**的同族伙伴并分享沙蚕 → ④ 华南夜航互相呼应 | 隐藏结局**《两面旗帜的重逢》** + 成就「生命接力」 |
| **2. 《追寻亮绿 01》** | 真实传奇野生雄鸟 **Lime 01（Monument Bird）** | ① 老塍课堂答对环志与寿命题 → ② 鸭绿江口听老塍提起“老前辈的记号” → ③ 条子泥连续两天退潮偶遇脚旗磨花的资深个体 → ④ 莫塔马湾再次相认 | 隐藏结局**《飞越十年的信标》** + 成就「传奇见证者」 |
| **3. 《守护者拼图》** | 跨国 EAAF 保护合力 | 单局内完整经历并记住 4 处人类善意节点：① 楚科奇环志科学家 → ② 条子泥 720 高地巡护员 → ③ 华南“熄灯护鸟”大厦 → ④ 莫塔马湾转型护鸟村民 | **真结局（True Ending）《八千里外，有人为你留了一片潮汐》** + 成就「温柔的远方」 |
| **4. 《风暴里的迷航者》** | 真实观测中勺嘴鹬偶然飘散至日本/外围孤岛 | 在鸭绿江口选择独自先飞 + 遭遇秋季气旋 + 凭借【鸟类学直觉】靠泥表生物膜与星辰辨向脱困 | 解锁隐藏支站 + 成就「孤独的航海家」 |
| **5. 《老塍的得意门生》** | 题库 × 剧情深度联动 | 单局内触发 ≥3 次【鸟类学直觉】隐藏选项并全程零伤通关 | 隐藏成就「滩涂博学者」 + 专属导师纪念明信片 |
| **6. 《最后一次回声》** | 真实物种监测与保护反思 | 首次触发任意离别/陨落结局后，在新一局中飞过上一只小勺曾失联的同一海域，收到巡护站“已拆除该处网具 / 已贴防撞贴”的后续回信 | 隐藏成就「风记得你的名字」（把悲伤转化为跨周目的治愈力量！） |

---

### 2.5 多结局图鉴设计（12 种结局，单局仅得 1 种）

每一局结束后，弹出专属的**《本季迁徙终章》纪念卡**（记录本局路线、飞行里程、关键选择回顾、科学注脚与唯一结局编号），永久收入小屋的**「结局纪念馆」**。

#### A. 平安越冬结局（3 种）
1. **End 01 · 《莫塔马湾的第一个暖冬》**（主线标准结局）：顺利换羽、飞抵缅甸莫塔马湾浑浊温暖的大河口，在一片此起彼伏的潮声里平安过冬。
2. **End 02 · 《北回归线的慢冬》**（分岔越冬结局）：在华南湛江/雷州半岛选择留下越冬，不必透支体力跨海，成为留守中国南海滩涂的珍稀冬客。
3. **End 03 · 《风向孟加拉湾》**（隐藏终点结局）：乘东北季风跨海飞抵另一处全球核心越冬地——孟加拉国索纳迪亚岛。

#### B. 隐藏传奇与真结局（3 种）
4. **End 04 · 《八千里外，有人为你留了一片潮汐》**（True Ending）：集齐四国保护者善意拼图，亲历湿地修复、熄灯行动与前猎人护鸟的跨国接力，解锁长卷致谢终章。
5. **End 05 · 《两面旗帜的重逢》**（Headstarting 隐藏结局）：亮绿野生旗小勺与白旗人工孵育同伴携手抵达莫塔马湾，并肩在夕阳浅水里左右扫食。
6. **End 06 · 《飞越十年的信标》**（Lime 01 传奇结局）：致敬真实传奇雄鸟，完成了从青涩旅人到迁飞区领路者的蜕变。

#### C. 特殊际遇结局（2 种）
7. **End 07 · 《救助站的温暖纸箱》**（受伤被救结局）：在鸟撞或雾网中受伤失去飞行能力，但因前期与人类结下善缘，被巡护员及时送往野生动物救助站精心照料过冬，静待来年春天放归——活了下来，却以另一种方式度过这个冬天。
8. **End 08 · 《异乡海湾的独行客》**（迷鸟偏航结局）：偏航至东海/日本偏僻海岸，独自熬过整个寒冬，成为当地观鸟者口口相传的奇迹访客。

#### D. 陨落与离别结局（4 种 · 感人克制、直击保护立意）
> **死亡结局创作红线**：绝不渲染血腥恐惧，而是以**“克制留白的文学独白 + 一条定格的环志目击档案 + 一段真实生态改善进展”**收尾，让玩家在感动与惋惜中真正记住“为什么保护一片湿地就是拯救一条生命”。

9. **End 09 · 《失联的亮绿信号》**（体脂耗尽 / 栖息地围垦结局）：因高潮位被侵占反复盘旋，或在体脂严重不足时强行跨海，最终力竭滑进暮色海面。终章画面是一张泛黄的环志追踪表——*“脚旗 E7，最后目击于黄海海岸，此后未再记录。如果那片滩涂还在，它本可以再飞三千公里。”*
10. **End 10 · 《未换完的秋羽》**（换羽未完强飞结局）：在条子泥因互花米草挤占与频繁惊扰未能完成 72 天初级飞羽换羽，带着残缺翅羽硬闯秋风而坠落。背面附上中国《互花米草防治专项行动计划（2022–2025）》复滩进展。
11. **End 11 · 《熄灭在霓虹之前》**（光污染与玻璃鸟撞结局）：在华南暴雨夜被摩天大楼玻璃反射的假天空迷惑，撞窗后被路过的女孩轻轻捧在手心，却没能等到天亮。终章最后一句写着：*“次年秋天，那栋写字楼的玻璃上，多出了一排排 5×5 厘米的防鸟撞圆点。”*
12. **End 12 · 《黑色的雾》**（非法雾网结局）：在黎明前的滩涂落入盗猎雾网，无人察觉。终章呈现真实希望：*“在现实的莫塔马湾，保护组织与当地村落携手推行‘以护代猎’，昔日的张网者如今成了拆网护鸟的巡护员。”*
*(注：另有可选自然淘汰支线结局 **End 13 · 《天空的法则》**，表现虚弱离群遇游隼或极端台风的自然选择，以及二周目春季北归大结局 **End 14 · 《苔原之春》**，均可通过同一套数据包无缝扩充。)*

---

### 2.6 与现有五屏（`ui-kit`）的精简映射

完全复用 B 同学已打磨好的 v1.0「晨雾图鉴」五屏，不增加无谓入口，把每个屏幕的作用收束到最清晰的状态：

| 屏幕 | 新定位（聚焦情节） | 交互内容 |
| :--- | :--- | :--- |
| **`01-home` 主页** | **故事主舞台** | 当前站点场景、小勺实时羽色/状态、轻点击觅食补体脂、潮汐提示角标；核心操作是**推进当前站点剧情卡片（`StoryModal`）**——支持多选项抉择、金色【鸟类学直觉】选项与双面学术批注。 |
| **`02-map` 地图** | **分岔航线与出发台** | 展示主线 6 站 + 已发现的隐藏分岔支站；清晰呈现下一航段的**体脂/换羽风险评估**与**路线分岔选择**，确认后启程并播放飞行转场。 |
| **`03-cabin` 小屋** | **结局纪念馆与手账墙** | 展示**明信片墙（含各结局专属纪念明信片与离别档案）**、**结局收集度（如 4/12）**、**剧情分支脉络概览**、**隐藏成就徽章架**与**参考文献总览**；也提供「开启新一局迁徙」入口。 |
| **`04-quiz` 小课堂** | **老塍的小课堂（知识赋能剧情）** | 多题型大容量题库（单选/判断/图谱辨识/情景题）；答对既得补给食物，更会**点亮对应主题的【鸟类学直觉】标签**，直接解锁主线隐藏选项。 |
| **`05-atlas` 图鉴** | **旅途伴生鸟图鉴** | 随旅途剧情与分支自然解锁 25–30 种真实伴生鸟类；点击已解锁卡片翻面看**拉丁学名、形态鉴别键、易混种对比与权威引文**。 |

---

## 三、前后端分离架构与清晰文件目录设计

### 3.1 架构原则：「大组按依赖顺序编号，小组用极简文件名直述职责」

为了让任何人在 VS Code 左侧文件树里**从上到下一眼读懂整个工程的数据流与模块边界**，采用**「顶层大组带序号（`01` → `05`）+ 内部小组扁平简洁命名」**的结构，并恪守**单向序号依赖铁律**：**只允许大序号依赖小序号，严禁反向引用**！

```mermaid
graph LR
    T["01-types/<br/>共享类型契约<br/>rules / content / state / bridge"]
    D["02-data/<br/>纯科学内容与数值<br/>global + packs/sbs-eaaf"]
    B["03-backend/<br/>纯逻辑后端（零 DOM）<br/>core + modules + api"]
    F["04-frontend/<br/>五屏视图 + 5套微引擎<br/>Style E 主绘本 × Style D 像素"]
    U["ui-kit/<br/>既有视觉素材地基"]
    O["05-tools/<br/>数据/剧情/科学校验脚本"]

    D -->|"遵循类型"| T
    B -->|"依赖类型"| T
    B -->|"只读加载"| D
    F -->|"只调 GameAPI"| T
    F -->|"注入本地后端"| B
    F -.->|"复用素材与 Token"| U
    O -->|"静态体检"| D
```

**工程红线**：
1. **`03-backend/` 零 DOM 依赖**：所有剧情状态机、规则求值、小挑战结算、题库与双层存档均可直接在 Node.js 跑单测，不依赖浏览器。
2. **`04-frontend/` 零业务裁决**：前端只发 `Action`、听 `GameEvent`、渲染 `getView()` 返回的只读视图，绝不在界面里写业务公式或结局判定。
3. **既有资产零破坏**：仓库中已有的 `ui-kit/`、`_outlines/`、`trials/` 保持原路径不动，避免破坏历史文档链接与 B 同学既有资产引用。

---

### 3.2 完整文件目录展开设计

```text
SpoonyBird/
├─ AGENTS.md                           # 项目总控与五文档同步契约（先读）
├─ README.md                           # 一句话启动与四人分工指南
├─ package.json                        # 统一脚本：dev / build / test / check
├─ tsconfig.json                       # 路径别名：@types / @data / @backend / @frontend
├─ 小勺一路向南_游戏设计说明文档与分工方案.docx   # 初期立项文档归档
│
├─ 01-types/                           # 【01 · 前后端共享契约 · A/B 共守 · 仅 4 文件】
│  ├─ rules.ts                         # Condition（条件）+ Effect（效果）
│  ├─ content.ts                       # Ref、Visual、Place、Story、MiniGame、Quiz、Bird、Ending、Badge
│  ├─ state.ts                         # RunState（单局）、MetaState（跨局）、SaveData（存档）
│  ├─ bridge.ts                        # Action、GameEvent、MiniGameResult、GameAPI
│  └─ index.ts                         # 统一出口
│
├─ 02-data/                            # 【02 · 纯科学内容与数值 · C/D 主责 · 零代码】
│  ├─ global/                          # 全局权威基准（全仓唯一真源）
│  │  ├─ citations.json                # T1-T3 权威参考文献库
│  │  ├─ facts.json                    # 科学事实常量表（消除跨文件数字打架）
│  │  ├─ taxonomy.json                 # IOC + 中国鸟类名录第四版学名白名单
│  │  └─ balance.json                  # 全局数值表（初值 / 阈值 / 奖励）
│  └─ packs/                           # 可插拔物种剧本包（第二季直接加文件夹！）
│     └─ sbs-eaaf/                     # 勺嘴鹬 · 东亚—澳大利西亚迁飞区
│        ├─ pack.json                  # 剧本包清单（主角 / 起点 / 开局身份选项）
│        ├─ places.json                # 13 真实地理 + 3 微场景 + 航线 + 4 镜短片
│        ├─ birds.json                 # 25+ 伴生鸟种图鉴
│        ├─ endings.json               # 26 独立结局（含 10 种感人离别结局）
│        ├─ badges.json                # 40 显性与隐藏成就
│        ├─ minigames.json             # 21 个小挑战配置（5 套微引擎参数）
│        ├─ stories/                   # 按篇章拆分，多人写剧情零冲突
│        │  ├─ autumn.json             # 上篇：第 1–6 站主线与站内分支
│        │  ├─ spring.json             # 下篇：第 7–10 站返程、求偶与育雏
│        │  └─ branches.json           # 9 大支线场景与跨站隐藏任务剧情
│        └─ quizzes/                   # 按主题拆分，支持无限扩充题量
│           ├─ morphology.json         # 形态、喙形、羽色与换羽
│           ├─ migration.json          # 迁飞区、导航、体脂与风向
│           ├─ wetland.json            # 潮汐、高潮位与伴生生物
│           └─ conservation.json       # 保护法、威胁、文明观鸟与科学救助
│
├─ 03-backend/                         # 【03 · 逻辑后端 · A 主责 · 纯 TS 零 DOM · 极简扁平】
│  ├─ index.ts                         # 后端入口：createGameAPI()
│  ├─ api.ts                           # LocalGameAPI（未来接真云端可平替为 remote-api.ts）
│  ├─ core/                            # 纯内核底座（仅 4 个短文件）
│  │  ├─ rules.ts                      # evalCondition() + applyEffects()
│  │  ├─ store.ts                      # 状态托管 + EventBus 事件分发
│  │  ├─ save.ts                       # localStorage 读写 + 导入导出 + 版本迁移 + 演示存档
│  │  └─ loader.ts                     # 加载剧本包 + 渲染 {{fact.*}} 科学占位符
│  ├─ modules/                         # 按业务切分的 6 个直观模块（看名秒懂职责）
│  │  ├─ run.ts                        # 开新局（选雌/雄/成/幼）、结局裁决与单局归档
│  │  ├─ story.ts                      # 剧情推进、选项过滤、知识卡与隐藏任务
│  │  ├─ travel.ts                     # 路线分岔、4 镜短片推进、耗能与迷航检定
│  │  ├─ minigame.ts                   # 计算性别/直觉修正 → 启动挑战 → 评级回写结算
│  │  ├─ quiz.ts                       # 智能推题、判分、错题复习与点亮【鸟类学直觉】
│  │  └─ views.ts                      # 五屏只读 ViewModel 投影（home/map/cabin/quiz/atlas）
│  └─ tests/                           # Node 自动化单元测试（免浏览器秒跑）
│     ├─ rules.test.ts                 # 条件与效果单测
│     ├─ story-flow.test.ts            # 多分支、隐藏任务与 26 结局可达性验证
│     ├─ minigame.test.ts              # 性别/年龄/直觉修正与生死分流单测
│     └─ save.test.ts                  # 存档读写、迁移与跨局永久传承测试
│
├─ 04-frontend/                        # 【04 · 前端应用层 · B 主责 · 消费 GameAPI】
│  ├─ index.html                       # 唯一竖屏入口（复用 ui-kit/tokens.css 与 _shell.css）
│  ├─ main.ts                          # 绑定 GameAPI 与 Hash 路由
│  ├─ theme.ts                         # Visual.mode 调度器（Style E 主绘本 ↔ Style D 俏皮像素）
│  ├─ screens/                         # 五屏视图（按跳转顺序编号，直接承接 ui-kit/screens/）
│  │  ├─ 01-home.ts                    # 主舞台：场景、小勺、轻觅食、剧情推进
│  │  ├─ 02-map.ts                     # 迁飞地图：主/支航迹、季风、微场景气泡与出发
│  │  ├─ 03-cabin.ts                   # 小屋：26 结局纪念馆、明信片墙、40 成就与分支脉络
│  │  ├─ 04-quiz.ts                    # 老塍的小课堂
│  │  └─ 05-atlas.ts                   # 滩涂鸟类图鉴（双面标本卡）
│  ├─ overlays/                        # 弹窗与短片层（命名直观简洁）
│  │  ├─ intro-vignette.ts             # 「一地四镜」交互式到站小短片
│  │  ├─ story-modal.ts                # 多分支抉择卡 + 金色直觉项 + 背面学术批注
│  │  ├─ ending-card.ts                # 结局/离别纪念全屏终章卡
│  │  └─ settings-modal.ts             # 存档导入导出、演示存档与参考文献总览
│  └─ engines/                         # 5 套通用轻量微引擎（含 Style D 像素公用画布）
│     ├─ forage-grid.ts                # 驱动 GAME-01, 04, 06, 09, 20, 21
│     ├─ flight-lane.ts                # 驱动 GAME-03, 05, 08, 12, 13, 19
│     ├─ rhythm-balance.ts             # 驱动 GAME-02, 07, 10, 11, 14
│     ├─ dual-meter.ts                 # 驱动 GAME-15, 16
│     ├─ compass-puzzle.ts             # 驱动 GAME-17, 18
│     └─ pixel-renderer.ts             # Style D 180×320 现代像素公用渲染器
│
├─ 05-tools/                           # 【05 · 工程与科学校验工具 · A/D 维护】
│  ├─ check-data.ts                    # 校验引文非空、fact 占位符与 ID 存在性
│  ├─ check-story.ts                   # 剧情图论检定：查死链、不可达结局、孤立旗标
│  ├─ check-science.ts                 # 生态 Linter：学名/食性/地域白名单/禁用绝对词
│  └─ export-review.ts                 # 一键导出供老师审校的《科学事实与参考文献总表》
│
├─ _outlines/                           # 【既有设计大纲 · 保持原路径】v0-0 ~ v0-4 顶层设计文档
├─ ui-kit/                             # 【既有视觉地基 · 保持原路径】Style E 素材、Token 与 CONTRACT.md
└─ trials/                             # 【既有风格实验 · 保持原路径】5 种美术风格交互实验室
```

### 3.3 命名与分组规范（团队一眼对齐）
- **何时加序号**：只给**具有严格上下游依赖或固定浏览顺序的大组/固定序列**加两位序号（`01-types` → `05-tools`，`01-home` → `05-atlas`），让文件树自带阅读与依赖顺序。
- **何时不加序号**：`03-backend/core/`、`03-backend/modules/`、`04-frontend/overlays/`、`04-frontend/engines/` 等平级功能小组，**一律直接用 1–2 个短英文词命名**（如 `run.ts`、`story.ts`、`travel.ts`、`save.ts`），拒绝冗长的 `RunLifecycleService.ts` 式企业命名。
- **分工如刀切**：A 管 `01-types/` + `03-backend/` + `05-tools/`；B 管 `04-frontend/` + `ui-kit/`；C 管 `02-data/packs/` 与文献；D 管 `02-data/global/balance.json`、测试与展示。
```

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

| 扩展需求 | 需要修改的文件 | 引擎代码改动量 |
| :--- | :--- | :---: |
| 新增一条隐藏任务与对应隐藏结局 | `data/packs/.../story/*.json` + `quests.json` + `endings.json` | **0 行** |
| 新增 100 道题并绑定剧情【鸟类学直觉】 | `data/packs/.../questions/*.json` + `citations.json` | **0 行** |
| 新增一个可分岔支站与伴生鸟类 | `stations.json` + `birds.json` + 对应剧情文件与场景图 | **0 行** |
| 开启二周目「春季北归」或第二季「斑尾塍鹬篇」 | 新增 `data/packs/<new_pack>/` 数据包 | **极少或 0 行** |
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

### 5.2 科学事实单一真源注册表（`facts.registry.json`）

所有高频数字与专有名词统一保存在 `data/global/facts.registry.json`（如 `{{fact.sbs_mature_pop}}`、`{{fact.sbs_oneway_km}}`、`{{fact.tiaozini_molt_days}}`、`{{fact.btg_record}}`），任何剧情、结局、题目都通过占位符引用，根除“A 处写往返 8000 公里、B 处写单程 8000 公里”的内部矛盾。

### 5.3 三大自动化校验脚本（让代码帮人类抓科学错误与剧情 Bug）

1. **`tools/validate-data.ts`（引文与规范校验）**：
   - 强制所有 `StoryNode`、`EndingDef`、`Question`、`BirdSpeciesEntry` 必须带有非空 `scientific.citations`，且引文 ID 在 `citations.json` 存在；
   - 检查知识卡正面结论 ≤ 40 字、危机节点必须绑定 `IUCNThreatCode` 与现实希望进展。
2. **`tools/lint-ornithology.ts`（生态一致性 Linter）**：
   - 自动比对所有拉丁学名与中文标准名是否匹配 `taxonomy.china-ioc.json`（统一使用 ***Calidris pygmaea***，旧异名 *Eurynorhynchus pygmeus* 仅作备注）；
   - 校验剧情节点提及的食物/威胁是否落在该站 `nativeFoods` / `realThreats` 及主角 `allowedDiet` 白名单内（自动拦截“勺嘴鹬吃落果”类硬伤）；
   - 扫描“全世界唯一”“绝对”“100%”等高危绝对化措辞并告警。
3. **`tools/validate-story-graph.ts`（多分支剧情图论校验）**：
   - 从 `entryNodeId` 做全图搜索（BFS/DFS），检查**是否存在死链、不可达结局、死循环、只写不读或只读不写的悬空 `StoryFlag`**，确保 12 个结局和所有隐藏任务条条大路都能真正打出来！

### 5.4 专家前置审校 & 游戏内透明溯源

- **一键导出教师审校单（`tools/export-review-doc.ts`）**：自动把全部剧情科学注脚、12 个结局的生态设定、题库答案解析与参考文献表打包成一份 2–3 页的《科学事实审校清单》，在结课展示前主动请**鸟类学任课教师/助教把关**（通过后标注 `verified`）。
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

| 阶段 | 目标 | 核心交付物 | 验收标准 |
| :--- | :--- | :--- | :--- |
| **Phase 1：剧情引擎与前后端骨架** | 搭建 `shared/`、`backend/`、`data/`，跑通核心剧情状态机与双层存档，并接通现有 `ui-kit` 五屏 | `StoryGraphEngine`、`ConditionEvaluator`、`EndingResolver`、双层存档、前三站分支剧本（含 3~4 个可玩结局，含至少 1 个离别结局） | 浏览器打开即可在 5 分钟内走通一条完整分支并触发结局、写入小屋纪念馆、再开新一局走另一条分支；`validate-story-graph` 与 `validate-data` 全绿 |
| **Phase 2：全线分支、隐藏任务与题库联动** | 补全 6 主站 + 隐藏分岔支站、隐藏任务链与【鸟类学直觉】联动 | 12 种结局全部可达成、3~5 条跨站隐藏任务、60+ 多题型题库、25+ 伴生鸟种图鉴、`lint-ornithology` 零警告 | 自动化测试能跑通全部 12 种结局；在课堂答对对应题库确实能点亮剧情中的金色直觉选项 |
| **Phase 3：视觉精修与课程答辩包** | 补齐 4–6 站背景图、结局纪念卡与分支脉络图，完成科学审校 | 完整竖屏+PC 适配、预设演示存档（一键直达关键分岔/满结局纪念馆）、导出《科学事实审校清单》给老师把关 | 课堂 5 分钟演示丝滑流畅；所有科学条目 100% 附权威引文 |
| **Phase 4：课后长期 Scaling** | 验证架构长期扩展能力 | 二周目「春季北归繁殖」包、第二季「斑尾塍鹬」包、可选 `RemoteHttpGateway`（含全服结局统计） | 仅新增 `data/packs/` 即可扩展全新主角与迁徙线 |

### 6.2 后端（A 同学）立即可开工的 5 项任务

1. **定稿共享契约（`shared/types/`）**：按第四章落地 `story.ts`、`rules.ts`、`persistence.ts`、`protocol.ts`，并与 B 同学对齐 `StoryModal`（多选项+金色直觉项+背面批注）和 `EndingOverlay` 的组件契约。
2. **搭建数据校验与剧情图检验器（`tools/`）**：先写出 `validate-data.ts`、`validate-story-graph.ts` 和 `lint-ornithology.ts`，让 C 同学每写完一站剧情和一批题目就能立刻自检“有没有死链、有没有科学硬伤”。
3. **实现核心剧情与生态后端（`backend/`）**：优先实现 `RuleRegistry + ConditionEvaluator + EffectExecutor` → `StoryGraphEngine + QuestTracker + EndingResolver` → `QuizService`（含点亮 `InsightTag`）→ `RunState / MetaSaveState` 双层存档。
4. **编写真实前三站分支试跑剧本（`data/packs/sbs-eaaf-south/`）**：用可运行的 3 站分岔 + 1 条隐藏任务 + 4 个结局（含 2 个平安/特殊结局、2 个感人离别结局）打通端到端测试。
5. **对接现有 `ui-kit` 五屏（`frontend/`）**：以轻量 SPA 接管 `ui-kit/screens/_app.js`，让整个多分支、多结局的故事在网页里真正流动起来。
