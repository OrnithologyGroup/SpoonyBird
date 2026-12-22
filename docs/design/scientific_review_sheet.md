# 《小勺，一路向南》鸟类学科学内容审查总表

> 本文档由 `scripts/export-review.ts` 自动从 `src/data/` 权威数据包导出，便于课程教师审阅所有核心数据、分类学命名、科普文案与 T1–T3 参考文献。

## 1. 全局锁定科学事实常量（`facts.json`）

| 键名 | 权威口径 | 数据年份 | 对应引文 |
| :--- | :--- | :---: | :--- |
| `sbs_mature_pop` | 多年调查估计，繁殖季末全球平均约有 443 只成熟勺嘴鹬，95% 置信区间为 331–554 只 | 2024 | `green_pop_2021` |
| `sbs_oneway_km` | 单程约 8,000 公里（每年往返约 16,000 公里） | 2025 | `botw_sbs_2025` |
| `sbs_female_mass` | 雌鸟平均约 34 克，略重于雄鸟的约 29.5 克（反向体型二态） | 2025 | `botw_sbs_2025` |
| `sbs_tiaozini_molt_days` | 江苏沿海的成年勺嘴鹬更换初级飞羽约需 72 天 | 2020 | `yang_moult` |
| `sbs_headstart_release_age` | 研究人员追踪了一群在 18–30 日龄放归的幼鸟。较早放归的幼鸟中，活到一岁的比例更高。 | 2022 | `clark_headstart_2022` |
| `sbs_mottama` | 莫塔马湾是勺嘴鹬的重要越冬地，北部湿地于 2017 年列入国际重要湿地名录 | 2017 | `mottama` |
| `btg_nonstop_record` | 13,560 公里、约 11 天 1 小时（2022 年 10 月，编号 234684，阿拉斯加至塔斯马尼亚） | 2022 | `gwr_btg_2022` |

## 2. 物种分类与生态档案（`birds.json` × `taxonomy.json`）

| 编号 | 中文名 | 拉丁学名 | IUCN | 食性标签 | 核心辨识与冷知识 | 引文 |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| No.01 | 勺嘴鹬 | *Calidris pygmaea* | CR | tundra_insect_larvae, polychaete, crustacean, bivalve, intertidal_biofilm | 多年调查显示，繁殖季末全球平均约有 443 只成熟勺嘴鹬。勺嘴鹬沿东亚—澳大利西亚迁飞区南迁，单程约 8,000 公里。 | `botw_sbs_2025`, `green_pop_2021`, `ioc_zheng_2023` |
| No.02 | 红颈滨鹬 | *Calidris ruficollis* | NT | tundra_insect_larvae, crustacean, intertidal_biofilm | 观鸟者在滩涂找勺嘴鹬时，往往要先在成百上千只红颈滨鹬里逐一盯紧嘴巴尖！ | `ioc_zheng_2023`, `botw_sbs_2025` |
| No.03 | 黑腹滨鹬 | *Calidris alpina* | LC | tundra_insect_larvae, polychaete, bivalve, intertidal_biofilm | 它细长略下弯的喙尖同样密布赫布斯特小体，擅长像缝纫机一样在软泥里快速探食。 | `ioc_zheng_2023`, `herbst_biofilm_2012` |
| No.04 | 长尾贼鸥 | *Stercorarius longicaudus* | LC | tundra_insect_larvae | 在楚科奇的苔原上，长尾贼鸥会捕食小型涉禽的雏鸟。 | `ioc_zheng_2023`, `clark_headstart_2022` |
| No.05 | 斑尾塍鹬 | *Limosa lapponica* | NT | polychaete, bivalve, crustacean | 老塍的原型是斑尾塍鹬。2022 年 10 月，编号 234684 的幼鸟从阿拉斯加直飞塔斯马尼亚，连续飞行13,560 公里，用时约 11 天 1 小时。 | `gwr_btg_2022`, `ioc_zheng_2023` |
| No.06 | 大滨鹬 | *Calidris tenuirostris* | EN | bivalve, polychaete | 大滨鹬喜欢把整颗小贝壳吞下，靠极其发达的肌胃把贝壳碾碎消化！ | `ioc_zheng_2023`, `sakhalin_wader_2020` |
| No.07 | 黑脸琵鹭 | *Platalea minor* | VU | small_fish, crustacean | 两把勺子分属不同的科。黑脸琵鹭是鹮科的大个子，勺嘴鹬是鹬科的小个子。 | `bfs`, `bfs_status`, `ioc_zheng_2023` |
| No.08 | 半蹼鹬 | *Limnodromus semipalmatus* | NT | marine_invertebrates | 半蹼鹬把长喙反复插进泥里，像一台忙个不停的缝纫机。 | `ioc_zheng_2023`, `hk_dowitcher`, `thai_salt` |
| No.09 | 弯嘴滨鹬 | *Calidris ferruginea* | VU | marine_invertebrates | 弯嘴滨鹬飞起来时，白腰在灰色的背和尾巴之间闪了一下。 | `ioc_zheng_2023`, `hk_curlew`, `thai_salt` |
| No.10 | 铁嘴沙鸻 | *Anarhynchus leschenaultii* | LC | marine_invertebrates | 铁嘴沙鸻会突然停下来盯住泥面，再向前啄一口。 | `ioc_zheng_2023`, `hk_plover`, `thai_salt` |

## 3. 站点风物与交互短片（`places.json`）

### LOC-01 · 楚科奇苔原（Meinypilgyno, Chukotka）
- 定位：北纬 62.5° · 极地苔原起点（坐标 62.5°N, 177°E）
- 引文：`botw_sbs_2025`（繁殖地分布、体重性二态与生活史）；`eaafp_sbs_plan_2025`（楚科奇核心繁殖区保护行动）；`loktionov_headstart_2023`（人工孵育与补窝）；`green_pop_2021`（全球成熟个体数量的多年估计）
  - [map] **北纬 62.5° · 世界的东北尽头**：你是小勺，一只勺嘴鹬。这里是俄罗斯楚科奇的梅内皮尔吉诺。夏天快结束了，你将从这里出发，踏上单程约 8,000 公里的南迁之旅。
    - **勺嘴鹬喜欢什么样的繁殖地？**：沿海的砂砾地和低矮的植被适合筑巢，附近的浅水洼还能让刚出壳的雏鸟找虫吃。
  - [nature] **浅水洼里的午餐**：融雪灌满了浅水洼。摇蚊幼虫和小小的甲壳动物藏在水底，正好让你饱餐一顿。
    - **勺嘴鹬怎么在浑水里找虫？**：勺嘴鹬把宽扁的喙尖探进浅水，左右扫动。哪怕水很浑，也能靠触觉找到小虫。
  - [culture] **苔原木屋与守护者营地**：白色帐篷旁，村民和科研人员正一起守护这片繁殖地。他们记录巢址，给勺嘴鹬戴上彩色脚旗。
    - **为什么把鸟蛋带到营地？**：研究人员把部分首窝卵带到营地孵育。繁殖季还早，留在苔原上的亲鸟有机会再下一窝蛋。
  - [birds] **北极苔原邻居谱**：多年调查显示，繁殖季末全球平均约有 443 只成熟勺嘴鹬。红颈滨鹬和黑腹滨鹬就在你身边。瞧，谁的脖子还是红的？
    - **最容易混淆的苔原近亲**：红颈滨鹬也有锈红的头颈。看喙尖就能分清，红颈滨鹬的喙尖细，勺嘴鹬的喙尖宽扁。

### SUB-S6 · 孵育营地（Headstarting Camp Outskirts）
- 定位：楚科奇 · 白旗幼鸟的家（坐标 62.52°N, 177.04°E）
- 引文：`clark_headstart_2022`（放归日龄与幼鸟存活率）；`eaafp_flag_protocol`（白色脚旗专用于 Headstarting 个体）
  - [nature] **苔原上的育婴室**：几顶防风帐篷围出一片半自然苔原浅水池，细密的顶网替刚刚破壳的幼雏挡住了北极狐与长尾贼鸥。
  - [culture] **什么时候放飞？**：营地的幼鸟正迎风练习扇动翅膀。等它们能飞了，研究人员就会打开放飞门。
  - [birds] **白色脚旗的暗号**：营地放归的勺嘴鹬戴着白色脚旗。哪怕远隔千里，观鸟者也能从编号认出它们。

### LOC-03 · 鸭绿江口湿地（Yalu Jiang Estuary）
- 定位：辽宁 · 黄海北岸（坐标 39.8°N, 124.1°E）
- 引文：`lime01`；`yalu_benthos`；`waves`；`eaafp_sbs_plan_2025`；`disturbance`
  - [map] **黄海的第一口饭**：脚下的河水分成一棵大树，细枝一直伸进海里。滨滨落在最细的一枝上。
    - **会流动的树枝**：潮水进退，在软泥上冲出弯曲的水道。退潮后，细沟里还有浅水。
  - [nature] **泥里藏着什么**：大滨鹬滨滨一口吞下一只小贝。你也把喙尖探进了泥里。
    - **泥滩上的粮仓**：鸭绿江口的大滨鹬和斑尾塍鹬会利用泥滩里的双壳贝类。
  - [culture] **岸上的脚步**：鞋印在这里转了个弯。一个提桶的人停下脚，绕开了歇息的鸟群。
    - **多飞一次，少吃一会儿**：惊飞要消耗能量，还会打断进食。远远绕行，留给鸟群一片安静的滩。
  - [birds] **天上起了浪**：一大片灰翅膀突然翻成雪白，又同时变暗。老塍说，跟着大家转弯！
    - **一明一暗的秘密**：许多滨鹬背暗腹白。整群一起转弯时，露出的羽色也跟着变了。老塍还记得，南边有人年年找一面亮绿的「01」。

### LOC-06 · 条子泥（Tiaozini）
- 定位：江苏 · 东台（坐标 32.7°N, 120.9°E）
- 引文：`lime01`；`roost_720`；`chang_molt_2019`；`grass`；`yang_moult`
  - [map] **海上的金扇子**：江苏东台，条子泥。潮水沿着沙脊涌来，刚刚落脚的小岛只剩一圈细边。
    - **两张不同的地图**：低潮露出的滩面可以找食物，高潮时还需要水面以上的地方歇脚。
  - [nature] **草丛里的小路**：草叶密得连翅膀也张不开。远处，一条湿亮的泥路从草丛间穿过。
    - **留一片光滩**：互花米草扩张会占据开阔泥滩。清除入侵植物，有助于恢复鸻鹬取食的空间。
  - [culture] **岸边的数字**：堤内有一片浅水小岛。木牌上写着三个数字，720。
    - **720 亩的落脚地**：这里由鱼塘改造而来。调节水深，留下浅水和裸地，涨潮时鸟群也有地方休息。
  - [birds] **一根旧飞羽**：风把一根旧羽毛送到脚边。老塍说，有些伙伴要在这里停很久。
    - **一片片换新**：在江苏沿海，成年勺嘴鹬更换初级飞羽需要约 72 天。当年幼鸟首秋保留初级飞羽。亮绿「01」曾在江苏如东换羽。

### SUB-S4 · 720 高地（High-tide roost）
- 定位：涨潮时的庇护岛（坐标 32.7°N, 120.9°E）
- 引文：`roost_720`；`chang_molt_2019`

### LOC-07 · 雷州半岛（Leizhou Peninsula）
- 定位：广东 · 雷州半岛（坐标 21.2°N, 110.4°E）
- 引文：`leizhou`；`bfs`；`lights`；`ioc_zheng_2023`
  - [map] **海岸向南拐**：越过一串闪亮的港湾，脚下是广东雷州半岛。天边还有更南的海。
    - **可以留下的海湾**：调查人员在雷州半岛的潮间带记录到越冬的勺嘴鹬。
  - [nature] **树根外的餐桌**：红树林边，潮水把一条小鱼送进浅沟。一把长长的黑勺从水面扫过。
    - **各有各的食谱**：黑脸琵鹭会扫取小鱼和小虾。勺嘴鹬在旁边的泥面找小型无脊椎动物。
  - [culture] **一盏盏暗下去**：楼窗里的灯陆续熄了。夜空又深了一些，鸟群飞过屋顶。
    - **给夜行的翅膀留路**：夜间灯光会干扰迁徙鸟类。迁徙季关掉不必要的灯光，能降低鸟撞风险。
  - [birds] **一大一小两把勺**：白色的大鸟站在浅水里，把黑脸埋进翅膀。它也长着一把勺子！
    - **喙形相似，亲缘不同**：黑脸琵鹭属于鹮科，勺嘴鹬属于鹬科。两种鸟都用宽扁的喙尖在浅水找食物。

### SUB-S5 · 救护站窗台（Rescue centre）
- 定位：专业救护中心（坐标 21.2°N, 110.4°E）
- 引文：`lights`；`rescue`

### LOC-13 · 萨哈林岛雾岸（Sakhalin Lagoons）
- 定位：北纬 52.9° · 雾中的油气海岸（坐标 52.9°N, 143.2°E）
- 引文：`sakhalin_wader_2020`（萨哈林奥多普图/柴沃泻湖停歇与油气威胁）

### LOC-08 · 泰国湾盐田（Pak Thale）
- 定位：泰国 · 佩差汶里（坐标 13.1°N, 100.1°E）
- 引文：`thai_salt`；`pak_thale`
  - [map] **海水被分成小格**：你飞到泰国湾内湾。海岸边，一条条窄堤把天空切成了碎片。
    - **海水怎么上了岸？**：盐农把海水引进一格格池塘，等阳光和风带走水分。
  - [nature] **浅浅一层水**：你的脚刚踩到泥底，水面就荡起一圈红点。
    - **短腿也能站稳**：水深不同，能来觅食的鸟也不同。浅池给短腿的小型鸻鹬留出了落脚处。
  - [culture] **堤上的白山**：木耙推过池底，亮晶晶的盐粒在堤上堆成一座座小山。
    - **盐田也是湿地**：泰国湾的传统盐田为迁徙水鸟提供了觅食和休息的地方。
  - [birds] **三种吃法**：长嘴的低头探泥，弯嘴的沿水边走，还有一只跑跑停停。
    - **跟着谁找吃的？**：半蹼鹬把长喙探进泥里，弯嘴滨鹬的喙尖朝下，铁嘴沙鸻快跑几步就停下来啄食。

### LOC-09 · 莫塔马湾（Gulf of Mottama）
- 定位：缅甸 · 潮汐河口（坐标 16.9°N, 97°E）
- 引文：`mudflats`；`mottama`；`patrol`；`lime01`
  - [map] **海水变成了茶色**：绕过最后一道山脊，河流在你脚下摊开。远处有人划着一条小船。
    - **莫塔马湾**：莫塔马湾是勺嘴鹬的重要越冬地，北部湿地于 2017 年列入国际重要湿地名录。
  - [nature] **会搬家的沙洲**：浪头滚过来，刚才那条小路没了。退潮时，另一片新泥滩露出了水面。
    - **谁在搬运泥沙？**：强劲的潮流不断搬运泥沙，潮沟和沙洲的位置也随之改变。
  - [culture] **船头的望远镜**：阿敏把船靠到滩边。他举起望远镜，一寸寸看过芦苇旁的泥滩。
    - **岸边的守望者**：当地社区参与巡护和水鸟调查。熟悉潮沟的人知道该去哪里找鸟。
  - [birds] **一片小勺子**：你叫了一声。泥滩上十几颗小脑袋同时抬了起来。
    - **又见同伴**：潮水退去，泥里的小型无脊椎动物吸引了成群的水鸟。

## 4. 剧情科普脚注与知识卡片（`stories`）

### st1_m1_forage · 浅水洼里的午餐
- **学术脚注**：勺嘴鹬的喙尖对触碰很敏感。它把喙探进浅水里左右扫动，摸到虫虾就能一口叼住。
- **科普结论**：勺嘴鹬靠喙尖触觉感受器在浅水左右横扫觅食，迁徙前须大量增脂。
- **公众行动**：岸边的人把垃圾带走，浅滩里的虫虾就多一份保障。
- **引文**：`herbst_biofilm_2012`, `botw_sbs_2025`

### st1_m2_banding · 一枚小小的脚旗
- **学术脚注**：在楚科奇，研究人员给野生勺嘴鹬戴亮绿脚旗，给人工孵育后放归的幼鸟戴白旗。观鸟者读出编号，就能认出同一只鸟。
- **科普结论**：在楚科奇，研究人员用亮绿脚旗标记野生勺嘴鹬，用白旗标记人工孵育后放归的勺嘴鹬。
- **公众行动**：观鸟人拍到带脚旗的水鸟，可向中国观鸟记录中心或 EAAFP 上报目击记录。
- **引文**：`eaafp_flag_protocol`, `green_pop_2021`

### st1_m3_wind_depart · 海上起雾了
- **学术脚注**：顺风能让候鸟飞得更省力。第一次南迁的勺嘴鹬天生就有方向感，还得在旅途中慢慢认路。
- **科普结论**：等到顺风再启程，跨海时能省下体力。
- **公众行动**：沿海各地共同保护滩涂，候鸟才能一路找到歇脚处。
- **引文**：`botw_sbs_2025`, `sakhalin_wader_2020`

### st1_b1_camp_glimpse · 围笼里的啾啾声
- **学术脚注**：白旗勺嘴鹬在楚科奇的营地里长大。研究人员曾在几千公里外的越冬地认出它们。
- **引文**：`loktionov_headstart_2023`, `eaafp_flag_protocol`

### st1_b2_identity_echo · 回望苔原
- **学术脚注**：勺嘴鹬一窝通常有 4 枚蛋，爸妈轮流孵。雏鸟出壳约 5 天后，妈妈先南迁，爸爸再独自照顾它们 15–20 天。等幼鸟第一次南飞时，爸妈都已启程。
- **引文**：`botw_sbs_2025`

### sub_s6_abai_meet · 白色脚旗
- **学术脚注**：人工孵育的幼鸟放归后，也能和野生伙伴一起南迁。有些长大后还回到楚科奇繁殖。
- **科普结论**：在楚科奇，研究人员用白色脚旗标记人工孵育后放归的勺嘴鹬。
- **公众行动**：繁殖季里，村民会协助研究人员守护巢区。
- **引文**：`loktionov_headstart_2023`, `eaafp_flag_protocol`

### sub_s6_fledge_lesson · 放飞日
- **学术脚注**：研究人员追踪了一群在 18–30 日龄放归的幼鸟。较早放归的幼鸟中，活到一岁的比例更高。
- **引文**：`clark_headstart_2022`

### st_s9_preview_arrival · 萨哈林岛的雾岸
- **学术脚注**：卫星追踪证实，萨哈林岛东北海岸奥多普图与柴沃泻湖是勺嘴鹬与濒危小青脚鹬的重要停歇地，但毗邻近海油气开发带，存在工业干扰与海洋溢油污染风险。
- **引文**：`sakhalin_wader_2020`

### yalu_meal · 潮沟里的早餐
- **学术脚注**：斑尾塍鹬的长喙能探入较深的泥层，勺嘴鹬擅长在浅水里左右扫食。
- **引文**：`yalu_benthos`, `botw_sbs_2025`

### yalu_flock · 云里有一双眼睛
- **学术脚注**：鸻鹬群同步转向，游隼就更难追踪其中的一只。
- **引文**：`waves`, `eaafp_sbs_plan_2025`, `falcon`

### yalu_tide · 脚步追着潮水走
- **学术脚注**：退潮露出觅食地。人走得太近，鸟群就得停下进食，飞到别处。
- **引文**：`yalu_benthos`, `eaafp_sbs_plan_2025`, `disturbance`

### tidal_flight · 最后一块干地
- **学术脚注**：涨潮时，开阔、少干扰的高潮位栖息地能让水鸟休息。
- **引文**：`roost_720`

### roost_land · 收起翅膀
- **学术脚注**：720 高地通过调节水深，为不同体型的水鸟保留落脚处。
- **引文**：`roost_720`

### roost_friend · 认一认脚旗
- **学术脚注**：观鸟人可以从远处读出旗号，认出曾在别处见过的个体。
- **引文**：`eaafp_flag_protocol`, `chang_molt_2019`

### roost_leave · 泥滩又露出来了
- **学术脚注**：潮间带的觅食地和高潮位的休息地，缺一不可。
- **引文**：`roost_720`

### grass_maze · 草墙里的缺口
- **学术脚注**：开阔的光滩是鸻鹬的重要觅食地。清除扩张的互花米草能帮助恢复这些生境。
- **引文**：`grass`

### feather · 风穿过翅膀
- **学术脚注**：江苏沿海成鸟更换初级飞羽需要约 72 天。当年幼鸟首秋保留初级飞羽。
- **引文**：`chang_molt_2019`, `botw_sbs_2025`, `yang_moult`

### mist_net · 晨雾里的细线
- **学术脚注**：路人发现捕鸟网，应远离网具并向当地主管部门报告。
- **引文**：`eaafp_sbs_plan_2025`, `net`

### night_flight · 窗里还有一片天
- **学术脚注**：迁徙季减少不必要的夜间照明，有助于降低候鸟撞上建筑的风险。
- **引文**：`lights`

### clinic · 纸箱上的小孔
- **学术脚注**：发现受伤野鸟的人应联系当地野生动物救护机构，避免自行喂食喂水。
- **引文**：`rescue`

### rest · 窗台上的光
- **学术脚注**：野鸟恢复飞行能力后，还要由救护人员评估能否放归。
- **引文**：`rescue`

### release · 打开的箱门
- **学术脚注**：放归前的康复训练和评估由专业救护机构完成。
- **引文**：`rescue`

### spoon · 谁的勺子更大
- **学术脚注**：黑脸琵鹭有长长的黑色扁喙，眼周也是黑色。勺嘴鹬的喙短得多，只有尖端明显变宽。
- **引文**：`bfs`, `ioc_zheng_2023`

### winter · 风还在往南吹
- **学术脚注**：雷州半岛是勺嘴鹬的越冬地之一。沿迁飞区继续南行，还有东南亚的海岸湿地。
- **引文**：`leizhou`

### salt_flat · 风从哪边来
- **学术脚注**：传统盐田里的浅水池能为小型水鸟提供觅食地。
- **引文**：`thai_salt`

### orange_flag · 橙旗下的脚印
- **学术脚注**：在勺嘴鹬的环志记录里，旗色和编号一起帮助人们辨认个体。阿泰的橙旗来自越冬地。
- **引文**：`eaafp_colour_protocol_2025`, `hk_dowitcher`, `hk_curlew`, `hk_plover`, `lime01`

### monsoon · 吹向西边的风
- **学术脚注**：沿途的浅池和泥滩让迁徙的水鸟有机会补充能量。
- **引文**：`thai_salt`

### mud_feast · 潮沟边的晚餐
- **学术脚注**：莫塔马湾潮沟边的浅水和软泥，是勺嘴鹬觅食的好地方。
- **引文**：`mudflats`, `lime01`

### alarm · 雾里有一张网
- **学术脚注**：潮滩上的捕鸟网会缠住水鸟。当地巡护员会沿着河口寻找并清理这些网。
- **引文**：`patrol`, `net`

### winter_home · 潮声里的最后一页
- **学术脚注**：一些年轻的勺嘴鹬会在南方度过第一个夏天。
- **引文**：`eaafp_sbs_plan_2025`, `patrol`, `lime01`

### tr_yalu_nature_birdwave · 途中日志 · 云下忽然开出一朵花
- **学术脚注**：鸻鹬类集群飞行时的同步转向会形成鸟浪。鸭绿江口等黄海潮间带湿地为长途迁徙的斑尾塍鹬、大滨鹬等提供关键补给。
- **科普结论**：集群飞行中的同步转向会形成鸟浪，黄海湿地支撑着迁徙补给。
- **公众行动**：观鸟人应保持距离，避免让无人机靠近鸟群。
- **引文**：`gwr_btg_2022`, `eaafp_sbs_plan_2025`

### tr_yalu_crisis_disturbance · 途中求助 · 潮线边突然响起脚步声
- **学术脚注**：迁徙停歇期的鸻鹬需要集中觅食和休息，反复惊飞会额外消耗能量。文明观鸟应保持距离，尤其不要为拍摄而追逐鸟群。
- **科普结论**：停歇期的反复惊飞会消耗候鸟宝贵的迁徙能量。
- **公众行动**：观鸟人可以借助望远镜看清脚旗，给鸟群留出退路。
- **引文**：`eaafp_sbs_plan_2025`

### tr_yalu_warm_oldchen · 途中来信 · 老塍留了一块干净石头
- **学术脚注**：潮水上涨会淹没低潮觅食滩面，鸻鹬会转移到高潮停歇地休息。安全、少干扰的高潮栖息地是潮间带湿地保护的重要组成部分。
- **科普结论**：高潮停歇地与低潮觅食滩共同构成鸻鹬不可缺少的停歇空间。
- **公众行动**：保护高潮栖息沙洲，减少赶海、车辆与犬只对休息鸟群的干扰。
- **引文**：`eaafp_sbs_plan_2025`, `ramsar_kooragang_2010`

### tr_yalu_mystery_feather_post · 彩蛋日志 · 一根羽毛寄来的天气预报
- **学术脚注**：羽毛具有保温、飞行和展示等功能。脱落单根绒羽是正常生活现象，不应把野外捡到的羽毛当作需要救助的幼鸟。
- **科普结论**：羽毛承担飞行、保温与展示等功能，自然脱落的羽毛不是求救信号。
- **公众行动**：路过的人可以拍下羽毛，把它留在原处。
- **引文**：`course_3_1`

### tr_sakhalin_nature_lagoon · 偏航日志 · 雾后藏着一口浅汤
- **学术脚注**：萨哈林岛北部泻湖为迁徙鸻鹬提供浅水与潮间带觅食环境，是部分勺嘴鹬及其他珍稀鸻鹬的停歇地。
- **科普结论**：萨哈林北部泻湖能为迁徙鸻鹬提供重要的浅水和潮间带觅食环境。
- **公众行动**：关注迁飞通道上规模较小却关键的停歇地，避免孤立保护。
- **引文**：`sakhalin_wader_2020`

### tr_sakhalin_crisis_oil · 途中求助 · 彩虹色水面不能碰
- **学术脚注**：油污会污染水鸟的羽毛和觅食环境，破坏羽毛防水与保温性能。发现疑似油污应远离并由专业人员处置，不应自行抓捕或清洗野鸟。
- **科普结论**：油污会损害水鸟羽毛的防水保温能力，也会污染觅食环境。
- **公众行动**：岸边居民发现油污后应通知管理部门，由专业人员处理。
- **引文**：`sakhalin_wader_2020`

### tr_sakhalin_warm_ranger · 雾岸回信 · 护林员的一盏小黄灯
- **学术脚注**：在油气开发邻近区域，长期巡护、减少干扰和及时环境监测有助于降低迁徙水鸟面临的风险。观察应以不接近、不驱赶为原则。
- **科普结论**：远距离巡护既能发现风险，也能避免观察本身成为新的惊扰。
- **公众行动**：巡护员从远处观察，记下鸟群落脚的位置。
- **引文**：`sakhalin_wader_2020`, `eaafp_sbs_plan_2025`

### tr_sakhalin_mystery_compass · 彩蛋日志 · 小黑勺不是指南针
- **学术脚注**：勺嘴鹬的铲状喙尖与机械感受有关，适合在浅水中触觉探测食物；导航依赖多种环境线索，并不存在“喙指南”这种功能。
- **科普结论**：勺形喙用于触觉觅食，不承担指南针功能；迁徙导航依靠多种环境线索。
- **公众行动**：观鸟人可以留意勺嘴鹬的喙尖，看看它怎样左右扫食。
- **引文**：`herbst_biofilm_2012`, `course_4_5`

## 5. 老塍小课堂题库核查（`quizzes`）

- **q_s1_01（形态与触觉觅食）**：勺嘴鹬的喙有什么特别之处？
  - 正确答案：**A**；解析：黑脸琵鹭和琵嘴鸭也有勺状喙，分别属于鹮科和鸭科。鹬科里只有勺嘴鹬有这样的喙。雏鸟一出壳就有小勺喙，能靠触觉在浅水找食。
  - 引文：`herbst_biofilm_2012`, `botw_sbs_2025`
- **q_s1_02（迁徙风场与导航）**：候鸟在楚科奇苔原启程南迁前，为什么常常会等待特定天气系统再集体起飞？
  - 正确答案：**B**；解析：顺风能推着候鸟向前飞。飞同样远的路，勺嘴鹬就能省下更多体脂。
  - 引文：`botw_sbs_2025`, `eaafp_sbs_plan_2025`
- **q_s1_03（环志脚旗与保育）**：在楚科奇的勺嘴鹬保育项目中，亮绿色和白色脚旗分别标记哪些鸟？
  - 正确答案：**B**；解析：在楚科奇，野生勺嘴鹬戴亮绿脚旗，人工孵育后放归的伙伴戴白旗。用望远镜读出编号，就能认出同一只鸟。
  - 引文：`eaafp_flag_protocol`, `loktionov_headstart_2023`
- **q_s1_04（性二态与育雏分工）**：以下关于勺嘴鹬雌鸟、雄鸟与当年幼鸟的生理与迁徙差异，哪一项是正确的？
  - 正确答案：**A**；解析：成鸟的平均体重为雌约 34g / 雄约 29.5g。雌雄都有锈红色的繁殖羽。雌鸟先南迁，雄鸟留下育雏。当年幼鸟第一次南迁时不换初级飞羽。
  - 引文：`botw_sbs_2025`, `chang_molt_2019`
- **q_s1_05（南迁有多远）**：判断：勺嘴鹬从楚科奇飞往东南亚越冬，单程约 8,000 公里，往返约 16,000 公里。
  - 正确答案：**正确**；解析：从楚科奇飞到东南亚，单程约 8,000 公里，再飞回繁殖地，全年往返约 16,000 公里。
  - 引文：`botw_sbs_2025`, `green_pop_2021`
- **q_s1_06（人工孵育与补窝机制）**：在繁殖季早期，研究人员把勺嘴鹬的首窝卵带去人工孵育。为什么这有机会让一对亲鸟养大更多后代？
  - 正确答案：**B**；解析：失去首窝卵后，有些勺嘴鹬会再产一窝，这叫补窝。这样，营地里和苔原上都可能有雏鸟长大。
  - 引文：`loktionov_headstart_2023`
- **q_s1_07（羽毛的起源）**：如果把羽毛送进“材料检测所”，最符合鸟类羽毛本质的报告是哪一份？
  - 正确答案：**A**；解析：羽毛是表皮的角质化衍生物，与爬行类鳞片具有同源关系，主要含 β 角蛋白。它既不是骨头，也不是肌肉。
  - 引文：`course_2_1`
- **q_s1_08（轻量骨骼）**：鸟类尾巴里那块叫“尾综骨”的结构，是怎样形成的？
  - 正确答案：**B**；解析：尾综骨由愈合的尾椎形成，是鸟类骨骼愈合、精简并适应飞行的一例。
  - 引文：`course_2_1`
- **q_s1_09（飞行重心）**：许多鸟类的肌腹靠近躯体中心，再用长肌腱牵动肢骨。这样安排的主要好处是什么？
  - 正确答案：**C**；解析：肌腹集中在躯体近端、长肌腱操纵肢骨，可以减轻远端负担并稳定飞行时的重心。
  - 引文：`course_2_1`
- **q_s1_10（化石与演化）**：判断：始祖鸟既具有一些似爬行类的特征，也具有一些似鸟类的特征，呈现出“镶嵌”的性状组合。
  - 正确答案：**正确**；解析：始祖鸟同时保留了似爬行类与似鸟类的特征，是理解鸟类演化历史的重要化石之一。
  - 引文：`course_2_1`
- **q_s1_11（演化支系）**：分类学家要划出一个严格的“单系群”，下列哪种打包方式合格？
  - 正确答案：**D**；解析：单系群包含共同祖先及其全部后代；漏掉部分后代可形成并系群，把不同支系的相似成员拼凑起来则可能是复系群。
  - 引文：`course_2_1`
- **q_s1_12（整合分类学）**：两个种群长得很像，究竟是不是同一物种？最符合整合分类学思路的做法是：
  - 正确答案：**A**；解析：整合分类学强调多种证据互相印证，而不是把物种判断押在单一性状或单一数据上。
  - 引文：`course_2_2a`
- **q_s1_13（游禽的脚）**：䴙䴘下水时不像鸭子的“全掌蹼鞋”，它典型的游泳装备是：
  - 正确答案：**B**；解析：䴙䴘具有瓣蹼，并常筑浮巢、由雌雄共同孵化；不能简单把所有善游泳的鸟都想成鸭式蹼足。
  - 引文：`course_2_2a`
- **q_s1_14（特殊食性）**：判断：麝雉能利用前肠发酵来处理高纤维叶片，这一描述是正确的。
  - 正确答案：**正确**；解析：麝雉以叶片等高纤维食物为食，前肠发酵在其消化适应中具有重要作用。
  - 引文：`course_2_2a`
- **q_s1_15（鸽乳）**：鸽子喂雏的“鸽乳”来自哪里？
  - 正确答案：**C**；解析：鸽乳由嗉囊上皮细胞产生，虽然名字里有“乳”，来源却与哺乳动物的乳汁不同。
  - 引文：`course_2_2a`
- **q_s1_16（鸻鹬类画像）**：下列哪组特征最符合许多鸻形目鸻鹬类成员的“标准形象”？
  - 正确答案：**D**；解析：鸻鹬类多为中小型涉禽，喙形多样，翅较狭长，奔跑和飞行能力强，常在水边取食、地表营巢，雏鸟多为早成性。
  - 引文：`course_2_2b`
- **q_s1_17（消音飞羽）**：猫头鹰夜间飞行像开了“静音模式”，与之关系最密切的羽毛结构是：
  - 正确答案：**A**；解析：鸮类飞羽的梳齿状外缘和流苏状后缘有助于降低飞行噪声。
  - 引文：`course_3_1`
- **q_s1_18（攀树工具箱）**：啄木鸟在垂直树干上边支撑边凿洞，哪套组合最像它的专业工具箱？
  - 正确答案：**B**；解析：对趾足和硬尾羽帮助啄木鸟支撑身体，凿状喙负责凿木，长舌则有助于取食。
  - 引文：`course_2_2b`
- **q_s1_19（飞羽着生位置）**：给翼骨“登记羽毛住址”：初级飞羽与次级飞羽分别主要着生在哪里？
  - 正确答案：**C**；解析：初级飞羽主要着生于指、掌、腕骨区域，次级飞羽着生于尺骨；位置不同，不能只凭“都在翅膀上”混答。
  - 引文：`course_3_1`
- **q_s1_20（尾上覆羽）**：判断：雄孔雀开屏时最醒目的那块华丽“大屏”，主要由尾上覆羽构成，而不是尾羽本身。
  - 正确答案：**正确**；解析：雄孔雀开屏的华丽部分主要是尾上覆羽。它看起来像尾巴，却并非尾羽本身。
  - 引文：`course_3_1`
- **q_s1_21（绒羽保温）**：绒羽为什么像一床蓬松的“羽绒被”？
  - 正确答案：**D**；解析：绒羽缺乏羽小钩，不能形成紧密羽片，却能以蓬松结构保留空气、帮助隔热。
  - 引文：`course_3_1`
- **q_s1_22（粉䎃）**：有些鸟自带“羽毛清洁粉”。这种粉粒主要来自哪种结构？
  - 正确答案：**A**；解析：粉䎃可终生生长并破碎成细粉，粉粒有助于清洁羽毛。
  - 引文：`course_3_1`
- **q_s1_23（飞羽更换顺序）**：在常见的换羽模式中，初级飞羽与次级飞羽通常怎样依次更换？
  - 正确答案：**B**；解析：标准换羽中，初级飞羽通常由内向外交替更换，次级飞羽则由外向内更换；多数鸟类的飞羽逐次、对称替换，以维持飞行能力。
  - 引文：`course_3_1`
- **q_s1_24（黑色素）**：许多鸟类的翼尖常聚集较多黑色素。除了显色，这还有什么实用价值？
  - 正确答案：**C**；解析：黑色素沉积与较厚的角质层相关，可提高耐磨性，也能帮助阻挡紫外线；它不会把羽毛变成磁铁。
  - 引文：`course_3_2`
- **q_s1_25（类胡萝卜素）**：判断：鸟类一般不能从头合成类胡萝卜素，羽毛中相关色素需要从食物直接或间接获得。
  - 正确答案：**正确**；解析：类胡萝卜素由植物、真菌、藻类等合成，鸟类通过饮食获得，可形成明黄、橙、红等羽色。
  - 引文：`course_3_2`
- **q_s1_26（结构色）**：某些羽毛没有“蓝色颜料罐”，却会显得蓝。更合理的解释是：
  - 正确答案：**D**；解析：蓝色可由羽毛内部有序纳米结构产生的相干散射形成，内层黑色素吸收其他波长的光；这与色素色机制不同。
  - 引文：`course_3_2`
- **q_s1_27（白化与白变）**：怎样区分鸟类的典型“白化”与“白变”？
  - 正确答案：**A**；解析：典型白化个体全身羽毛白、裸露部偏淡，常因眼内缺乏黑色素而呈红眼；白变可部分或全部影响羽毛，但眼睛颜色通常正常。
  - 引文：`course_3_2`
- **q_s1_28（气囊功能）**：判断：鸟类气囊能帮助含氧空气流经肺部，但气囊本身缺乏气体交换功能。
  - 正确答案：**正确**；解析：气囊是辅助呼吸系统，能保障含氧空气流经肺部，还参与调温等功能，但本身并不承担主要气体交换。
  - 引文：`course_3_4`
- **q_s1_29（双重呼吸）**：鸟类“双重呼吸”的关键并不是“有两个肺”，而是：
  - 正确答案：**B**；解析：鸟类在吸气和呼气阶段都能向肺部供应富氧气体，肺内气流单向；一团吸入的气体需经两个呼吸周期才能排出。
  - 引文：`course_3_4`
- **q_s1_30（鸣管位置）**：鸟类特有的发声器官“鸣管”通常位于哪里？
  - 正确答案：**C**；解析：鸣管位于气管下端与支气管交界处，是鸟类特有的发声器官。
  - 引文：`course_3_4`
- **q_s1_31（鸣唱与鸣叫）**：“长而复杂，常由雄鸟在繁殖季用来吸引配偶、保卫领域”，这段描述通常指：
  - 正确答案：**D**；解析：鸣唱通常长而复杂，常与求偶和领域有关；鸣叫则多短而简单，雌雄全年均可发出，可承担联络、警戒、乞食等功能。
  - 引文：`course_4_1`
- **q_s1_32（鸣唱学习）**：一只学习鸣唱的幼鸟，从“记住成鸟歌声”到“开口练习”，再到“歌声稳定”，正确的阶段顺序是：
  - 正确答案：**A**；解析：鸣唱学习的三个主要阶段是感知、练习和定型。练习早期的亚鸣唱可能轻柔、含混，之后逐渐清晰并稳定。
  - 引文：`course_4_1`
- **q_s1_33（鸟类方言）**：判断：由于幼鸟早期常学习父母和邻居的鸣唱，不同区域的种群可能形成可传承的鸣唱“方言”。
  - 正确答案：**正确**；解析：早期学习对象具有地域性，可能使不同种群形成各自独特、可传承的鸣唱方言。
  - 引文：`course_4_1`
- **q_s1_34（非鸣管声音）**：沙锥雄鸟高空俯冲时发出“咩——”或“呼呼”声，这套“空中音响”主要靠什么发声？
  - 正确答案：**B**；解析：一些沙锥在求偶俯冲时，气流掠过狭长外侧尾羽，使羽片高速振动而发声；这不是鸣管发出的鸣唱。
  - 引文：`course_4_1`
- **q_s1_35（性角色逆转）**：灰瓣蹼鹬等性角色逆转鸟类中，常见的“家庭分工与求偶剧本”是：
  - 正确答案：**C**；解析：性角色逆转时，雄鸟承担较多育雏工作，能照顾的后代数量有限，雌鸟可能为雄鸟而竞争；不能套用“雄鸟永远竞争、雌鸟永远选择”的固定剧本。
  - 引文：`course_4_2`
- **q_s1_36（水面浮巢）**：小䴙䴘把巢安在水面上，水位变化时巢也能跟着升降。它主要依靠哪种筑巢方案？
  - 正确答案：**D**；解析：许多䴙䴘、水雉和一些秧鸡科鸟类用水草筑浮巢，巢能随水面升降。
  - 引文：`course_4_3`
- **q_s1_37（人工巢材）**：鸟巢里编进烟头，是否说明烟头就是值得推广的“免费高级巢材”？
  - 正确答案：**A**；解析：人工巢材的利用不等于无害。烟头中的尼古丁可能驱避部分寄生虫，但接触烟头也会对巢内成鸟和雏鸟的红细胞造成损害。
  - 引文：`course_4_3`
- **q_s1_38（拟伤行为）**：判断：环颈鸻等鸟类可能用“拟伤”表演，把入侵者引离巢区，这是一种护巢行为。
  - 正确答案：**正确**；解析：一些鸟类不直接攻击入侵者，而是通过拟伤等分散注意的行为将其引离巢区。
  - 引文：`course_4_3`
- **q_s1_39（洋梨形卵）**：哪一组鸟类较常见小头较尖的洋梨形卵？
  - 正确答案：**B**；解析：海雀和一些鸻鹬类可产洋梨形卵。这种卵一端较圆，另一端明显收尖。
  - 引文：`course_4_4`
- **q_s1_40（孵卵斑）**：许多鸟类在孵卵前形成“孵卵斑”，它的典型变化是：
  - 正确答案：**C**；解析：孵卵斑通常通过真皮加厚、血管增多和羽毛脱落，让亲鸟腹部更有效地向卵传热；不同类群的数量和位置可有差异。
  - 引文：`course_4_4`
- **q_s1_41（翻卵）**：判断：亲鸟翻卵不仅能让卵受热更均匀，也有助于防止胚膜与卵壳粘连。
  - 正确答案：**正确**；解析：巢中央和边缘、卵上部和下部的温度可能不同。翻卵能让受热更均匀，并防止胚膜与卵壳粘连。
  - 引文：`course_4_4`
- **q_s1_42（超长距离迁徙）**：2022 年，编号 234684／B6 的斑尾塍鹬创下了怎样的连续飞行纪录？
  - 正确答案：**D**；解析：2022 年 10 月，这只斑尾塍鹬从阿拉斯加直飞塔斯马尼亚，连续飞行13,560 公里，用时约 11 天 1 小时。
  - 引文：`gwr_btg_2022`, `botw_sbs_2025`
- **q_s1_43（迁徙燃料）**：勺嘴鹬在迁徙前努力“贴膘”，这些脂肪储备最主要的用途是什么？
  - 正确答案：**A**；解析：迁徙前脂肪积累是重要生理准备，脂肪是主要能量来源，其氧化产生的代谢水也有助于维持水分平衡。
  - 引文：`course_4_5`
- **q_s1_44（迁徙兴奋）**：判断：候鸟的迁徙兴奋只在外界天气突然变坏时才出现，与体内生物节律和遗传因素无关。
  - 正确答案：**错误**；解析：迁徙季候鸟可表现出迁徙兴奋，笼养候鸟夜间也可能朝迁徙方向振翅、跳跃。部分鸟类的这种表现与内在生物节律和遗传控制有关，并非单纯由坏天气触发。
  - 引文：`course_4_5`
- **q_s1_45（跳跃式迁徙）**：“跳跃式迁徙”这个名字很形象，它具体指哪种空间格局？
  - 正确答案：**B**；解析：跳跃式迁徙指不同种群在繁殖地和越冬地上的纬度顺序发生“交叉”：越靠北繁殖的种群，越冬地往往越靠南。
  - 引文：`course_4_5`
- **q_s1_46（多线索导航）**：迁飞途中遇到云层、夜色和复杂海岸，勺嘴鹬最可靠的“导航系统”更接近哪一种？
  - 正确答案：**C**；解析：鸟类定向和导航可以利用多种线索，包括太阳、星星、地磁场、地标、声音和气味等，不宜简化成“只靠地磁”或“只靠记忆地标”。
  - 引文：`course_4_5`
- **q_s1_47（翼型与滑翔）**：如果一种鸟需要在稳定气流中长时间滑翔，哪套翼型参数更合适？
  - 正确答案：**D**；解析：大展弦比的长狭翼通常具有较高升阻比，适合长时间滑翔，但机动性相对较差；短宽翼更灵活，却并非持续滑翔的最佳方案。
  - 引文：`course_4_5`
- **q_s1_48（高潮停歇地）**：涨潮后，大片取食泥滩被海水覆盖。许多鸻鹬此时最合理的安排是：
  - 正确答案：**A**；解析：潮间带泥滩在退潮时提供取食场所，高潮时鸟类可转移到附近的高潮停歇地。取食地与停歇地共同构成完整的栖息地利用格局。
  - 引文：`eaafp_sbs_bulletin_31_2024`, `ramsar_kooragang_2010`
- **q_s1_49（条子泥 720 高地）**：判断：条子泥“720 高地”的名称来自海拔 720 米。
  - 正确答案：**错误**；解析：“720”指面积约 720 亩，约合 48 公顷，不是海拔 720 米。这里被作为高潮位栖息地管理和使用。
  - 引文：`eaafp_sbs_bulletin_31_2024`
- **q_s1_50（泥滩食物网）**：退潮后的泥滩看起来“空空如也”，但它为什么能养活大批鸻鹬？
  - 正确答案：**B**；解析：泥滩中的微生物、碎屑和藻类参与食物网，支撑多毛类、贝类、端足类等底栖动物；退潮暴露的泥滩因此成为许多鸻鹬的重要取食地。
  - 引文：`ramsar_kooragang_2010`
- **q_s1_51（滩涂生物膜）**：某些鸻鹬会在泥滩表面“吃膜”。这里的生物膜更接近下列哪种描述？
  - 正确答案：**C**；解析：对西方滨鹬和黑腹滨鹬等的研究表明，鸻鹬食谱不只是大型无脊椎动物，还可能包括生物膜；泥滩表面的微生物和有机碎屑等也能成为重要食物。不能由此直接推断所有鸻鹬都有相同食性。
  - 引文：`mathot_biofilm_2010`
- **q_s1_52（脚旗再目击）**：判断：勺嘴鹬腿上的刻字脚旗本身就是卫星发射器，会自动把实时位置传回研究中心。
  - 正确答案：**错误**；解析：刻字脚旗主要用于野外识别和再目击。观察者记录并上报脚旗颜色、位置与编码，研究人员再汇总数据；卫星追踪需要另外的追踪设备，不能把两者混为一谈。
  - 引文：`eaafp_colour_protocol_2025`
- **q_s1_53（潮汐取食节奏）**：如果游戏要还原许多鸻鹬的“干饭闹钟”，下列哪个时段更适合安排滩涂取食？
  - 正确答案：**D**；解析：许多鸻鹬会在退潮后利用暴露的潮间带泥滩取食；高潮淹没取食地时，则常转移到停歇地等待。
  - 引文：`eaafp_sbs_bulletin_31_2024`, `ramsar_kooragang_2010`
- **q_s1_54（早成雏）**：许多鸻鹬的早成雏出壳后不久就能离巢活动。对“早成”的正确理解是：
  - 正确答案：**A**；解析：早成雏通常较早离巢活动并具有自主觅食能力；这与晚成雏长时间留巢、高度依赖喂食不同，也不代表早成雏立刻拥有成鸟的全部能力。
  - 引文：`course_2_2b`
- **q_s1_55（迁飞区保护网络）**：为什么只把某一个越冬地保护成“五星级湿地”，仍不足以保证候鸟顺利完成一年一度的旅程？
  - 正确答案：**B**；解析：迁徙把繁殖地、越冬地和多个停歇地连成网络。水鸟迁飞路线上的节点包括海岸湿地和内陆湖泊，保护需要覆盖关键节点，而非孤立守住一个点。
  - 引文：`eaafp_sbs_plan_2025`, `course_4_5`
- **q_s1_56（文明观鸟）**：涨潮了，你和同伴正在沙洲上休息。岸边的观鸟人想拍清你的脚旗，怎样做才合适？
  - 正确答案：**C**；解析：高潮停歇地是鸟类休息的重要场所，惊飞会额外消耗能量。应在避免干扰的前提下观察，并通过正规渠道提交日期、地点、脚旗颜色与编码等再目击信息。
  - 引文：`ramsar_kooragang_2010`, `eaafp_colour_protocol_2025`
- **q_coast_flock（鸟浪合群）**：遇到游隼，跟紧大群能让单只鸟更难被锁定吗？
  - 正确答案：**正确**；解析：鸟群一起转向，会干扰猛禽追踪单个目标。
  - 引文：`falcon`
- **q_coast_refuge（安静觅食）**：摄影者把鸟群惊飞再拍照，对鸟群觅食没有影响吗？
  - 正确答案：**错误**；解析：惊飞会打断进食，还要额外消耗能量。
  - 引文：`disturbance`
- **q_coast_roost（高地航标）**：高潮淹没泥滩时，浅水小岛能让鸻鹬落脚休息吗？
  - 正确答案：**正确**；解析：涨潮时，鸟群可以到水面以上的开阔地休息，等潮退再觅食。
  - 引文：`roost_720`
- **q_coast_mud（光滩线索）**：互花米草扩张会挤占开阔的泥滩吗？
  - 正确答案：**正确**；解析：恢复开阔的泥滩，能让鸻鹬有地方觅食。
  - 引文：`grass`
- **q_coast_net（防网巡护）**：赶海人发现捕鸟网，应该远离并报告吗？
  - 正确答案：**正确**；解析：网线不易看清，交给专业人员处理。
  - 引文：`net`
- **q_coast_dark（熄灯暗道）**：夜间把楼窗照得更亮，能保护迁徙的鸟吗？
  - 正确答案：**错误**；解析：减少不必要的照明有助于降低鸟撞风险。
  - 引文：`lights`
- **q_coast_rescue（科学救护）**：居民发现撞窗受伤的鸟，应尽快联系野生动物救护机构吗？
  - 正确答案：**正确**；解析：专业人员可以评估伤情并提供治疗。
  - 引文：`rescue`
- **q_coast_salt（盐池深浅）**：盐池越深，短腿的水鸟就越容易走进去找食物吗？
  - 正确答案：**错误**；解析：水太深，短腿的小鸟就够不着池底了。
  - 引文：`thai_salt`
- **q_coast_bill（盐田旅伴）**：喙细长、明显向下弯的那一只，是弯嘴滨鹬吗？
  - 正确答案：**正确**；解析：弯嘴滨鹬的黑喙细长下弯，半蹼鹬的长喙更直。
  - 引文：`hk_curlew`, `hk_dowitcher`
- **q_coast_tide（流动的泥滩）**：莫塔马湾的沙洲每年都在原来的位置吗？
  - 正确答案：**错误**；解析：潮水反复搬运泥沙，沙洲也会改变形状和位置。
  - 引文：`mottama`
- **q_coast_boat（社区巡护）**：熟悉潮沟的当地居民也能参与水鸟调查吗？
  - 正确答案：**正确**；解析：莫塔马湾的社区保护小组会巡滩、监测水鸟。
  - 引文：`patrol`

## 6. 参考文献清单（`citations.json`）

- `[T1] eaafp_sbs_plan_2025`：EAAFP Spoon-billed Sandpiper Task Force (2025). *International Single Species Action Plan for the Conservation of the Spoon-billed Sandpiper (Calidris pygmaea) 2025–2035*. East Asian–Australasian Flyway Partnership (EAAFP). https://www.eaaflyway.net/
- `[T1] botw_sbs_2025`：Chowdhury, S. U. & Zöckler, C. (2025). *Spoon-billed Sandpiper (Calidris pygmaea), version 2.0*. Birds of the World, Cornell Lab of Ornithology. https://doi.org/10.2173/bow.spbsan1.02
- `[T2] green_pop_2021`：Green, R. E., Leung, K. K. S., Clark, N. A., et al. (2024). *New estimate of the trend in world population size of the Spoon-billed Sandpiper suggests continuing decline*. Wader Study 131(2), 122–131. https://doi.org/10.18194/ws.00344
- `[T1] eaafp_flag_protocol`：EAAFP Shorebird Working Group & SBS Task Force (2023). *Leg Flagging Protocol for Spoon-billed Sandpiper in the East Asian–Australasian Flyway*. EAAFP.
- `[T2] clark_headstart_2022`：Clements, J., Loktionov, E. Y., Yakushev, N., et al. (2022). *Effect of age at release on the post-release survival of head-started Spoon-billed Sandpipers*. Wader Study 129(2), 100–104. https://doi.org/10.18194/ws.00276
- `[T2] herbst_biofilm_2012`：Kuwae, T., Miyoshi, E., Hosokawa, S., et al. / Elner, R. W., et al. (2012). *Variable and complex food web structures revealed by exploring missing trophic links between birds and biofilm; mechanoreceptors (Herbst corpuscles) in calidrid bills*. Ecology Letters / Functional Morphology.
- `[T2] chang_molt_2019`：Chang, Q., Anderson, G. Q. A., Brides, K., et al. (2019). *A high proportion of the world population of the Spoon-billed Sandpiper occurs at Tiaozini, China, during the post-breeding moult*. Wader Study, 126(3).
- `[T1] ioc_zheng_2023`：郑光美（主编） / IOC World Bird List v14 (2023). *中国鸟类分类与分布名录（第四版）*. 科学出版社 / International Ornithologists' Union.
- `[T2] sakhalin_wader_2020`：Tomkovich, P. S., Tiunov, I. M., et al. (2020). *Staging of Spoon-billed Sandpiper and Nordmann's Greenshank on northern Sakhalin lagoons and oil-gas disturbance risks*. Wader Study / Arctic Council CAFF.
- `[T3] gwr_btg_2022`：USGS / Max Planck / Pukorokoro Miranda Naturalists' Trust (2022). *Bar-tailed Godwit (tag 234684 / B6) non-stop flight record of 13,560 km in 11 days 1 hour from Alaska to Tasmania*. Guinness World Records / USGS Tracking Archive.
- `[T3] course_2_1`：陈功 (2026). *《鸟类学导论》第二章课件：龙之后裔*. 清华大学《鸟类学导论》课程课件（课程资料，非同行评议论文）.
- `[T3] course_2_2a`：陈功 (2026). *《鸟类学导论》第二章课件：缤纷多样（一）*. 清华大学《鸟类学导论》课程课件（课程资料，非同行评议论文）.
- `[T3] course_2_2b`：陈功 (2026). *《鸟类学导论》第二章课件：缤纷多样（二）*. 清华大学《鸟类学导论》课程课件（课程资料，非同行评议论文）.
- `[T3] course_3_1`：陈功 (2026). *《鸟类学导论》第三章课件：鸿衣羽裳*. 清华大学《鸟类学导论》课程课件（课程资料，非同行评议论文）.
- `[T3] course_3_2`：陈功 (2026). *《鸟类学导论》第三章课件：绚丽多彩*. 清华大学《鸟类学导论》课程课件（课程资料，非同行评议论文）.
- `[T3] course_3_4`：陈功 (2026). *《鸟类学导论》第三章课件：龙之呼吸*. 清华大学《鸟类学导论》课程课件（课程资料，非同行评议论文）.
- `[T3] course_4_1`：陈功 (2026). *《鸟类学导论》第四章课件：百啭千声*. 清华大学《鸟类学导论》课程课件（课程资料，非同行评议论文）.
- `[T3] course_4_2`：陈功 (2026). *《鸟类学导论》第四章课件：君子好逑*. 清华大学《鸟类学导论》课程课件（课程资料，非同行评议论文）.
- `[T3] course_4_3`：陈功 (2026). *《鸟类学导论》第四章课件：共筑爱巢*. 清华大学《鸟类学导论》课程课件（课程资料，非同行评议论文）.
- `[T3] course_4_4`：陈功 (2026). *《鸟类学导论》第四章课件：卵翼之恩*. 清华大学《鸟类学导论》课程课件（课程资料，非同行评议论文）.
- `[T3] course_4_5`：陈功 (2026). *《鸟类学导论》第四章课件：冬去春来*. 清华大学《鸟类学导论》课程课件（课程资料，非同行评议论文）.
- `[T1] eaafp_sbs_bulletin_31_2024`：EAAFP Spoon-billed Sandpiper Task Force (2024). *Spoon-billed Sandpiper Task Force News Bulletin No. 31*. East Asian–Australasian Flyway Partnership (EAAFP). https://eaaflyway.org/wp-content/uploads/2024/11/SBS-Newsletter-No-31-final.pdf
- `[T1] eaafp_colour_protocol_2025`：EAAFP Shorebird Working Group (2025). *Shorebird Colour Marking Protocol for the East Asian-Australasian Flyway*. East Asian–Australasian Flyway Partnership (EAAFP). https://eaaflyway.org/wp-content/uploads/2025/12/EAAF-Shorebird-Colour-Marking-Colour-Chart.pdf
- `[T3] ramsar_kooragang_2010`：Brereton, R. & Taylor-Wood, E. (2010). *Ecological Character Description of the Kooragang Component of the Hunter Estuary Wetlands Ramsar Site*. Ramsar Sites Information Service / Australian Government. https://rsis.ramsar.org/RISapp/files/33474857/documents/AU287ECD2012.pdf
- `[T2] mathot_biofilm_2010`：Mathot, K. J. M., Lund, D. R. & Elner, R. W. (2010). *Sediment in Stomach Contents of Western Sandpipers and Dunlin Provide Evidence of Biofilm Feeding*. Waterbirds 33(3): 300–306. https://www.sfu.ca/biology/wildberg/NewCWEPage/papers/MathotetalWaterbirds2010.pdf
- `[T2] loktionov_headstart_2023`：Loktionov, E. Y., Digby, R., Yakushev, N., et al. (2023). *Evaluating the Impact of Headstarting on the Critically Endangered Spoon-Billed Sandpiper Calidris pygmaea*. Diversity 15(4), 584. https://doi.org/10.3390/d15040584
- `[T2] yalu_benthos`：Zhang, S. et al. (2018). *Persistent use of a shorebird staging site in the Yellow Sea despite severe declines in food resources implies a lack of alternatives*. Bird Conservation International. https://doi.org/10.1017/S0959270917000430
- `[T2] waves`：Davis, J. M. (1980). *The coordinated aerobatics of dunlin flocks*. Animal Behaviour. https://doi.org/10.1016/S0003-3472(80)80127-8
- `[T2] lights`：Van Doren, B. M. et al. (2021). *Drivers of fatal bird collisions in an urban center*. PNAS. https://doi.org/10.1073/pnas.2101666118
- `[T2] roost_720`：Jiahui Liang et al. (2023). *Wise use of coastal wetlands: 10-year reclamation vs. 3-year eco-governance in the Tiaozini Wetland, Jiangsu, China*. Frontiers in Marine Science. https://doi.org/10.3389/fmars.2023.1147106
- `[T2] net`：He‐Bo Peng et al. (2017). *The intertidal wetlands of southern Jiangsu Province, China – globally important for Spoon-billed Sandpipers and other threatened waterbirds, but facing multiple serious threats*. Bird Conservation International. https://doi.org/10.1017/s0959270917000223
- `[T2] grass`：Chenxue Lyu et al. (2023). *The effect of Spartina alterniflora eradication on waterbirds and benthic organisms*. Restoration Ecology. https://doi.org/10.1111/rec.14023
- `[T2] falcon`：Dick Dekker et al. (1998). *Over-ocean flocking by Dunlins, Calidris alpina, and the effect of raptor predation at Boundary Bay, British Columbia*. The Canadian Field-Naturalist. https://doi.org/10.5962/p.358499
- `[T2] disturbance`：Henk‐Jan van der Kolk et al. (2019). *Cumulative energetic costs of military aircraft, recreational and natural disturbance in roosting shorebirds*. Animal Conservation. https://doi.org/10.1111/acv.12546
- `[T2] rescue`：Ar Kornreich et al. (2024). *Rehabilitation outcomes of bird-building collision victims in the Northeastern United States*. PLoS ONE. https://doi.org/10.1371/journal.pone.0306362
- `[T2] bfs`：C. Swennen et al. (2005). *Food and Feeding Behavior of the Black-faced Spoonbill*. Waterbirds. https://doi.org/10.1675/1524-4695(2005)028[0019:fafbot]2.0.co;2
- `[T2] leizhou`：Xiuyuan Lu et al. (2022). *Food resources for Spoon-billed Sandpipers (Calidris pygmaea) in the mudflats of Leizhou Bay, southern China*. Frontiers in Marine Science. https://doi.org/10.3389/fmars.2022.1005327
- `[T2] yang_moult`：Ziyou Yang et al. (2020). *The southern Jiangsu coast is a critical moulting site for Spoon-billed Sandpiper Calidris pygmaea and Nordmann’s Greenshank Tringa guttifer*. Bird Conservation International. https://doi.org/10.1017/s0959270920000210
- `[T1] bfs_status`：EAAFP (2026). *Beyond Recovery: New 10-Year Plan Targets Emerging Threats to the Black-faced Spoonbill*. EAAFP. https://eaaflyway.org/beyond-recovery-new-10-year-plan-targets-emerging-threats-to-the-black-faced-spoonbill/
- `[T2] thai_salt`：Jonathan Green et al. (2015). *The ecology and economics of shorebird conservation in a tropical human-modified landscape*. Journal of Applied Ecology. https://doi.org/10.1111/1365-2664.12508
- `[T1] mottama`：EAAFP (2017). *Conserving wetlands in Myanmar: Gulf of Mottama is Myanmar’s fourth Ramsar site*. EAAFP. https://eaaflyway.org/conserving-wetlands-in-myanmar-gulf-of-mottama-is-myanmars-fourth-ramsar-site/
- `[T2] mudflats`：Pyae Phyo Aung et al. (2022). *Foraging microhabitat selection of Spoon-billed Sandpiper in the Upper Gulf of Mottama, Myanmar*. Global Ecology and Conservation. https://doi.org/10.1016/j.gecco.2022.e02077
- `[T1] patrol`：Thaw Phyoe Shwe (2025). *Conservation on Gulf of Mottama and the Role of Local People*. EAAFP. https://eaaflyway.org/conservation-on-gulf-of-mottama-and-the-role-of-local-people/
- `[T1] lime01`：EAAFP (2014). *The ‘Monument’ Spoon-billed Sandpiper ‘01’ returns to Rudong*. EAAFP. https://eaaflyway.org/the-monument-spoon-billed-sandpiper-01-returns-to-rudong/
- `[T3] hk_dowitcher`：G. J. Carey and C. C. Pang (2023). *The Avifauna of Hong Kong — Asian Dowitcher*. HKBWS. https://avifauna.hkbws.org.hk/species/0100/013700
- `[T3] hk_curlew`：G. J. Carey and C. C. Pang (2023). *The Avifauna of Hong Kong — Curlew Sandpiper*. HKBWS. https://avifauna.hkbws.org.hk/species/0090/012700
- `[T3] hk_plover`：G. J. Carey and C. C. Pang (2023). *The Avifauna of Hong Kong — Greater Sand Plover*. HKBWS. https://avifauna.hkbws.org.hk/species/0080/011100
- `[T1] pak_thale`：Bird Conservation Society of Thailand (2023). *Young Shorebird Ambassador Course at Pak Thale-Laem Phak Bia Flyway Network Site, Thailand 2021–2022*. EAAFP. https://eaaflyway.org/young-shorebird-ambassador-thailand/
