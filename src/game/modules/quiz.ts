/**
 * src/game/modules/quiz.ts
 * 导师老塍小课堂：多态判题、每日奖励配额防刷、间隔复习调度与【鸟类学知识直觉】解锁。
 */

import type {
  Badge,
  ContentPack,
  MetaState,
  Quiz,
  SaveData,
} from '../../types/index.ts';
import { clampStat } from '../core/rules.ts';
import { formatDateKey } from '../core/save.ts';
import { evaluateAutoBadges, type ModuleError } from './run.ts';
import { recordReadCitations } from './story.ts';

const MS_MINUTE = 60 * 1000;
const MS_HOUR = 60 * MS_MINUTE;
const MS_DAY = 24 * MS_HOUR;

export function syncDailyQuizDate(meta: MetaState, now: number): MetaState {
  const today = formatDateKey(now);
  if (meta.dailyQuiz.date === today) return meta;
  return {
    ...meta,
    dailyQuiz: {
      date: today,
      rewarded: 0,
      streak: meta.dailyQuiz.streak,
      totalFoodEarned: meta.dailyQuiz.totalFoodEarned,
    },
  };
}

/**
 * 选题策略：先让未作答题完整轮换，再进入直觉学习与间隔复习。
 * 未答题按内容包顺序依次出现，重开课堂不会跳题，老存档也能立即进入新增题。
 */
export function selectNextQuiz(state: SaveData, pack: ContentPack, now: number): Quiz | null {
  const currentPlaceId = state.run?.placeId ?? pack.manifest.startPlaceId;
  const visited = state.run?.visitedPlaces ?? [currentPlaceId];
  const all = Object.values(pack.quizzes).filter((q) => !q.placeIds ||
    q.placeIds.includes(pack.manifest.startPlaceId) || q.placeIds.some((id) => visited.includes(id)));
  if (all.length === 0) return null;
  const unseen = all.filter((q) => !state.meta.quizStats[q.id]);
  if (unseen.length > 0) {
    const insightCandidates = unseen.filter((q) =>
      Boolean(q.grantsInsight && !state.meta.insights.includes(q.grantsInsight)),
    );
    const candidates = insightCandidates.length > 0 ? insightCandidates : unseen;
    return candidates.find((q) => q.placeIds?.includes(currentPlaceId)) ?? candidates[0];
  }

  const scoreQuiz = (q: Quiz): number => {
    const stat = state.meta.quizStats[q.id];
    const mastered = Boolean(stat && stat.correct > 0);
    const inCurrentPlace = Boolean(q.placeIds && q.placeIds.includes(currentPlaceId));
    const hasUnownedInsight = Boolean(q.grantsInsight && !state.meta.insights.includes(q.grantsInsight));
    const isDue = !stat || stat.nextReviewAt <= now;

    let score = 0;
    if (hasUnownedInsight) score += 100;
    if (inCurrentPlace) score += 40;
    if (!mastered) score += 30;
    if (isDue) score += 15;
    if (!stat) score += 10;
    // 同优先级下按错误率/作答次数微调，确保题库轮换自然
    if (stat) score -= stat.attempts * 2;
    return score;
  };

  let best = all[0];
  let bestScore = scoreQuiz(best);
  for (let i = 1; i < all.length; i += 1) {
    const candidate = all[i];
    const sc = scoreQuiz(candidate);
    if (sc > bestScore) {
      best = candidate;
      bestScore = sc;
    }
  }
  return best;
}

export interface AnswerQuizResult {
  readonly ok: true;
  readonly state: SaveData;
  readonly quiz: Quiz;
  readonly correct: boolean;
  readonly foodEarned: number;
  readonly withinDailyQuota: boolean;
  readonly gainedInsight: { readonly id: string; readonly label: string } | null;
  readonly unlockedBadges: readonly Badge[];
}

function checkQuizAnswer(quiz: Quiz, answer: string | boolean): boolean {
  if (quiz.format.kind === 'boolean') {
    return typeof answer === 'boolean' && answer === quiz.format.answer;
  }
  return typeof answer === 'string' && answer === quiz.format.answer;
}

function computeNextReviewDelayMs(correctCountAfter: number, isCorrect: boolean): number {
  if (!isCorrect) return 10 * MS_MINUTE;
  if (correctCountAfter === 1) return 12 * MS_HOUR;
  if (correctCountAfter === 2) return 3 * MS_DAY;
  return 7 * MS_DAY;
}

export function answerQuiz(
  state: SaveData,
  pack: ContentPack,
  quizId: string,
  answer: string | boolean,
  now: number,
): AnswerQuizResult | ModuleError {
  const quiz = pack.quizzes[quizId];
  if (!quiz) {
    return { ok: false, errorCode: 'UNKNOWN_QUIZ', error: `未找到题目：${quizId}` };
  }

  const syncedMeta = syncDailyQuizDate(state.meta, now);
  const correct = checkQuizAnswer(quiz, answer);

  const withinDailyQuota = syncedMeta.dailyQuiz.rewarded < pack.balance.dailyRewardedQuizLimit;
  const foodEarned = withinDailyQuota
    ? (correct ? pack.balance.quizRewardCorrectFood : pack.balance.quizRewardWrongFood)
    : 0;

  const prevStat = syncedMeta.quizStats[quizId];
  const nextCorrectCount = (prevStat?.correct ?? 0) + (correct ? 1 : 0);
  const nextAttempts = (prevStat?.attempts ?? 0) + 1;
  const nextReviewAt = now + computeNextReviewDelayMs(nextCorrectCount, correct);

  let gainedInsight: { readonly id: string; readonly label: string } | null = null;
  let nextInsights = syncedMeta.insights;
  if (correct && quiz.grantsInsight && !syncedMeta.insights.includes(quiz.grantsInsight)) {
    nextInsights = [...syncedMeta.insights, quiz.grantsInsight];
    gainedInsight = {
      id: quiz.grantsInsight,
      label: quiz.insightLabel ?? quiz.grantsInsight,
    };
  }

  let nextMeta: MetaState = recordReadCitations(
    {
      ...syncedMeta,
      insights: nextInsights,
      quizStats: {
        ...syncedMeta.quizStats,
        [quizId]: {
          attempts: nextAttempts,
          correct: nextCorrectCount,
          nextReviewAt,
        },
      },
      dailyQuiz: {
        date: syncedMeta.dailyQuiz.date,
        rewarded: syncedMeta.dailyQuiz.rewarded + (withinDailyQuota ? 1 : 0),
        streak: correct ? syncedMeta.dailyQuiz.streak + 1 : 0,
        totalFoodEarned: syncedMeta.dailyQuiz.totalFoodEarned + foodEarned,
      },
    },
    quiz.refs,
  );

  let nextRun = state.run;
  if (nextRun && !nextRun.endingId && foodEarned > 0) {
    const prevFood = nextRun.stats.food ?? 0;
    const nextFood = clampStat('food', prevFood + foodEarned, nextRun.identity, pack.balance);
    nextRun = {
      ...nextRun,
      updatedAt: now,
      stats: { ...nextRun.stats, food: nextFood },
    };
  }

  let nextState: SaveData = {
    ...state,
    savedAt: now,
    meta: nextMeta,
    run: nextRun,
  };

  const autoBadges = evaluateAutoBadges(nextState, pack);
  nextState = autoBadges.state;

  return {
    ok: true,
    state: nextState,
    quiz,
    correct,
    foodEarned,
    withinDailyQuota,
    gainedInsight,
    unlockedBadges: autoBadges.newlyUnlockedBadges,
  };
}
