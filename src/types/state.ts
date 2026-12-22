/**
 * src/types/state.ts
 * 动态运行状态与双层存档（纯 JSON 可序列化，零类实例引用）
 */

import type { FlagValue } from './rules.ts';
import type { PlumageKey } from './content.ts';

export type Sex = 'female' | 'male';
export type AgeClass = 'adult' | 'juvenile';
export type FlagColor = 'lime_green' | 'white' | 'yellow' | 'orange';

/** 主角单局身份基因 */
export interface Identity {
  readonly sex: Sex;
  readonly age: AgeClass;
  readonly flagColor: FlagColor | null;    // 环志前为 null（白旗幼鸟开局即 'white'）
  readonly flagCode: string | null;        // 两位刻字码，如 'E7' / 'W3'
}

/** 1. 单局状态（RunState）：每开启新迁徙即重置，达唯一结局即封存 */
export interface RunState {
  readonly runId: string;
  readonly packId: string;
  readonly startedAt: number;
  readonly updatedAt: number;
  readonly season: 'autumn' | 'spring';
  readonly placeId: string;
  readonly plumage: PlumageKey;
  readonly tide: 'low' | 'high';
  readonly distanceKm: number;
  readonly identity: Identity;
  readonly activeStoryId: string | null;
  readonly completedStories: readonly string[];
  readonly completedGames: Readonly<Record<string, 'S' | 'A' | 'B' | 'F'>>;
  readonly introFrameIndex: number | null; // 非 null 表示当前正处于该地到站短片的第几镜
  readonly seenIntros: readonly string[];
  readonly inspectedHotspots: readonly string[];
  /**
   * 统一全局数值表（受 balance.json 上下界约束）：
   * fat / health / molt / forageSkill / flock / trust / curiosity / nav / springDays / plumageGlow / eggs / chicks / food
   */
  readonly stats: Readonly<Record<string, number>>;
  /**
   * 统一旗标与状态表（合并伏笔、隐藏任务阶段、迷航/油污/惊扰状态）
   */
  readonly flags: Readonly<Record<string, FlagValue>>;
  readonly visitedPlaces: readonly string[];
  readonly memories: readonly { readonly placeId: string; readonly text: string; readonly at: number }[];
  readonly endingId: string | null;
}

/** 2. 跨局永久档案（MetaState）：永远留在小屋，不因死亡或开新局清零 */
export interface MetaState {
  readonly totalRuns: number;
  readonly endings: Readonly<Record<string, { readonly firstAt: number; readonly count: number; readonly lastPlaceId: string }>>;
  readonly badges: readonly string[];
  readonly birds: readonly string[];
  readonly postcards: readonly string[];
  readonly places: readonly string[];
  readonly insights: readonly string[];
  readonly quizStats: Readonly<Record<string, { readonly attempts: number; readonly correct: number; readonly nextReviewAt: number }>>;
  readonly dailyQuiz: { readonly date: string; readonly rewarded: number; readonly streak: number; readonly totalFoodEarned: number };
  readonly readCitations: readonly string[];
}

/** 3. 存档外壳（SaveData） */
export interface SaveData {
  readonly version: number;
  readonly savedAt: number;
  readonly meta: MetaState;
  readonly run: RunState | null;
}
