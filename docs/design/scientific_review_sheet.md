# 《小勺，一路向南》鸟类学科学内容审查总表

> 本文档由 `scripts/export-review.ts` 自动从 `src/data/` 权威数据包导出，便于课程教师审阅所有核心数据、分类学命名、科普文案与 T1–T3 参考文献。

## 1. 全局锁定科学事实常量（`facts.json`）

| 键名 | 权威口径 | 数据年份 | 对应引文 |
| :--- | :--- | :---: | :--- |
| `sbs_mature_pop` | 约 443 只成熟个体（95% 置信区间 331–554 只，2024 年标志重捕估算均值） | 2024 | `green_pop_2021` |
| `sbs_oneway_km` | 单程约 8,000 公里（每年往返约 16,000 公里） | 2025 | `botw_sbs_2025` |
| `sbs_female_mass` | 雌鸟平均约 34 克，略重于雄鸟的约 29.5 克（反向体型二态） | 2025 | `botw_sbs_2025` |
| `sbs_tiaozini_molt_days` | 约 72 天（成鸟多自 8 月初在条子泥/如东完成初级飞羽全换羽） | 2019 | `chang_molt_2019` |
| `sbs_headstart_fledge_days` | 约 17 日龄（自然离巢日龄放归的幼鸟首年存活率更高） | 2022 | `clark_headstart_2022` |
| `btg_nonstop_record` | 13,560 公里、约 11 天 1 小时（2022 年 10 月，编号 234684，阿拉斯加至塔斯马尼亚） | 2022 | `gwr_btg_2022` |

## 2. 物种分类与生态档案（`birds.json` × `taxonomy.json`）

| 编号 | 中文名 | 拉丁学名 | IUCN | 食性标签 | 核心辨识与冷知识 | 引文 |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| No.01 | 勺嘴鹬 | *Calidris pygmaea* | CR | tundra_insect_larvae, polychaete, crustacean, bivalve, intertidal_biofilm | 全球现存仅约 443 只成熟个体（95% 置信区间 331–554 只，2024 年标志重捕估算均值），每年沿东亚—澳大利西亚迁飞区迁徙单程约 8,000 公里（每年往返约 16,000 公里）。 | `botw_sbs_2025`, `green_pop_2021`, `ioc_zheng_2023` |
| No.02 | 红颈滨鹬 | *Calidris ruficollis* | NT | tundra_insect_larvae, crustacean, intertidal_biofilm | 观鸟者在滩涂找勺嘴鹬时，往往要先在成百上千只红颈滨鹬里逐一盯紧嘴巴尖！ | `ioc_zheng_2023`, `botw_sbs_2025` |
| No.03 | 黑腹滨鹬 | *Calidris alpina* | LC | tundra_insect_larvae, polychaete, bivalve, intertidal_biofilm | 它细长略下弯的喙尖同样密布赫布斯特小体，擅长像缝纫机一样在软泥里快速探食。 | `ioc_zheng_2023`, `herbst_biofilm_2012` |
| No.04 | 长尾贼鸥 | *Stercorarius longicaudus* | LC | tundra_insect_larvae | 长尾贼鸥与北极狐是楚科奇勺嘴鹬繁殖期最主要的自然天敌，直接催生了人工孵育保育计划。 | `ioc_zheng_2023`, `clark_headstart_2022` |
| No.05 | 斑尾塍鹬 | *Limosa lapponica* | NT | polychaete, bivalve, crustacean | 导师老塍的真实原型！2022 年编号 234684 的幼鸟创下13,560 公里、约 11 天 1 小时（2022 年 10 月，编号 234684，阿拉斯加至塔斯马尼亚）的世界纪录。 | `gwr_btg_2022`, `ioc_zheng_2023` |
| No.06 | 大滨鹬 | *Calidris tenuirostris* | EN | bivalve, polychaete | 大滨鹬喜欢把整颗小贝壳吞下，靠极其发达的肌胃把贝壳碾碎消化！ | `ioc_zheng_2023`, `sakhalin_wader_2020` |

## 3. 站点风物与交互短片（`places.json`）

### LOC-01 · 楚科奇苔原（Meinypilgyno, Chukotka）
- 定位：北纬 62.5° · 极地苔原起点（坐标 62.5°N, 177°E）
- 引文：`botw_sbs_2025`（繁殖地分布、体重性二态与生活史）；`eaafp_sbs_plan_2025`（楚科奇核心繁殖区保护行动）；`green_pop_2021`（443 成熟个体估算口径）
  - [map] **北纬 62.5° · 世界的东北尽头**：这里是俄罗斯楚科奇半岛梅内皮尔吉诺沿岸苔原，全球已知最集中的勺嘴鹬野生繁殖区。极昼正在退去，一场单程约 8,000 公里（每年往返约 16,000 公里）的漫长远行即将从这里起飞。
  - [nature] **短暂丰饶的极地浅水洼**：融雪灌满砾石滩旁的浅水洼，摇蚊幼虫与小型甲壳在冰凉浅水里悄悄苏醒。趁着冻土再次冰封前，每只小勺都要抓紧用小黑勺攒足第一桶体脂。
  - [culture] **苔原木屋与守护者营地**：世代与白令海和驯鹿相伴的楚科奇原住民，如今正与国际科考队并肩守护这片繁殖地——拴好散养村犬、记录巢址、为小鸟戴上跨越国界的彩色脚旗。
  - [birds] **北极苔原邻居谱**：全球勺嘴鹬仅存约 443 只成熟个体（95% 置信区间 331–554 只，2024 年标志重捕估算均值）。启程之前，你的身边还聚着红颈滨鹬、黑腹滨鹬等极地邻居，以及盘旋高空的掠食者长尾贼鸥。

### SUB-S6 · Headstarting 孵育营地外围（Headstarting Camp Outskirts）
- 定位：楚科奇保育微场景 · 白旗的生命接力（坐标 62.52°N, 177.04°E）
- 引文：`clark_headstart_2022`（人工孵育 17 日龄最佳放飞与补窝机制）；`eaafp_flag_protocol`（白色脚旗专用于 Headstarting 个体）
  - [nature] **防风白布下的极地育婴室**：几顶防风帐篷围出一片半自然苔原浅水池，细密的顶网替刚刚破壳的幼雏挡住了北极狐与长尾贼鸥。
  - [culture] **17 日龄的科学放飞窗口**：研究发现，在约约 17 日龄（自然离巢日龄放归的幼鸟首年存活率更高）（恰逢自然离巢学飞日龄）打开网笼放飞的幼鸟，比圈养过久的个体拥有更高的首年野外存活率。
  - [birds] **白色脚旗的暗号**：每一只从这里毕业的小勺，脚踝上都会戴着一枚醒目的白色脚旗——那是它们与亮绿野生同族在八千里外彼此相认的密码。

### LOC-03 · 鸭绿江口湿地（Yalu Jiang Estuary）
- 定位：北纬 39.8° · 下一站（黄海鸟浪加油站）（坐标 39.8°N, 124.1°E）
- 引文：`gwr_btg_2022`（黄海鸭绿江口与斑尾塍鹬补给）

### LOC-13 · 萨哈林岛雾岸（Sakhalin Lagoons）
- 定位：北纬 52.9° · 高纬偏航支线（油气海岸雾海）（坐标 52.9°N, 143.2°E）
- 引文：`sakhalin_wader_2020`（萨哈林奥多普图/柴沃泻湖停歇与油气威胁）

## 4. 剧情科普脚注与知识卡片（`stories`）

### st1_m1_forage · 【主 1-1】极地浅水的最后一餐
- **学术脚注**：勺嘴鹬成鸟体重仅约 29.5–34 克（雌鸟平均约 34 克，略重于雄鸟的约 29.5 克（反向体型二态）），长途跨海前必须依赖苔原与潮间带无脊椎动物及泥表生物膜迅速增脂。其铲状喙尖密集分布赫布斯特小体（Herbst corpuscles），能在浑水中靠触觉横扫探测猎物。
- **科普结论**：勺嘴鹬靠喙尖触觉感受器在浅水左右横扫觅食，迁徙前须大量增脂。
- **公众行动**：保护浅水湿地与泥滩底栖生物，拒绝向河口滩涂倾倒垃圾。
- **引文**：`herbst_biofilm_2012`, `botw_sbs_2025`

### st1_m2_banding · 【主 1-2】脚踝上的亮绿记号
- **学术脚注**：遵循 EAAFP 勺嘴鹬色标协议：亮绿色刻字两位码脚旗专用于楚科奇繁殖地野生个体（如传奇雄鸟 Lime 01），白色脚旗专用于 Headstarting 人工孵育放归个体。环志几乎不增加飞行负担，却是拼出全球种群估算（约 443 只成熟个体（95% 置信区间 331–554 只，2024 年标志重捕估算均值））与保护区规划的关键依据。
- **科普结论**：彩色刻字脚旗是候鸟的国际身份证，亮绿=楚科奇野生、白=人工孵育。
- **公众行动**：野外拍到带脚旗的水鸟，可向中国观鸟记录中心或 EAAFP 上报目击记录。
- **引文**：`eaafp_flag_protocol`, `green_pop_2021`

### st1_m3_wind_depart · 【主 1-3】白令海起风前夜的抉择
- **学术脚注**：候鸟迁徙高度依赖天气系统与顺风（tailwind）节能。成鸟凭地理记忆与经验选择最佳起飞窗口；当年幼鸟缺乏老鸟带路，仅凭先天矢量导航（clock-and-compass）启程，遇逆风或海雾时极易偏航至萨哈林岛或日本外围海岸。
- **科普结论**：候鸟会主动等待顺风气流节能起飞，大群混飞可显著降低迷航与捕食风险。
- **公众行动**：支持沿海迁徙通道上的连续停歇地保护，而非只守孤立一隅。
- **引文**：`botw_sbs_2025`, `sakhalin_wader_2020`

### st1_b1_camp_glimpse · 【支 1-A】远方白布围笼里的细碎啾鸣
- **学术脚注**：在楚科奇梅内皮尔吉诺，由 WWT 与 Birds Russia 等机构联合开展的 Headstarting（人工孵育放归）项目已成功放归逾百只佩戴白色脚旗的勺嘴鹬幼鸟，并多次在条子泥、泰国湾与莫塔马湾被重新目击甚至返回楚科奇成功繁殖。
- **引文**：`clark_headstart_2022`, `eaafp_flag_protocol`

### st1_b2_identity_echo · 【支 1-B】启程前的回望：每个身份的牵挂
- **学术脚注**：勺嘴鹬雌雄在繁殖季分工互补：雌鸟在产下 4 枚卵并轮班孵卵后，于雏鸟出壳约 5 天后率先启程南迁以恢复体能；雄鸟留守育雏 15–20 天后晚 2–3 周启程；当年幼鸟则无亲鸟领路、在更晚的 8 月下旬独自凭遗传本能飞向未知的南方。
- **引文**：`botw_sbs_2025`

### sub_s6_abai_meet · 【微景 S6-1】隔网相望的白色脚旗
- **学术脚注**：人工孵育放归（Headstarting）通过提高卵和早成雏期的存活率来为极危种群“输血”。野外观察证实，白旗人工孵育个体能够顺利融入野生种群、一起南迁越冬并在成年后配对繁殖。
- **科普结论**：白旗 Headstarting 人工孵育个体与野生个体共享同一条迁飞走廊。
- **公众行动**：关注并支持湿地保护公益科普，让人类善意成为极危物种的托底力量。
- **引文**：`clark_headstart_2022`, `eaafp_flag_protocol`

### sub_s6_fledge_lesson · 【微景 S6-2】17 日龄：推开面向极昼天空的网门
- **学术脚注**：Clark et al. (2022) 对 Headstarting 放归存活率的评估表明，接近自然离巢日龄（约 17 天）放归的幼鸟在野外觅食适应与首年存活表现显著优于延迟放归个体。
- **引文**：`clark_headstart_2022`

### st2_preview_arrival · 已平安飞抵第 2 站 · 辽宁鸭绿江口（第一站试玩通关！）
- **学术脚注**：辽宁丹东鸭绿江口湿地是黄海北部核心停歇地，每年春秋支撑逾十万只斑尾塍鹬与大滨鹬补充迁徙能量（后续章节将在此展开鸟浪闪避 GAME-03、赶海潮隙 GAME-04 与黄海多向分岔）。
- **引文**：`gwr_btg_2022`, `eaafp_sbs_plan_2025`

### st_s9_preview_arrival · 浓雾偏航：落入支线 S9 · 俄罗斯萨哈林岛雾岸！
- **学术脚注**：卫星追踪证实，萨哈林岛东北海岸奥多普图与柴沃泻湖是勺嘴鹬与濒危小青脚鹬的重要停歇地，但毗邻近海油气开发带，存在工业干扰与海洋溢油污染风险（IUCN 9.2）。
- **引文**：`sakhalin_wader_2020`

## 5. 老塍小课堂题库核查（`quizzes`）

- **q_s1_01（形态与触觉觅食）**：关于勺嘴鹬（Calidris pygmaea）独特的勺形喙，以下哪项表述最科学严谨？
  - 正确答案：**A**；解析：黑脸琵鹭（鹮科）和琵嘴鸭（鸭科）也具勺状喙，因此勺嘴鹬是唯一具铲状喙的鹬科鸟类；而且刚破壳的早成雏鸟就天生自带迷你勺形喙，喙尖密布赫布斯特小体用于浅水触觉扫食。
  - 引文：`herbst_biofilm_2012`, `botw_sbs_2025`
- **q_s1_02（迁徙风场与导航）**：候鸟在楚科奇苔原启程南迁前，为什么常常会等待特定天气系统再集体起飞？
  - 正确答案：**B**；解析：跨海长途迁徙能耗极大，候鸟会敏锐感知气压与风向，优先选择顺风窗口起飞；集结混群还能通过稀释效应降低游隼等天敌捕食风险。
  - 引文：`botw_sbs_2025`, `eaafp_sbs_plan_2025`
- **q_s1_03（环志脚旗与保育）**：按照 EAAFP 勺嘴鹬色标协议，在楚科奇繁殖地佩戴「亮绿色脚旗」与「白色脚旗」分别代表什么个体？
  - 正确答案：**B**；解析：EAAFP 脚旗颜色与环志地/保育来源严格对应：亮绿=楚科奇野生，白=Headstarting 人工孵育，黄=停歇地，橙=越冬地，刻有两位字母数字编码供远程望远镜读号。
  - 引文：`eaafp_flag_protocol`, `clark_headstart_2022`
- **q_s1_04（性二态与育雏分工）**：以下关于勺嘴鹬雌鸟、雄鸟与当年幼鸟的生理与迁徙差异，哪一项是正确的？
  - 正确答案：**A**；解析：勺嘴鹬具反向体型二态（雌鸟平均约 34 克，略重于雄鸟的约 29.5 克（反向体型二态）），雌雄繁殖期同披锈红婚羽；雌鸟早迁恢复体能，雄鸟独担后期育雏，当年幼鸟则无亲鸟带路且首秋不进行初级飞羽全换羽。
  - 引文：`botw_sbs_2025`, `chang_molt_2019`
- **q_s1_05（迁飞距离与种群现状）**：判断：勺嘴鹬每年沿东亚—澳大利西亚迁飞区迁徙，从楚科奇繁殖地到东南亚越冬地单程约 8,000 公里（年往返约 16,000 公里）。
  - 正确答案：**正确**；解析：正确！很多非专业资料容易把单程 8,000 公里误写成往返 8,000 公里。体长仅约 15 厘米的小勺每年往返总航程约 16,000 公里，目前全球成熟个体估算仅约 443 只成熟个体（95% 置信区间 331–554 只，2024 年标志重捕估算均值）。
  - 引文：`botw_sbs_2025`, `green_pop_2021`
- **q_s1_06（人工孵育与补窝机制）**：楚科奇 Headstarting 项目在繁殖早期安全收集高危窝卵人工孵育，为什么能令野外亲鸟当季繁殖产出接近翻倍？
  - 正确答案：**B**；解析：野生勺嘴鹬早期失卵后具备自然补窝能力。科学家收集高危首窝卵进行恒温保护，同时亲鸟在野外再产第二窝，使单对亲鸟一个夏天的后代成活潜力显著倍增。
  - 引文：`clark_headstart_2022`

## 6. 参考文献清单（`citations.json`）

- `[T1] eaafp_sbs_plan_2025`：EAAFP Spoon-billed Sandpiper Task Force (2025). *International Single Species Action Plan for the Conservation of the Spoon-billed Sandpiper (Calidris pygmaea) 2025–2035*. East Asian–Australasian Flyway Partnership (EAAFP). https://www.eaaflyway.net/
- `[T1] botw_sbs_2025`：Zöckler, C. & Chowdhury, S. U. (2025). *Spoon-billed Sandpiper (Calidris pygmaea), version 2.0*. Birds of the World, Cornell Lab of Ornithology. https://birdsoftheworld.org/
- `[T2] green_pop_2021`：Green, R. E., Syroechkovskiy, E. E., Anderson, G. Q. A., et al. (2021). *New estimates of the size and trend of the world population of the Spoon-billed Sandpiper using three independent statistical models*. Wader Study / Cambridge (updated 2024 global mature estimate ~443, 95% CI 331–554).
- `[T1] eaafp_flag_protocol`：EAAFP Shorebird Working Group & SBS Task Force (2023). *Leg Flagging Protocol for Spoon-billed Sandpiper in the East Asian–Australasian Flyway*. EAAFP.
- `[T2] clark_headstart_2022`：Clark, N. A., Pain, D. J., Green, R. E., et al. (2022). *Headstarting the Critically Endangered Spoon-billed Sandpiper: post-release survival and replacement clutch productivity*. WWT / Bird Conservation International.
- `[T2] herbst_biofilm_2012`：Kuwae, T., Miyoshi, E., Hosokawa, S., et al. / Elner, R. W., et al. (2012). *Variable and complex food web structures revealed by exploring missing trophic links between birds and biofilm; mechanoreceptors (Herbst corpuscles) in calidrid bills*. Ecology Letters / Functional Morphology.
- `[T2] chang_molt_2019`：Chang, Q., Anderson, G. Q. A., Brides, K., et al. (2019). *A high proportion of the world population of the Spoon-billed Sandpiper occurs at Tiaozini, China, during the post-breeding moult*. Wader Study, 126(3).
- `[T1] ioc_zheng_2023`：郑光美（主编） / IOC World Bird List v14 (2023). *中国鸟类分类与分布名录（第四版）*. 科学出版社 / International Ornithologists' Union.
- `[T2] sakhalin_wader_2020`：Tomkovich, P. S., Tiunov, I. M., et al. (2020). *Staging of Spoon-billed Sandpiper and Nordmann's Greenshank on northern Sakhalin lagoons and oil-gas disturbance risks*. Wader Study / Arctic Council CAFF.
- `[T3] gwr_btg_2022`：USGS / Max Planck / Pukorokoro Miranda Naturalists' Trust (2022). *Bar-tailed Godwit (tag 234684 / B6) non-stop flight record of 13,560 km in 11 days 1 hour from Alaska to Tasmania*. Guinness World Records / USGS Tracking Archive.
