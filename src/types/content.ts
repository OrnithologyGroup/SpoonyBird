/**
 * src/types/content.ts
 * 静态只读内容层（从 src/data/ 加载，运行期不可变）
 * 所有科普实体强制挂载非空 refs 科学引文；所有视觉指示走画风无关的 Visual。
 */

import type { Condition, Effect } from './rules.ts';

export type SourceTier = 'T1' | 'T2' | 'T3';
export type IUCNStatus = 'LC' | 'NT' | 'VU' | 'EN' | 'CR';
export type RenderMode = 'storybook' | 'pixel';
export type PlumageKey = 'breeding' | 'molting' | 'non_breeding' | 'juvenile';
export type ActorPose = 'idle' | 'eat' | 'fly' | 'roost' | 'trapped' | 'dance' | 'brood' | 'broken_wing';

/** 单条权威引文挂载 */
export interface Ref {
  readonly citationId: string;
  readonly note?: string;
}

/** 参考文献主记录（src/data/global/citations.json） */
export interface Citation {
  readonly id: string;
  readonly tier: SourceTier;
  readonly authors: string;
  readonly year: number;
  readonly title: string;
  readonly publisher: string;
  readonly url?: string;
}

/** 全局科学事实常量（src/data/global/facts.json，通过 {{fact.xxx}} 插值） */
export interface FactEntry {
  readonly value: string;
  readonly shortValue?: string;
  readonly asOfYear: number;
  readonly citationId: string;
}

/** IOC / 中国鸟类名录第四版标准分类白名单（src/data/global/taxonomy.json） */
export interface TaxonEntry {
  readonly id: string;
  readonly cnName: string;
  readonly enName: string;
  readonly latinName: string;
  readonly order: string;
  readonly family: string;
  readonly iucn: IUCNStatus;
}

/** 全局数值与平衡配置（src/data/global/balance.json） */
export interface BalanceConfig {
  readonly statCaps: Readonly<Record<string, { readonly min: number; readonly max: number }>>;
  readonly identityPresets: Readonly<Record<string, {
    readonly maxFatCap: number;
    readonly agilityMod: number;
    readonly initialStats: Readonly<Record<string, number>>;
    readonly initialPlumage: PlumageKey;
  }>>;
  readonly dailyRewardedQuizLimit: number;
  readonly quizRewardCorrectFood: number;
  readonly quizRewardWrongFood: number;
  readonly forageFoodPerTap: number;
  readonly foodToFatRatio: number;
}

/**
 * 画风无关视觉语义指令（Style E 主绘本 × Style D 俏皮像素）
 * 后端只填语义，前端渲染适配器负责翻译为具体美术资源。
 */
export interface Visual {
  readonly mode?: RenderMode;
  readonly scene?: string;
  readonly pose?: ActorPose;
  readonly weather?: 'clear' | 'mist' | 'storm' | 'blizzard' | 'neon_rain' | 'oil_haze';
  readonly tide?: 'low' | 'high';
  readonly prop?: string;
}

/** 航线有向边 */
export interface Route {
  readonly id: string;
  readonly to: string;
  readonly label: string;
  readonly season: 'autumn' | 'spring' | 'both';
  readonly style: 'main' | 'branch' | 'drift';
  readonly km: number;
  readonly when?: Condition;
  readonly costs: readonly Effect[];
  readonly driftWhen?: Condition;          // 满足时触发浓雾/台风偏航至 driftTo
  readonly driftTo?: string;
  readonly driftReason?: string;
  readonly transitStoryId?: string;
}

/** 到站短片单镜（一地四镜 / 微场景三镜） */
export interface IntroHotspot {
  readonly id: string;
  readonly x: number;                      // 0..100 百分比
  readonly y: number;                      // 0..100 百分比
  readonly label: string;
  readonly detailTitle: string;
  readonly detailBody: string;
  readonly effects?: readonly Effect[];
}

export interface IntroFrame {
  readonly theme: 'map' | 'nature' | 'culture' | 'birds';
  readonly title: string;
  readonly text: string;
  readonly visual: Visual;
  readonly hotspots: readonly IntroHotspot[];
}

/** 1. 地点档案（Place）：主站 / 地理支站 / 站内微场景统一模型 */
export interface Place {
  readonly id: string;
  readonly order: number;
  readonly kind: 'main' | 'branch' | 'micro';
  readonly parentId?: string;
  readonly name: string;
  readonly enName: string;
  readonly subtitle: string;
  readonly coord: readonly [number, number];
  readonly mapPos: readonly [number, number];
  readonly badges: readonly string[];
  readonly foods: readonly string[];
  readonly threats: readonly string[];
  readonly birdIds: readonly string[];
  readonly routes: readonly Route[];
  readonly intro: readonly IntroFrame[];
  readonly entryStoryId: string;
  readonly mainStoryIds: readonly string[];
  readonly branchStoryIds: readonly string[];
  readonly visual: Visual;
  readonly refs: readonly [Ref, ...Ref[]];
}

/** 2. 剧情选项与卡片（Story / Storylet） */
export interface Choice {
  readonly id: string;
  readonly label: string;
  readonly style?: 'normal' | 'insight' | 'risky';
  readonly visibleWhen?: Condition;
  readonly enabledWhen?: Condition;
  readonly lockHint?: string;
  readonly outcome: string;
  readonly effects: readonly Effect[];
  readonly miniGameId?: string;
  readonly nextStoryId?: string | null;
}

export interface Story {
  readonly marker?: string;
  readonly id: string;
  readonly placeId: string;
  readonly role: 'main' | 'branch' | 'arrival' | 'transit';
  readonly tone: 'nature' | 'crisis' | 'warm' | 'mystery';
  readonly threatCode?: string;
  readonly title: string;
  readonly body: string;
  readonly footnote?: string;
  readonly when?: Condition;
  readonly repeatable?: boolean;
  readonly visual: Visual;
  readonly choices: readonly Choice[];
  readonly card?: {
    readonly conclusion: string;
    readonly action: string;
    readonly hope?: string;
  };
  readonly refs: readonly [Ref, ...Ref[]];
}

/** 3. 小挑战配置（5 套通用微引擎判别联合） */
export type MiniGameConfig =
  | { readonly engine: 'ForageGrid';    readonly cols: number; readonly rows: number; readonly sec: number; readonly steps?: number; readonly hazards: readonly string[]; readonly targetScore: readonly [number, number, number] }
  | { readonly engine: 'FlightLane';    readonly lanes: number; readonly sec: number; readonly drift: number; readonly hazards: readonly string[]; readonly targetScore: readonly [number, number, number] }
  | { readonly engine: 'RhythmBalance'; readonly sec: number; readonly targets: number; readonly restraint?: boolean; readonly patrol?: boolean; readonly allowFlagCodePick?: boolean; readonly targetScore: readonly [number, number, number] }
  | { readonly engine: 'DualMeter';     readonly sec: number; readonly axes: readonly [string, string]; readonly safeMin: number; readonly safeMax: number; readonly targetScore: readonly [number, number, number] }
  | { readonly engine: 'CompassPuzzle'; readonly rings: number; readonly toleranceDeg: number; readonly holdSec: number; readonly targetScore: readonly [number, number, number] };

export interface MiniGameOutcome {
  readonly failure?: 'exhausted' | 'disoriented';
  readonly grade: 'S' | 'A' | 'B' | 'F';
  readonly when?: Condition;
  readonly feedback: string;
  readonly effects: readonly Effect[];
  readonly nextStoryId?: string | null;
}

export interface MiniGame {
  readonly id: string;
  readonly placeId: string;
  readonly title: string;
  readonly tip: string;
  readonly config: MiniGameConfig;
  readonly insightId?: string;
  readonly insightHint?: string;
  readonly visual: Visual;
  readonly outcomes: readonly MiniGameOutcome[];
  readonly refs: readonly [Ref, ...Ref[]];
}

/** 4. 多态题库（Quiz） */
export type QuizFormat =
  | { readonly kind: 'mcq';      readonly options: readonly { readonly key: string; readonly text: string }[]; readonly answer: string }
  | { readonly kind: 'boolean';  readonly answer: boolean }
  | { readonly kind: 'visual';   readonly visual: Visual; readonly options: readonly { readonly key: string; readonly text: string }[]; readonly answer: string }
  | { readonly kind: 'scenario'; readonly context: string; readonly options: readonly { readonly key: string; readonly text: string }[]; readonly answer: string };

export interface Quiz {
  readonly id: string;
  readonly topic: string;
  readonly topicLabel: string;
  readonly placeIds?: readonly string[];
  readonly difficulty: 1 | 2 | 3;
  readonly grantsInsight?: string;
  readonly insightLabel?: string;
  readonly stem: string;
  readonly format: QuizFormat;
  readonly explain: string;
  readonly tip?: string;
  readonly refs: readonly [Ref, ...Ref[]];
}

/** 5. 鸟种档案（Bird） */
export interface Bird {
  readonly id: string;
  readonly catalogNo: string;
  readonly cnName: string;
  readonly enName: string;
  readonly latinName: string;
  readonly iucn: IUCNStatus;
  readonly placeIds: readonly string[];
  readonly diet: readonly string[];
  readonly traits: readonly string[];
  readonly coldFact: string;
  readonly artKey: string;
  readonly artSimplificationNote?: string;
  readonly refs: readonly [Ref, ...Ref[]];
}

/** 6. 结局（Ending）与成就（Badge） */
export interface Ending {
  readonly id: string;
  readonly code: string;
  readonly tone: 'safe' | 'legend' | 'special' | 'mortality';
  readonly priority: number;
  readonly title: string;
  readonly subtitle: string;
  readonly epilogue: string;
  readonly archiveNote?: string;
  readonly hope: string;
  readonly visual: Visual;
  readonly when?: Condition;
  readonly refs: readonly [Ref, ...Ref[]];
}

export interface Badge {
  readonly id: string;
  readonly category: 'journey' | 'challenge' | 'explore' | 'reflection' | 'bond' | 'scholar';
  readonly title: string;
  readonly desc: string;
  readonly secret?: boolean;
  readonly when?: Condition;
}

/** 剧本包清单与整合后的只读包对象 */
export interface PackManifest {
  readonly id: string;
  readonly title: string;
  readonly protagonistBirdId: string;
  readonly startPlaceId: string;
  readonly headstartStartPlaceId: string;
  readonly implementedPlaceIds: readonly string[];
  readonly flagCodePool: readonly string[];
}

export interface ContentPack {
  readonly manifest: PackManifest;
  readonly citations: Readonly<Record<string, Citation>>;
  readonly facts: Readonly<Record<string, FactEntry>>;
  readonly taxonomy: Readonly<Record<string, TaxonEntry>>;
  readonly balance: BalanceConfig;
  readonly places: Readonly<Record<string, Place>>;
  readonly stories: Readonly<Record<string, Story>>;
  readonly minigames: Readonly<Record<string, MiniGame>>;
  readonly quizzes: Readonly<Record<string, Quiz>>;
  readonly birds: Readonly<Record<string, Bird>>;
  readonly endings: Readonly<Record<string, Ending>>;
  readonly badges: Readonly<Record<string, Badge>>;
}
