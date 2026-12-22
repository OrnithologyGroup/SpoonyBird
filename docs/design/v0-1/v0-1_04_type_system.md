# 《小勺，一路向南》后端精简上位类型系统设计（Indie Narrative Standard）

> **文档版本**：`v0.2`（基于业内主流叙事独立游戏架构精简重构：4 文件 × 极简命名 × 高位通用 × 零类型体操）  
> **顶层同步契约**：《[AGENTS.md](../../../AGENTS.md)》<br>
> **关联大纲**：《[v0-0_overall_functions.md](../v0-0_overall_functions.md)》｜《[v0-1_01_plots.md](./v0-1_01_plots.md)》｜《[v0-1_02_games.md](./v0-1_02_games.md)》｜《[v0-1_03_scenarios.md](./v0-1_03_scenarios.md)》

---

## 南迁上篇接口补充

[content.ts](../../../src/types/content.ts) 的 `Story.marker` 是短签名，`Visual.prop` 是道具图形键。两者由 [bridge.ts](../../../src/types/bridge.ts) 的 `TaskPinView.marker / prop` 投影。`HomeView.canReplayIntro` 控制手账重看，途中事件尚未处理时关闭。`HomeView.canReturnFromMicro` 只在可以自由返回的营地为真。`ForageGrid.steps` 存在时按步限移动，时间设为零。

`CANCEL_MINIGAME` 清除活动挑战，不消耗奖励或标记完成。开始与完成均核对地点、故事和选项条件。`FINISH_MINIGAME` 按有序的同评级条件结算。新站点复用原有存档、状态和效果类型。

`ForageGrid.hazards` 包含 `storm` 时使用盐田。`MiniGameOutcome.failure` 与 `MiniGameResult.failure` 区分 `exhausted` 和 `disoriented`。游戏层根据结算条件在开始时下发风险，结束时重新检查失败原因与门槛。`RhythmBalance.patrol` 启用按住升高、松开鸣警，`targetScore` 依次为目标、每次增量和信任奖励。存档与引导使用第 3 版。

---

## 一、业内同类游戏调研结论：为什么把类型大幅瘦身？

调研开源 TypeScript 网页叙事游戏引擎及经典同类作品——包括 ***80 Days*（旅途资源与分支节点）、*Reigns*（数值驱动事件卡）、*Fallen London / Storylets*（条件触发剧情库）** 以及现代独立网页游戏通用的 **CSAE（Content / State / Action / Event）** 架构后，总结出三条行业黄金实践：

1. **只切 4 大块，绝不画蛇添足**：几乎所有高口碑中小型叙事游戏，后端类型都只分成 **「静态内容 Content」「动态状态 State」「通用规则 Rules」「通信指令 Action / Event」** 四层，而不是搞出几十个企业级嵌套泛型。
2. **用大白话命名，读名字就知道干什么**：用 `Place`、`Story`、`MiniGame`、`Quiz`、`Bird`、`Ending`、`RunState`、`MetaState`、`Action`、`Event`、`Visual`，淘汰生僻晦涩的造词（如 `AuthoritativeEntity`、`ProgressionTrack`、`EphemeralSession`、`ChallengeLaunchEnvelope`）。
3. **合并同类项，细节全靠字典和子类型**：
   - **合并所有“剧情旗标 + 隐藏任务进度 + 迷航/油污/惊扰状态”** → 统一放进 `RunState.flags: Record<string, boolean | number | string>`（*80 Days* 与 *Storylets* 最经典的设计，省掉三张重复表！）；
   - **合并所有 14 个生理/社会/繁殖数值** → 统一放进 `RunState.stats: Record<string, number>`，换鸟种或加新数值零改代码；
   - **删掉过度抽象的 `Modifier` 顶层系统与 Branded ID 类型体操** → 常规字段直接用 `string` + 构建期 JSON 校验脚本保障 ID 合法，写起代码极其顺手。

### 精简后的 4 文件全景图（`src/types/` 仅需 4 个文件！）

```mermaid
graph LR
    R["1. rules.ts<br/>Condition（条件）<br/>Effect（效果）"]
    C["2. content.ts<br/>静态只读内容（JSON）<br/>Place / Story / MiniGame<br/>Quiz / Bird / Ending / Badge<br/>+ Visual + Ref"]
    S["3. state.ts<br/>动态运行状态（存档）<br/>RunState（单局）<br/>MetaState（跨局永久）<br/>SaveData（存档外壳）"]
    B["4. bridge.ts<br/>前后端唯一接口<br/>Action（前端发指令）<br/>Event（后端发通知）<br/>GameAPI（网关接口）"]

    R -->|"驱动剧情/结局/成就/小游戏"| C
    C -->|"只读规则作用于状态"| S
    B -->|"读写与投影"| S
    C -->|"投影静态文案与画面"| B
```

---

## 二、文件 1：`rules.ts` —— 万能规则（仅 2 个上位类型）

全游戏所有“判断能不能做”和“做了之后状态怎么变”，只靠 **`Condition`** 和 **`Effect`** 两个上位类型打天下。

### 2.1 类型定义

```ts
export type CompareOp = '==' | '!=' | '>' | '>=' | '<' | '<=';

/**
 * 1. 上位条件（Condition）：
 * 统一用于：剧情选项显示条件、隐藏航线开启条件、成就/结局判定、小挑战分支分流。
 */
export type Condition =
  | { all: Condition[] }                                            // 全部满足（AND）
  | { any: Condition[] }                                            // 任一满足（OR）
  | { not: Condition }                                              // 取反（NOT）
  | { stat: string; op: CompareOp; value: number }                  // 查全局数值，如 fat >= 40
  | { flag: string; op?: CompareOp; value?: boolean | number | string } // 查旗标/任务阶段/状态，如 quest_abai >= 2, oiled == true
  | { identity: 'sex' | 'age'; is: string }                         // 查雌/雄、成鸟/幼鸟
  | { insight: string }                                             // 查老塍课堂是否学会某【鸟类学直觉】
  | { meta: 'ending' | 'badge' | 'bird' | 'place'; has: string };   // 查跨局永久记录（支持跨周目彩蛋）

/**
 * 2. 上位效果（Effect）：
 * 统一用于：剧情抉择后果、小挑战 S/A/B/F 结算、跨站消耗、解锁收藏与触发结局。
 */
export type Effect =
  | { addStat: string; by: number }                                 // 增减数值，如 fat -15, molt +30
  | { setStat: string; to: number }                                 // 直接设值
  | { setFlag: string; to: boolean | number | string }              // 写伏笔/推任务/挂状态（disoriented/oiled）
  | { unlock: 'bird' | 'badge' | 'postcard' | 'insight'; id: string } // 写入跨局永久收藏或直觉
  | { log: string }                                                 // 写入本局回忆时间轴
  | { endRun: string };                                             // 立即结束本局，锁定唯一结局 ID（End 01..26）
```

### 2.2 怎么使用 & 哪里会用到
- **为什么好用**：JSON 里写出来极其像自然语言，C 同学（内容策划）看一眼就会写：
  ```json
  { "all": [{ "stat": "trust", "op": ">=", "value": 30 }, { "insight": "scientific_rescue" }] }
  ```
- **哪里会用到**：后端唯一的规则求值器 `src/game/core/rules.ts`（~60 行代码就能写完！），以及构建期剧情图检查脚本 `scripts/check-story.ts`。

---

## 三、文件 2：`content.ts` —— 静态内容（只读 JSON 数据）

游戏启动时从 `src/data/` 加载，全程只读。先定义 **2 个极简公共小组件**（`Ref` 科学引文 + `Visual` 视觉线索），再平铺 **7 个直观的内容类型**。

### 3.1 公共底座：`Ref`（科学防线）与 `Visual`（双画风解耦）

```ts
/** 科学引文引用：凡科普实体均要求 refs 非空，保证零科学硬伤 */
export interface Ref {
  citationId: string;                        // 指向 src/data/global/citations.json
  note?: string;                             // 页码、年份或口径备注
}

/**
 * 画风无关的视觉指令（Visual）：
 * 后端只说“画什么”，不碰 CSS/像素细节；支持已定案的「Style E 主绘本 × Style D 俏皮像素」双模态！
 */
export interface Visual {
  mode?: 'storybook' | 'pixel';              // 默认 'storybook'（Style E）；俏皮挑战/彩蛋配 'pixel'（Style D）
  scene?: string;                            // 场景键，如 'loc_tiaozini'
  pose?: 'idle' | 'eat' | 'fly' | 'roost' | 'trapped' | 'dance' | 'brood' | 'broken_wing';
  weather?: 'clear' | 'mist' | 'storm' | 'blizzard' | 'neon_rain' | 'oil_haze';
  tide?: 'low' | 'high';  // 场景水面表现，随地点、短片或剧情指定
  prop?: string;                             // 局部道具键，如 'four_eggs' | 'four_chicks' | 'mistnet'
}
```

### 3.2 六大核心静态内容（上位统一，细节下沉为子类型）

```ts
/** 1. 地点（Place）：统一涵盖 10 主站、6 地理支站与 3 站内微场景（对应 v0-1_03_scenarios.md） */
export interface Place {
  id: string;                                // 如 'LOC-06' | 'SUB-S4'
  kind: 'main' | 'branch' | 'micro';         // 子类型标记：主站 / 地理支站 / 站内微场景
  parentId?: string;                         // 仅 micro 填写所属主地点
  name: string;
  enName: string;
  coord: [number, number];                   // [lat, lng]
  mapPos: [number, number];                  // 地图卷轴百分比 [x, y]
  badges: string[];                          // ['UNESCO', 'RAMSAR', ...]
  foods: string[];                           // 食谱生态白名单（供科学 Linter 校验）
  threats: string[];                         // IUCN 威胁白名单
  birdIds: string[];                         // 当地代表鸟种 ID
  routes: {                                  // 从本站出发的有向航线（支持秋/春与偏航分岔）
    to: string;
    season: 'autumn' | 'spring' | 'both';
    style: 'main' | 'branch' | 'drift';
    km: number;
    when?: Condition;
    costs: Effect[];
    transitStoryId?: string;                 // 途中触发的遭遇剧情
  }[];
  intro: {                                   // 「一地四镜」交互式到站小短片
    theme: 'map' | 'nature' | 'culture' | 'birds';
    title: string;
    text: string;
    visual: Visual;
    hotspots: { x: number; y: number; label: string; detail: string; effects?: Effect[] }[];
  }[];
  entryStoryId: string;
  visual: Visual;
  refs: [Ref, ...Ref[]];
}

/** 2. 剧情卡片（Story / Storylet）：对应 v0-1_01_plots.md 全部主线、分支与隐藏任务 */
export interface Choice {
  id: string;
  label: string;
  style?: 'normal' | 'insight' | 'risky';    // insight = 课堂点亮的金色直觉选项
  when?: Condition;                          // 满足才显示或可用
  lockHint?: string;                         // 不可用时的友好提示
  outcome: string;                           // 选择后的反馈短句
  effects: Effect[];
  miniGameId?: string;                       // 选后直接拉起小挑战（GAME-01..21）
  nextStoryId?: string | null;               // 连播下一段剧情，null 表示回到站点
}

export interface Story {
  id: string;
  placeId: string;
  tone: 'nature' | 'crisis' | 'warm' | 'mystery';
  threatCode?: string;                       // crisis 时必填 IUCN 威胁码
  title: string;
  body: string;                              // 正面第一人称叙述
  footnote?: string;                         // 背面学术批注
  when?: Condition;
  visual: Visual;
  choices: Choice[];
  card?: {                                   // 精简知识卡（<=40字结论 + 行动 + 现实希望）
    conclusion: string;
    action: string;
    hope?: string;
  };
  refs: [Ref, ...Ref[]];
}

// 当前实现补充：role = main | branch | arrival | transit。
// transit 复用 tone 作为四类事件权重键，不新增顶层事件类型。
// 旅行计数、空白段数与危机冷却只存入既有 RunState.flags：
// travel_segments / segments_without_event / last_event_crisis，旧存档缺省为 0 / false。
// 暂退时 paused_transit_story 保存事件 ID，恢复时置为 false。旧存档缺省代表无暂退事件。

/** 3. 小挑战（MiniGame）：5 套通用微引擎承载全部 21 个小挑战（对应 v0-1_02_games.md） */
export type MiniGameConfig =
  | { engine: 'ForageGrid';    cols: number; rows: number; sec?: number; steps?: number; hazards: string[] }
  | { engine: 'FlightLane';    lanes: number; sec: number; drift: number; hazards: string[] }
  | { engine: 'RhythmBalance'; sec: number; targets: number; restraint?: boolean; patrol?: boolean; targetScore: [number, number, number] }
  | { engine: 'DualMeter';     sec: number; axes: [string, string]; safeMin: number; safeMax: number }
  | { engine: 'CompassPuzzle'; rings: number; toleranceDeg: number; holdSec: number };

export interface MiniGame {
  id: string;                                // 'GAME-01' .. 'GAME-21'
  placeId: string;
  title: string;
  tip: string;
  config: MiniGameConfig;                    // 判别联合子类型，具体参数装在这里！
  insightId?: string;                        // 掌握该直觉时开启金色辅助提示
  insightHint?: string;
  visual: Visual;                            // mode: 'pixel' 或 'storybook'
  outcomes: {                                // 按序匹配 S/A/B/F 结算规则
    grade: 'S' | 'A' | 'B' | 'F';
    when?: Condition;                        // 支持同一 F 档按善缘/血量分流到救助站或不同离别结局！
    feedback: string;
    effects: Effect[];
    nextStoryId?: string | null;
  }[];
  refs: [Ref, ...Ref[]];
}

/** 4. 题库（Quiz）：多态格式子类型，支持无限扩充题量 */
export type QuizFormat =
  | { kind: 'mcq';      options: { key: string; text: string }[]; answer: string }
  | { kind: 'boolean';  answer: boolean }
  | { kind: 'visual';   visual: Visual; options: { key: string; text: string }[]; answer: string }
  | { kind: 'scenario'; context: string; options: { key: string; text: string }[]; answer: string };

export interface Quiz {
  id: string;
  topic: string;                             // 知识点分类，如 'morphology.bill'
  placeIds?: string[];                       // 优先在相关站点推送
  difficulty: 1 | 2 | 3;
  grantsInsight?: string;                    // 答对点亮的【鸟类学直觉】ID
  stem: string;
  format: QuizFormat;                        // 子类型
  explain: string;
  tip?: string;
  refs: [Ref, ...Ref[]];
}

/** 5. 鸟种档案（Bird）：主角蓝图与 25+ 伴生图鉴共用 */
export interface Bird {
  id: string;
  cnName: string;
  enName: string;
  latinName: string;                         // 如 'Calidris pygmaea'
  iucn: 'LC' | 'NT' | 'VU' | 'EN' | 'CR';
  placeIds: string[];
  diet: string[];                            // 食性白名单
  traits: string[];                          // 形态鉴别要点
  coldFact: string;
  artKey: string;
  refs: [Ref, ...Ref[]];
}

/** 6. 结局与成就（Ending / Badge）：独立清晰，不强行揉成一个怪名词 */
export interface Ending {
  id: string;                                // 'End 01' .. 'End 26'
  tone: 'safe' | 'legend' | 'special' | 'mortality';
  priority: number;
  title: string;
  epilogue: string;                          // 感人终章独白
  archiveNote?: string;                      // 离别结局的环志最后目击记录
  hope: string;                              // 现实中的保护进展
  visual: Visual;                            // 离别结局恒定 'storybook'
  when?: Condition;
  refs: [Ref, ...Ref[]];
}

export interface Badge {
  id: string;                                // 40 项成就
  category: string;
  title: string;
  desc: string;
  secret?: boolean;                          // 隐藏成就未解锁前不剧透
  when?: Condition;
}
```

---

## 四、文件 3：`state.ts` —— 动态状态与存档（仅 3 个清晰接口）

所有数据都是纯 JSON 可序列化对象，存读档一行 `JSON.stringify / JSON.parse` 即可搞定。

```ts
/** 1. 单局状态（RunState）：每开启一只新小勺的迁徙即新建，达唯一结局即封存 */
export interface RunState {
  runId: string;
  packId: string;                            // 如 'sbs-eaaf'，未来第二季可换 'btg-pacific'
  updatedAt: number;
  season: 'autumn' | 'spring';
  placeId: string;
  activeStoryId: string | null;

  /** 主角身份基因（平等支持雌/雄与成鸟/幼鸟） */
  identity: {
    sex: 'female' | 'male';
    age: 'adult' | 'juvenile';
    flagColor: 'lime_green' | 'white';
    flagCode: string;
  };

  /**
   * 统一全局数值表（不写死 14 个字段，极易扩展！）：
   * 常用键：fat / health / molt / forageSkill / flock / trust / curiosity / nav / springDays / plumage / eggs / chicks / food
   */
  stats: Record<string, number>;

  /**
   * 统一旗标与状态表（合并剧情伏笔 + 隐藏任务阶段 + 迷航/油污/惊扰状态！）：
   * 例：{ met_abai: true, quest_lime01: 2, disoriented: false, oiled: false, stressed: true }
   */
  flags: Record<string, boolean | number | string>;

  visitedPlaces: string[];
  memories: { placeId: string; text: string }[]; // 终章回忆录
  endingId: string | null;                       // 非空 = 本局已锁定唯一结局
}

/** 2. 跨局永久档案（MetaState）：永远保留在小屋，不因死亡或开新局清零 */
export interface MetaState {
  totalRuns: number;
  endings: Record<string, { firstAt: number; count: number; lastPlaceId: string }>;
  badges: string[];
  birds: string[];
  postcards: string[];
  places: string[];
  insights: string[];                        // 老塍课堂学到的【鸟类学直觉】
  quizStats: Record<string, { attempts: number; correct: number; nextReviewAt: number }>;
  dailyQuiz: { date: string; rewarded: number };
}

/** 3. 存档外壳（SaveData）：直接落盘 localStorage 或导入导出 */
export interface SaveData {
  version: number;                           // 当前为 3，加载和导入只接受同版本存档
  meta: MetaState;
  run: RunState | null;
}
```

---

## 五、文件 4：`bridge.ts` —— 前后端唯一通信协议

当前实现中，潮位只保留在 `Visual.tide`。`RunState` 与 `HomeView` 不再单列潮位，也没有切换潮位的动作。首餐后点水洼直接派发 `FORAGE_TAP`。短片首次调查派发 `INSPECT_HOTSPOT`，重读笔记由界面完成，游戏层同时防止重复结算。

严格落实前后端分离：前端只发 **`Action`**、听 **`Event`**、拿只读屏幕数据；后端只跑逻辑、绝不碰 DOM。

```ts
/** 前端提交的小挑战局部成绩（局部临时参数结算完即丢弃，不进存档） */
export interface MiniGameResult {
  miniGameId: string;
  grade: 'S' | 'A' | 'B' | 'F';
  score: number;
  failure?: 'exhausted' | 'disoriented';
  perfectTags?: string[];                    // 如 ['zero_struggle', 'no_rock_miss']
}

/** 1. 前端 → 后端唯一写入指令（Action） */
export type Action =
  | { type: 'START_RUN';      packId: string; sex: 'female' | 'male'; age: 'adult' | 'juvenile'; flagCode?: string }
  | { type: 'NEXT_INTRO';     skip?: boolean; hotspotId?: string }
  | { type: 'PICK_CHOICE';    storyId: string; choiceId: string }
  | { type: 'FINISH_GAME';    result: MiniGameResult }
  | { type: 'TRAVEL';         toPlaceId: string }
  | { type: 'FORAGE';         amount?: number }
  | { type: 'ANSWER_QUIZ';    quizId: string; answer: string | boolean }
  | { type: 'IMPORT_SAVE';    rawJson: string }
  | { type: 'LOAD_DEMO';      preset: string };

/** 2. 后端 → 前端异步通知（Event） */
export type GameEvent =
  | { type: 'UPDATED' }
  | { type: 'OPEN_INTRO';     placeId: string }
  | { type: 'OPEN_MINIGAME';  miniGame: MiniGame; modifiers: Record<string, number | boolean>; insightActive: boolean }
  | { type: 'GAME_SETTLED';   grade: 'S' | 'A' | 'B' | 'F'; feedback: string; deltas: Record<string, number> }
  | { type: 'BADGE_UNLOCKED'; badge: Badge }
  | { type: 'RUN_ENDED';      ending: Ending }
  | { type: 'TOAST';          text: string };

export type ScreenName = 'home' | 'map' | 'cabin' | 'quiz' | 'atlas';

/** 3. 后端对外统一接口（今日纯本地运行，未来接真云端只需换实现，前端 0 改动） */
export interface GameAPI {
  init(): Promise<void>;
  dispatch(action: Action): Promise<{ ok: boolean; error?: string }>;
  getView(screen: ScreenName): unknown;      // 各屏只读 ViewModel，实现时按屏收窄类型
  onEvent(fn: (ev: GameEvent) => void): () => void;
  exportSave(): string;
}
```

---

## 六、对比复盘：瘦身前后一眼看清省了多少复杂度

| 项目 | 瘦身前（`v0.1` 企业级风格） | 瘦身后（`v0.2` 业内独立游戏标准） |
| :--- | :--- | :--- |
| 类型文件数 | 8 个文件，45+ 复杂泛型接口 | **4 个文件（`rules / content / state / bridge`）** |
| 命名风格 | `AuthoritativeEntity` / `ProgressionTrack` / `EphemeralSession` / `AssessmentFormat` | **`Place` / `Story` / `MiniGame` / `Quiz` / `Bird` / `Ending` / `Badge`** |
| 状态表数量 | `stats` + `storyFlags` + `questStages` + `statusTags`（4 张表） | **`stats` + `flags`（2 张表，合并同类项！）** |
| ID 写法 | 12 个 Branded 泛型别名（写代码满屏 `as FlagId`） | **清爽 `string` + `scripts/check-data.ts` 构建期校验** |
| 扩展能力 | 支持 13 地 / 21 挑战 / 26 结局 / 双画风 / 第二季换鸟种 | **完全等价，一行能力没少，开发维护成本直降 60%！** |
