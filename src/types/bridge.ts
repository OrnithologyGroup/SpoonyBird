/**
 * src/types/bridge.ts
 * 前后端唯一通信协议：Action（前端写指令）+ GameEvent（后端异步通知）+ 强类型五屏 ViewModel + GameAPI
 */

import type {
  Badge,
  Bird,
  Citation,
  Ending,
  IntroFrame,
  MiniGame,
  MiniGameOutcome,
  Place,
  PlumageKey,
  Quiz,
  Visual,
} from './content.ts';
import type { AgeClass, Identity, Sex } from './state.ts';

export type ScreenName = 'home' | 'map' | 'cabin' | 'quiz' | 'atlas';
export type ChallengeGrade = 'S' | 'A' | 'B' | 'F';

/** 前端完成小挑战后上报给后端的局部结果（局部临时参数结算后即销毁） */
export interface MiniGameResult {
  readonly miniGameId: string;
  readonly grade: ChallengeGrade;
  readonly score: number;
  readonly failure?: MiniGameOutcome['failure'];
  readonly perfectTags?: readonly string[];
  readonly chosenFlagCode?: string;        // 仅 GAME-02 环志上旗允许玩家选两位编码
}

/** 1. 前端 → 后端唯一写入指令（Action） */
export type Action =
  | { readonly type: 'START_RUN';       readonly packId: string; readonly sex: Sex; readonly age: AgeClass; readonly headstarted?: boolean; readonly flagCode?: string }
  | { readonly type: 'OPEN_INTRO';      readonly placeId?: string }
  | { readonly type: 'INSPECT_HOTSPOT'; readonly hotspotId: string }
  | { readonly type: 'NEXT_INTRO';      readonly skip?: boolean }
  | { readonly type: 'OPEN_STORY';      readonly storyId: string }
  | { readonly type: 'PICK_CHOICE';     readonly storyId: string; readonly choiceId: string }
  | { readonly type: 'CLOSE_STORY' }
  | { readonly type: 'CANCEL_MINIGAME' }
  | { readonly type: 'START_MINIGAME';  readonly miniGameId: string }
  | { readonly type: 'FINISH_MINIGAME'; readonly result: MiniGameResult }
  | { readonly type: 'FORAGE_TAP';      readonly spotId?: string }
  | { readonly type: 'CONVERT_FOOD_TO_FAT'; readonly foodAmount: number }
  | { readonly type: 'TRAVEL';          readonly routeId: string }
  | { readonly type: 'ENTER_MICRO';     readonly microPlaceId: string }
  | { readonly type: 'LEAVE_MICRO' }
  | { readonly type: 'ANSWER_QUIZ';     readonly quizId: string; readonly answer: string | boolean }
  | { readonly type: 'IMPORT_SAVE';     readonly rawJson: string }
  | { readonly type: 'RESET_RUN' }
  | { readonly type: 'LOAD_DEMO';       readonly preset: 'station1_ready' | 'station1_post_banding' };

/** 2. 后端 → 前端异步领域事件（GameEvent） */
export type GameEvent =
  | { readonly type: 'UPDATED' }
  | { readonly type: 'OPEN_INTRO';     readonly placeId: string; readonly frames: readonly IntroFrame[] }
  | { readonly type: 'OPEN_STORY';     readonly storyId: string }
  | { readonly type: 'OPEN_MINIGAME';  readonly miniGame: MiniGame; readonly modifiers: Readonly<Record<string, number | boolean>>; readonly insightActive: boolean; readonly flagCodePool: readonly string[] }
  | { readonly type: 'GAME_SETTLED';   readonly miniGameId: string; readonly grade: ChallengeGrade; readonly feedback: string; readonly statDeltas: Readonly<Record<string, number>> }
  | { readonly type: 'TRAVEL_STARTED'; readonly fromName: string; readonly toName: string; readonly drifted: boolean; readonly driftReason?: string; readonly km: number }
  | { readonly type: 'BADGE_UNLOCKED'; readonly badge: Badge }
  | { readonly type: 'BIRD_UNLOCKED';  readonly bird: Bird }
  | { readonly type: 'INSIGHT_GAINED'; readonly insightId: string; readonly label: string }
  | { readonly type: 'RUN_ENDED';      readonly ending: Ending }
  | { readonly type: 'TOAST';          readonly tone: 'info' | 'warm' | 'warn' | 'insight'; readonly text: string };

/* ======================== 强类型五屏只读 ViewModel ======================== */

export interface ChoiceView {
  readonly id: string;
  readonly label: string;
  readonly style: 'normal' | 'insight' | 'risky';
  readonly enabled: boolean;
  readonly lockHint?: string;
  readonly launchesMiniGame?: { readonly id: string; readonly title: string; readonly mode: 'storybook' | 'pixel' };
}

export interface ActiveStoryView {
  readonly id: string;
  readonly tone: 'nature' | 'crisis' | 'warm' | 'mystery';
  readonly title: string;
  readonly body: string;
  readonly footnote?: string;
  readonly visual: Visual;
  readonly choices: readonly ChoiceView[];
  readonly card?: { readonly conclusion: string; readonly action: string; readonly hope?: string };
  readonly citations: readonly Citation[];
}

export interface TaskPinView {
  readonly marker?: string;
  readonly prop?: string;
  readonly storyId: string;
  readonly title: string;
  readonly role: 'main' | 'branch';
  readonly completed: boolean;
  readonly locked: boolean;
  readonly miniGameMode?: 'storybook' | 'pixel';
}

export interface HomeView {
  readonly hasActiveRun: boolean;
  readonly needsIdentitySetup: boolean;
  readonly place: Place | null;
  readonly season: 'autumn' | 'spring';
  readonly identity: Identity | null;
  readonly plumage: PlumageKey;
  readonly stats: {
    readonly fat: number;
    readonly maxFat: number;
    readonly health: number;
    readonly food: number;
    readonly primaryProgressLabel: string;
    readonly primaryProgressValue: number;
    readonly flock: number;
    readonly trust: number;
    readonly curiosity: number;
    readonly nav: number;
  };
  readonly visual: Visual;
  readonly activeIntro: { readonly placeName: string; readonly frameIndex: number; readonly totalFrames: number; readonly frame: IntroFrame; readonly inspectedIds: readonly string[] } | null;
  readonly activeStory: ActiveStoryView | null;
  readonly tasks: readonly TaskPinView[];
  readonly microEntries: readonly { readonly id: string; readonly name: string; readonly unlocked: boolean }[];
  readonly canReturnFromMicro: boolean;
  readonly canReplayIntro: boolean;
  readonly canDepart: boolean;
  readonly departHint: string;
  readonly resolvedEnding: Ending | null;
  readonly memories: readonly { readonly placeId: string; readonly text: string }[];
  readonly unlockedInsights: readonly string[];
}

export interface MapNodeView {
  readonly id: string;
  readonly name: string;
  readonly enName: string;
  readonly kind: 'main' | 'branch' | 'micro';
  readonly parentId?: string;
  readonly mapPos: readonly [number, number];
  readonly state: 'done' | 'current' | 'available' | 'locked';
  readonly implemented: boolean;
  readonly badges: readonly string[];
  readonly hasSilverFeather: boolean;
}

export interface MapRouteOptionView {
  readonly routeId: string;
  readonly toPlaceId: string;
  readonly toName: string;
  readonly label: string;
  readonly style: 'main' | 'branch' | 'drift';
  readonly km: number;
  readonly implemented: boolean;
  readonly enabled: boolean;
  readonly disabledReason?: string;
  readonly driftWarning?: string;
}

export interface MapView {
  readonly currentPlaceName: string;
  readonly distanceKm: number;
  readonly season: 'autumn' | 'spring';
  readonly nodes: readonly MapNodeView[];
  readonly edges: readonly { readonly from: string; readonly to: string; readonly style: 'main' | 'branch' | 'drift'; readonly traversed: boolean }[];
  readonly outboundOptions: readonly MapRouteOptionView[];
}

export interface CabinView {
  readonly totalRuns: number;
  readonly endingsUnlocked: number;
  readonly endingsTotal: number;
  readonly endings: readonly { readonly id: string; readonly code: string; readonly title: string; readonly tone: Ending['tone']; readonly unlocked: boolean; readonly count: number; readonly epilogue?: string; readonly hope?: string }[];
  readonly badgesUnlocked: number;
  readonly badgesTotal: number;
  readonly badges: readonly { readonly id: string; readonly category: Badge['category']; readonly title: string; readonly desc: string; readonly unlocked: boolean; readonly secret: boolean }[];
  readonly postcards: readonly { readonly id: string; readonly placeName: string; readonly unlocked: boolean }[];
  readonly birdsCount: { readonly unlocked: number; readonly total: number };
  readonly citations: readonly Citation[];
}

export interface QuizView {
  readonly date: string;
  readonly rewardedToday: number;
  readonly dailyLimit: number;
  readonly streak: number;
  readonly totalFoodEarned: number;
  readonly question: (Quiz & { readonly citations: readonly Citation[] }) | null;
  readonly totalQuestions: number;
  readonly masteredCount: number;
  readonly unlockedInsights: readonly { readonly id: string; readonly label: string }[];
}

export interface AtlasView {
  readonly unlockedCount: number;
  readonly totalCount: number;
  readonly currentPlaceId: string | null;
  readonly birds: readonly {
    readonly bird: Bird;
    readonly unlocked: boolean;
    readonly atCurrentPlace: boolean;
    readonly citations: readonly Citation[];
  }[];
}

export interface ScreenViewMap {
  readonly home: HomeView;
  readonly map: MapView;
  readonly cabin: CabinView;
  readonly quiz: QuizView;
  readonly atlas: AtlasView;
}

export interface DispatchResult {
  readonly ok: boolean;
  readonly error?: string;
  readonly errorCode?: string;
}

/** 3. 后端对外统一接口（今日纯本地运行，未来接真云端只换实现，前端 0 改动） */
export interface GameAPI {
  init(): Promise<void>;
  dispatch(action: Action): Promise<DispatchResult>;
  getView<S extends ScreenName>(screen: S): ScreenViewMap[S];
  onEvent(fn: (ev: GameEvent) => void): () => void;
  exportSave(): string;
  getCitation(id: string): Citation | undefined;
  getFlagCodePool(): readonly string[];
}
