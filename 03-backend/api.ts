/**
 * 03-backend/api.ts
 * 后端统一外观实现（LocalGameAPI）：严格实现 GameAPI 协议，
 * 收拢所有 Action 校验、模块调度、领域事件广播与本地持久化。
 * 零 DOM 依赖，可直接在浏览器或 Node 测试环境独立运行。
 */

import type {
  Action,
  Citation,
  ContentPack,
  DispatchResult,
  GameAPI,
  GameEvent,
  ScreenName,
  ScreenViewMap,
} from '../01-types/index.ts';
import { loadPack } from './core/loader.ts';
import { createBrowserStorage, DEFAULT_STORAGE_KEY, parseSaveJson, type StorageAdapter } from './core/save.ts';
import { GameStore } from './core/store.ts';
import { finishMiniGame, startMiniGame } from './modules/minigame.ts';
import { answerQuiz } from './modules/quiz.ts';
import { buildDemoPreset, resetRun, startRun } from './modules/run.ts';
import { closeStory, openStory, pickChoice } from './modules/story.ts';
import {
  convertFoodToFat,
  enterMicro,
  forageTap,
  inspectHotspot,
  leaveMicro,
  nextIntro,
  openIntro,
  toggleTide,
  travelRoute,
} from './modules/travel.ts';
import {
  buildAtlasView,
  buildCabinView,
  buildHomeView,
  buildMapView,
  buildQuizView,
} from './modules/views.ts';

export interface CreateGameAPIOptions {
  readonly packId?: string;
  readonly storage?: StorageAdapter;
  readonly storageKey?: string;
  readonly now?: () => number;
}

export class LocalGameAPI implements GameAPI {
  private readonly pack: ContentPack;
  private readonly store: GameStore;
  private readonly nowFn: () => number;
  private initialized = false;

  constructor(options: CreateGameAPIOptions = {}) {
    this.pack = loadPack(options.packId ?? 'sbs-eaaf');
    this.nowFn = options.now ?? (() => Date.now());
    const storage = options.storage ?? createBrowserStorage();
    this.store = new GameStore(storage, this.nowFn(), options.storageKey ?? DEFAULT_STORAGE_KEY);
  }

  async init(): Promise<void> {
    if (this.initialized) return;
    this.store.loadFromStorage(this.nowFn());
    this.initialized = true;
    this.store.emit({ type: 'UPDATED' });
  }

  private emitIntroIfOpened(placeId: string | null): void {
    if (!placeId) return;
    const place = this.pack.places[placeId];
    if (place && place.intro.length > 0) {
      this.store.emit({ type: 'OPEN_INTRO', placeId, frames: place.intro });
    }
  }

  async dispatch(action: Action): Promise<DispatchResult> {
    if (!this.initialized) {
      await this.init();
    }
    const now = this.nowFn();
    const state = this.store.getState();

    switch (action.type) {
      case 'START_RUN': {
        const res = startRun(
          state,
          this.pack,
          {
            packId: action.packId,
            sex: action.sex,
            age: action.age,
            headstarted: action.headstarted,
            flagCode: action.flagCode,
          },
          now,
        );
        if (!res.ok) return { ok: false, errorCode: res.errorCode, error: res.error };
        this.store.setActiveMiniGameId(null);
        this.store.setState(res.state);
        this.emitIntroIfOpened(res.openedIntroPlaceId);
        this.store.emit({ type: 'UPDATED' });
        return { ok: true };
      }

      case 'OPEN_INTRO': {
        const res = openIntro(state, this.pack, action.placeId, now);
        if (!res.ok) return { ok: false, errorCode: res.errorCode, error: res.error };
        this.store.setState(res.state);
        this.emitIntroIfOpened(res.placeId);
        this.store.emit({ type: 'UPDATED' });
        return { ok: true };
      }

      case 'INSPECT_HOTSPOT': {
        const res = inspectHotspot(state, this.pack, action.hotspotId, now);
        if (!res.ok) return { ok: false, errorCode: res.errorCode, error: res.error };
        this.store.setState(res.state);
        for (const bird of res.unlockedBirds) {
          this.store.emit({ type: 'BIRD_UNLOCKED', bird });
        }
        for (const badge of res.unlockedBadges) {
          this.store.emit({ type: 'BADGE_UNLOCKED', badge });
        }
        if (res.firstInspect) {
          this.store.emit({
            type: 'TOAST',
            tone: 'info',
            text: `已探索：${res.hotspot.detailTitle}`,
          });
        }
        this.store.emit({ type: 'UPDATED' });
        return { ok: true };
      }

      case 'NEXT_INTRO': {
        const res = nextIntro(state, this.pack, action.skip, now);
        if (!res.ok) return { ok: false, errorCode: res.errorCode, error: res.error };
        this.store.setState(res.state);
        this.store.emit({ type: 'UPDATED' });
        return { ok: true };
      }

      case 'OPEN_STORY': {
        const res = openStory(state, this.pack, action.storyId, now);
        if (!res.ok) return { ok: false, errorCode: res.errorCode, error: res.error };
        this.store.setState(res.state);
        this.store.emit({ type: 'OPEN_STORY', storyId: res.storyId });
        this.store.emit({ type: 'UPDATED' });
        return { ok: true };
      }

      case 'CLOSE_STORY': {
        const next = closeStory(state, this.pack, now);
        this.store.setState(next);
        this.store.emit({ type: 'UPDATED' });
        return { ok: true };
      }

      case 'PICK_CHOICE': {
        const res = pickChoice(state, this.pack, action.storyId, action.choiceId, now);
        if (!res.ok) return { ok: false, errorCode: res.errorCode, error: res.error };
        this.store.setState(res.state);

        if (res.outcomeText) {
          this.store.emit({ type: 'TOAST', tone: 'warm', text: res.outcomeText });
        }
        for (const bird of res.unlockedBirds) {
          this.store.emit({ type: 'BIRD_UNLOCKED', bird });
        }
        for (const badge of res.unlockedBadges) {
          this.store.emit({ type: 'BADGE_UNLOCKED', badge });
        }
        for (const insightId of res.unlockedInsights) {
          this.store.emit({ type: 'INSIGHT_GAINED', insightId, label: insightId });
        }

        if (res.launchMiniGameId) {
          const mgRes = startMiniGame(res.state, this.pack, res.launchMiniGameId);
          if (mgRes.ok) {
            this.store.setActiveMiniGameId(mgRes.miniGame.id);
            this.store.emit({
              type: 'OPEN_MINIGAME',
              miniGame: mgRes.miniGame,
              modifiers: mgRes.modifiers,
              insightActive: mgRes.insightActive,
              flagCodePool: mgRes.flagCodePool,
            });
          }
        } else if (res.resolvedEnding) {
          this.store.emit({ type: 'RUN_ENDED', ending: res.resolvedEnding });
        } else if (res.chainedStoryId) {
          this.store.emit({ type: 'OPEN_STORY', storyId: res.chainedStoryId });
        } else if (res.openedIntroPlaceId) {
          this.emitIntroIfOpened(res.openedIntroPlaceId);
        }

        this.store.emit({ type: 'UPDATED' });
        return { ok: true };
      }

      case 'START_MINIGAME': {
        const res = startMiniGame(state, this.pack, action.miniGameId);
        if (!res.ok) return { ok: false, errorCode: res.errorCode, error: res.error };
        this.store.setActiveMiniGameId(res.miniGame.id);
        this.store.emit({
          type: 'OPEN_MINIGAME',
          miniGame: res.miniGame,
          modifiers: res.modifiers,
          insightActive: res.insightActive,
          flagCodePool: res.flagCodePool,
        });
        return { ok: true };
      }

      case 'FINISH_MINIGAME': {
        const res = finishMiniGame(
          state,
          this.pack,
          this.store.getActiveMiniGameId(),
          action.result,
          now,
        );
        if (!res.ok) return { ok: false, errorCode: res.errorCode, error: res.error };
        this.store.setActiveMiniGameId(null);
        this.store.setState(res.state);

        this.store.emit({
          type: 'GAME_SETTLED',
          miniGameId: res.miniGameId,
          grade: res.grade,
          feedback: res.feedback,
          statDeltas: res.statDeltas,
        });
        for (const bird of res.unlockedBirds) {
          this.store.emit({ type: 'BIRD_UNLOCKED', bird });
        }
        for (const badge of res.unlockedBadges) {
          this.store.emit({ type: 'BADGE_UNLOCKED', badge });
        }
        if (res.resolvedEnding) {
          this.store.emit({ type: 'RUN_ENDED', ending: res.resolvedEnding });
        } else if (res.chainedStoryId) {
          this.store.emit({ type: 'OPEN_STORY', storyId: res.chainedStoryId });
        }
        this.store.emit({ type: 'UPDATED' });
        return { ok: true };
      }

      case 'FORAGE_TAP': {
        const res = forageTap(state, this.pack, now);
        if (!res.ok) return { ok: false, errorCode: res.errorCode, error: res.error };
        this.store.setState(res.state);
        this.store.emit({
          type: 'TOAST',
          tone: 'info',
          text: `浅水横扫收获小虫！食物 +${res.gainedFood}`,
        });
        this.store.emit({ type: 'UPDATED' });
        return { ok: true };
      }

      case 'CONVERT_FOOD_TO_FAT': {
        const res = convertFoodToFat(state, this.pack, action.foodAmount, now);
        if (!res.ok) return { ok: false, errorCode: res.errorCode, error: res.error };
        this.store.setState(res.state);
        this.store.emit({
          type: 'TOAST',
          tone: 'warm',
          text: `消化储能：食物 -${res.spentFood} → 体脂 +${res.gainedFat}`,
        });
        this.store.emit({ type: 'UPDATED' });
        return { ok: true };
      }

      case 'TOGGLE_TIDE': {
        const res = toggleTide(state, now);
        if (!res.ok) return { ok: false, errorCode: res.errorCode, error: res.error };
        this.store.setState(res.state);
        this.store.emit({
          type: 'TOAST',
          tone: 'info',
          text: res.tide === 'low' ? '潮水退去，浅水泥滩重新露出！' : '海水涨潮，鸟群移往高潮栖息沙洲。',
        });
        this.store.emit({ type: 'UPDATED' });
        return { ok: true };
      }

      case 'TRAVEL': {
        const res = travelRoute(state, this.pack, action.routeId, now);
        if (!res.ok) return { ok: false, errorCode: res.errorCode, error: res.error };
        this.store.setActiveMiniGameId(null);
        this.store.setState(res.state);
        this.store.emit({
          type: 'TRAVEL_STARTED',
          fromName: res.fromName,
          toName: res.toName,
          drifted: res.drifted,
          driftReason: res.driftReason,
          km: res.km,
        });
        for (const badge of res.unlockedBadges) {
          this.store.emit({ type: 'BADGE_UNLOCKED', badge });
        }
        if (res.openedIntroPlaceId) {
          this.emitIntroIfOpened(res.openedIntroPlaceId);
        } else if (res.openedStoryId) {
          this.store.emit({ type: 'OPEN_STORY', storyId: res.openedStoryId });
        }
        this.store.emit({ type: 'UPDATED' });
        return { ok: true };
      }

      case 'ENTER_MICRO': {
        const res = enterMicro(state, this.pack, action.microPlaceId, now);
        if (!res.ok) return { ok: false, errorCode: res.errorCode, error: res.error };
        this.store.setState(res.state);
        this.emitIntroIfOpened(res.openedIntroPlaceId);
        this.store.emit({ type: 'UPDATED' });
        return { ok: true };
      }

      case 'LEAVE_MICRO': {
        const res = leaveMicro(state, this.pack, now);
        if (!res.ok) return { ok: false, errorCode: res.errorCode, error: res.error };
        this.store.setState(res.state);
        this.emitIntroIfOpened(res.openedIntroPlaceId);
        this.store.emit({ type: 'UPDATED' });
        return { ok: true };
      }

      case 'ANSWER_QUIZ': {
        const res = answerQuiz(state, this.pack, action.quizId, action.answer, now);
        if (!res.ok) return { ok: false, errorCode: res.errorCode, error: res.error };
        this.store.setState(res.state);

        if (res.gainedInsight) {
          this.store.emit({
            type: 'INSIGHT_GAINED',
            insightId: res.gainedInsight.id,
            label: res.gainedInsight.label,
          });
        }
        for (const badge of res.unlockedBadges) {
          this.store.emit({ type: 'BADGE_UNLOCKED', badge });
        }

        const rewardNote = res.withinDailyQuota
          ? `（食物 +${res.foodEarned}）`
          : '（今日奖励额度已满，计入自由练习）';
        this.store.emit({
          type: 'TOAST',
          tone: res.correct ? 'insight' : 'info',
          text: res.correct
            ? `回答正确！${rewardNote}`
            : `再接再厉，看看老塍的科学解析吧${rewardNote}`,
        });
        this.store.emit({ type: 'UPDATED' });
        return { ok: true };
      }

      case 'IMPORT_SAVE': {
        const parsed = parseSaveJson(action.rawJson);
        if (!parsed.ok) {
          return { ok: false, errorCode: 'INVALID_SAVE_JSON', error: parsed.error };
        }
        this.store.setActiveMiniGameId(null);
        this.store.setState(parsed.data);
        this.store.emit({ type: 'TOAST', tone: 'warm', text: '存档导入成功！' });
        this.store.emit({ type: 'UPDATED' });
        return { ok: true };
      }

      case 'RESET_RUN': {
        this.store.setActiveMiniGameId(null);
        this.store.setState(resetRun(state, now));
        this.store.emit({ type: 'UPDATED' });
        return { ok: true };
      }

      case 'LOAD_DEMO': {
        this.store.setActiveMiniGameId(null);
        const demoState = buildDemoPreset(state, this.pack, action.preset, now);
        this.store.setState(demoState);
        this.store.emit({
          type: 'TOAST',
          tone: 'warm',
          text: action.preset === 'station1_ready'
            ? '已载入演示预设：第 1 站楚科奇准备就绪'
            : '已载入演示预设：已环志（亮绿 E7），可立即体验起飞与偏航分支！',
        });
        this.store.emit({ type: 'UPDATED' });
        return { ok: true };
      }
    }
  }

  getView<S extends ScreenName>(screen: S): ScreenViewMap[S] {
    const state = this.store.getState();
    switch (screen) {
      case 'home':
        return buildHomeView(state, this.pack) as ScreenViewMap[S];
      case 'map':
        return buildMapView(state, this.pack) as ScreenViewMap[S];
      case 'cabin':
        return buildCabinView(state, this.pack) as ScreenViewMap[S];
      case 'quiz':
        return buildQuizView(state, this.pack, this.nowFn()) as ScreenViewMap[S];
      case 'atlas':
        return buildAtlasView(state, this.pack) as ScreenViewMap[S];
    }
  }

  onEvent(fn: (ev: GameEvent) => void): () => void {
    return this.store.onEvent(fn);
  }

  exportSave(): string {
    return this.store.exportJson();
  }

  getCitation(id: string): Citation | undefined {
    return this.pack.citations[id];
  }

  getFlagCodePool(): readonly string[] {
    return this.pack.manifest.flagCodePool;
  }
}

export function createGameAPI(options?: CreateGameAPIOptions): GameAPI {
  return new LocalGameAPI(options);
}
