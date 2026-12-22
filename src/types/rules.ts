/**
 * src/types/rules.ts
 * 通用规则层：Condition（条件树）+ Effect（状态变更算子）
 * 全游戏剧情门控、航线解锁、小挑战结算、隐藏任务、成就与结局均复用此二上位类型。
 */

export type CompareOp = '==' | '!=' | '>' | '>=' | '<' | '<=';
export type FlagValue = boolean | number | string;

/** 上位条件树 */
export type Condition =
  | { readonly all: readonly Condition[] }
  | { readonly any: readonly Condition[] }
  | { readonly not: Condition }
  | { readonly stat: string; readonly op: CompareOp; readonly value: number }
  | { readonly flag: string; readonly op?: CompareOp; readonly value?: FlagValue }
  | { readonly identity: 'sex' | 'age' | 'flagColor'; readonly is: string }
  | { readonly place: string }
  | { readonly season: 'autumn' | 'spring' }
  | { readonly insight: string }
  | { readonly meta: 'ending' | 'badge' | 'bird' | 'place'; readonly has: string };

/** 上位状态变更算子 */
export type Effect =
  | { readonly addStat: string; readonly by: number }
  | { readonly setStat: string; readonly to: number }
  | { readonly setFlag: string; readonly to: FlagValue }
  | { readonly setLegFlag: { readonly color: 'lime_green' | 'white' | 'yellow' | 'orange'; readonly code?: string } }
  | { readonly setPlumage: 'breeding' | 'molting' | 'non_breeding' | 'juvenile' }
  | { readonly unlock: 'bird' | 'badge' | 'postcard' | 'insight'; readonly id: string }
  | { readonly moveTo: string; readonly season?: 'autumn' | 'spring' }
  | { readonly log: string }
  | { readonly endRun: string };
