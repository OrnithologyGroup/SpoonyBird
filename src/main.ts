/**
 * src/main.ts
 * 全屏活态世界总控入口：
 * - 零底栏、零通栏、零原生 Emoji；
 * - 主画布始终保持 100% 活态自然湿地场景，按需弹出迁飞海图 / 野外手账 / 老塍课堂 / 剧情 / 双画风小挑战。
 */

import '../ui-kit/tokens.css';
import type { GameEvent, MiniGame, MiniGameResult } from './types/index.ts';
import { createGameAPI } from './game/index.ts';
import { renderIcon, type GameIconName } from './assets/icons.ts';
import { launchCoast } from './minigames/coast.ts';
import { launchForageGridPixel } from './minigames/forage-grid-pixel.ts';
import { launchRhythmBalance } from './minigames/rhythm-balance.ts';
import { renderEndingOverlay } from './ui/overlays/ending-card.ts';
import { renderIdentitySetupOverlay } from './ui/overlays/identity-setup.ts';
import { renderIntroVignetteOverlay } from './ui/overlays/intro-vignette.ts';
import { renderJournalOverlay } from './ui/overlays/journal-drawer.ts';
import {
  onboardingState,
  setOnboardingState,
  renderTutorialOverlay,
  renderWelcomeOverlay,
} from './ui/overlays/onboarding.ts';
import { renderStoryModalOverlay } from './ui/overlays/story-modal.ts';
import { renderHomeScreen } from './ui/screens/home.ts';
import { renderMapOverlay } from './ui/screens/map.ts';
import { attachQuizReward, renderQuizOverlay } from './ui/screens/quiz.ts';

type ActivePanel = 'map' | 'journal' | 'quiz' | null;

const api = createGameAPI();

let activePanel: ActivePanel = null;
let activeMiniGame: {
  readonly miniGame: MiniGame;
  readonly modifiers: Readonly<Record<string, number | boolean>>;
  readonly insightActive: boolean;
  readonly flagCodePool: readonly string[];
} | null = null;
let cleanupMiniGame: (() => void) | null = null;
let welcomeOpen = false;
let tutorialMode: 'new' | 'replay' | null = null;
let pendingTundraTour = false;
let closeTutorial: (() => void) | undefined;
let tutorialIndex = 0;

const worldEl = document.getElementById('world-viewport')!;
const overlayEl = document.getElementById('overlay-root')!;
const toastEl = document.getElementById('toast-stack')!;
const pendingWhispers: HTMLElement[] = [];

function pushWhisper(tone: 'info' | 'warm' | 'warn' | 'insight', text: string, icon: GameIconName = 'storybook_mode'): void {
  const el = document.createElement('div');
  el.className = `whisper-toast ${tone}`;
  el.innerHTML = renderIcon(icon, 15);
  el.append(text);
  pendingWhispers.push(el);
}

// 一次操作的剧情回应和解锁消息在 UPDATED 到齐。连锁剧情中让反馈随纸页保留。
function showWhispers(): void {
  const messages = pendingWhispers.splice(0);
  toastEl.replaceChildren();
  if (!messages.length) return;
  const introFeedback = overlayEl.querySelector('#intro-feedback');
  if (introFeedback) {
    introFeedback.replaceChildren(...messages);
    return;
  }
  const group = document.createElement('div');
  group.className = 'whisper-group';
  group.append(...messages);
  if (activeMiniGame) {
    // 开场旁白放在操作区之后，避免计时开始时挤动控件。
    overlayEl.querySelector('.pixel-modal, .paper-sheet')?.append(group);
    return;
  }
  const anchor = overlayEl.querySelector('.paper-sheet .panel-head, .ending-sheet .sheet-title');
  if (anchor) {
    group.setAttribute('role', 'status');
    anchor.after(group);
    return;
  }
  toastEl.append(group);
  window.setTimeout(() => {
    group.style.opacity = '0';
    window.setTimeout(() => group.remove(), 260);
  }, 3400);
}

function renderWorld(): void {
  const home = api.getView('home');
  // 调查和换镜头期间保持背景静止，合上短片时再同步场景状态。
  if (home.activeIntro && overlayEl.querySelector('.intro-sheet')) return;
  const quiz = api.getView('quiz');
  const hasUnownedInsight = Boolean(
    quiz.question?.grantsInsight && !home.unlockedInsights.includes(quiz.question.grantsInsight),
  );

  renderHomeScreen(
    worldEl,
    api,
    home,
    {
      onOpenMap: () => {
        activePanel = 'map';
        renderOverlays();
      },
      onOpenJournal: () => {
        activePanel = 'journal';
        renderOverlays();
      },
      onOpenQuiz: () => {
        activePanel = 'quiz';
        renderOverlays();
      },
    },
    hasUnownedInsight,
  );
}

function startTutorial(index = 0): void {
  pendingTundraTour = false;
  tutorialMode = 'new';
  tutorialIndex = index;
  setOnboardingState(`tour:${api.getView('cabin').totalRuns}:${index}`);
}

function finishOnboarding(): void {
  if (tutorialMode === 'new') {
    pendingTundraTour = api.getView('home').place?.id === 'SUB-S6';
    setOnboardingState(pendingTundraTour ? `camp:${api.getView('cabin').totalRuns}` : 'seen');
  }
  tutorialMode = null;
  renderAll();
  const next = worldEl.querySelector<HTMLElement>('.next-target') ?? document.getElementById('place-guide-btn');
  next?.focus({ preventScroll: true });
}

function replayOnboarding(): void {
  activePanel = null;
  tutorialMode = 'replay';
  tutorialIndex = 0;
  renderAll();
}

function renderOverlays(): void {
  if (activeMiniGame) return;
  closeTutorial?.();
  closeTutorial = undefined;
  const home = api.getView('home');
  if (pendingTundraTour && home.place?.id !== 'SUB-S6') {
    // 从档案载入演示或存档时，不沿用上一局的营地进度。
    if (home.place?.id === 'LOC-01' && activePanel !== 'journal') startTutorial();
    else {
      pendingTundraTour = false;
      setOnboardingState('seen');
    }
  }
  const tutorialPending = tutorialMode === 'new' || tutorialMode === 'replay';
  worldEl.inert = Boolean(welcomeOpen || home.needsIdentitySetup || home.resolvedEnding ||
    home.activeIntro || home.activeStory || tutorialPending || activePanel);

  if (welcomeOpen) {
    renderWelcomeOverlay(overlayEl, () => {
      setOnboardingState('seen');
      welcomeOpen = false;
      renderAll();
    });
    return;
  }

  if (home.needsIdentitySetup) {
    renderIdentitySetupOverlay(overlayEl, api, startTutorial);
    return;
  }

  if (home.resolvedEnding) {
    activePanel = null;
    renderEndingOverlay(overlayEl, api, home);
    return;
  }

  if (home.activeIntro) {
    renderIntroVignetteOverlay(overlayEl, api, home);
    return;
  }

  if (home.activeStory) {
    renderStoryModalOverlay(overlayEl, api, home);
    return;
  }

  if (tutorialPending && home.hasActiveRun) {
    activePanel = null;
    closeTutorial = renderTutorialOverlay(overlayEl, tutorialIndex, tutorialMode === 'replay', (index) => {
      if (tutorialMode === 'new') startTutorial(index);
      else tutorialIndex = index;
      renderOverlays();
    }, finishOnboarding);
    return;
  }

  if (activePanel === 'map') {
    renderMapOverlay(overlayEl, api, api.getView('map'), () => {
      activePanel = null;
      renderOverlays();
    });
    return;
  }

  if (activePanel === 'journal') {
    renderJournalOverlay(overlayEl, api, () => {
      activePanel = null;
      renderOverlays();
    }, replayOnboarding);
    return;
  }

  if (activePanel === 'quiz') {
    renderQuizOverlay(overlayEl, api, api.getView('quiz'), () => {
      activePanel = null;
      renderAll();
    });
    return;
  }

  overlayEl.innerHTML = '';
}

function mountActiveMiniGame(): void {
  if (!activeMiniGame) return;
  if (cleanupMiniGame) {
    cleanupMiniGame();
    cleanupMiniGame = null;
  }

  const { miniGame, modifiers, insightActive, flagCodePool } = activeMiniGame;
  const home = api.getView('home');

  const onFinish = async (result: MiniGameResult) => {
    activeMiniGame = null;
    cleanupMiniGame = null;
    await api.dispatch({ type: 'FINISH_MINIGAME', result });
  };

  const onCancel = () => {
    void api.dispatch({ type: 'CANCEL_MINIGAME' });
    activeMiniGame = null;
    cleanupMiniGame = null;
    renderAll();
  };

  const config = miniGame.config;
  if (config.engine === 'FlightLane' ||
      (config.engine === 'ForageGrid' && (config.steps || config.hazards.includes('walkers') || config.hazards.includes('storm'))) ||
      (config.engine === 'RhythmBalance' && (config.restraint || config.patrol))) {
    cleanupMiniGame = launchCoast({ container: overlayEl, miniGame, modifiers, insightActive, onFinish, onCancel });
    return;
  }
  if (miniGame.config.engine === 'ForageGrid') {
    cleanupMiniGame = launchForageGridPixel({
      container: overlayEl,
      miniGame,
      modifiers,
      insightActive,
      onFinish,
      onCancel,
    });
    return;
  }

  if (miniGame.config.engine === 'RhythmBalance') {
    cleanupMiniGame = launchRhythmBalance({
      container: overlayEl,
      miniGame,
      modifiers,
      insightActive,
      flagCodePool,
      plumage: home.plumage,
      sex: home.identity?.sex ?? 'female',
      onFinish,
      onCancel,
    });
  }
}

function renderAll(): void {
  renderWorld();
  renderOverlays();
}

api.onEvent((ev: GameEvent) => {
  switch (ev.type) {
    case 'UPDATED':
      renderAll();
      showWhispers();
      break;
    case 'OPEN_MINIGAME':
      activePanel = null;
      activeMiniGame = {
        miniGame: ev.miniGame,
        modifiers: ev.modifiers,
        insightActive: ev.insightActive,
        flagCodePool: ev.flagCodePool,
      };
      worldEl.inert = true;
      mountActiveMiniGame();
      break;
    case 'GAME_SETTLED':
      pushWhisper('warm', `${ev.grade} · ${ev.feedback}`, 'badge_medal');
      break;
    case 'TRAVEL_STARTED':
      activePanel = null;
      pushWhisper(
        ev.drifted ? 'warn' : 'warm',
        ev.drifted
          ? `偏航至 ${ev.toName}：${ev.driftReason ?? ''}`
          : `已跨越 ${ev.km.toLocaleString()} km 抵达 ${ev.toName}`,
        ev.drifted ? 'threat_fog' : 'wind_depart',
      );
      break;
    case 'BADGE_UNLOCKED':
      pushWhisper('insight', `解锁徽章「${ev.badge.title}」`, 'badge_medal');
      break;
    case 'BIRD_UNLOCKED':
      pushWhisper('info', `图鉴新收录：${ev.bird.cnName}`, 'atlas_bird');
      break;
    case 'INSIGHT_GAINED':
      if (activePanel !== 'quiz') pushWhisper('insight', ev.label, 'insight');
      break;
    case 'RUN_ENDED':
      activePanel = null;
      break;
    case 'TOAST':
      if (activePanel === 'quiz') attachQuizReward(ev.text);
      else pushWhisper(ev.tone, ev.text, ev.tone === 'insight' ? 'insight' : 'storybook_mode');
      break;
    default:
      break;
  }
});

void api.init().then(async () => {
  const url = new URL(window.location.href);
  const demo = url.searchParams.get('demo');
  if (demo === 'station1_ready' || demo === 'station1_post_banding' || demo === 'setup') {
    const result = await api.dispatch(demo === 'setup'
      ? { type: 'RESET_RUN' }
      : { type: 'LOAD_DEMO', preset: demo });
    if (result.ok) {
      // 演示入口只执行一次，刷新时沿用当前旅程和引导页码。
      setOnboardingState('seen');
      url.searchParams.delete('demo');
      history.replaceState(history.state, '', url);
    }
  } else {
    const totalRuns = api.getView('cabin').totalRuns;
    const stage = onboardingState();
    welcomeOpen = !stage && !api.getView('home').hasActiveRun && totalRuns === 0;
    const [mode, run, step] = stage?.split(':') ?? [];
    if (Number(run) === totalRuns && api.getView('home').hasActiveRun) {
      if (mode === 'tour' && /^\d+$/.test(step)) startTutorial(Number(step));
      if (mode === 'camp') pendingTundraTour = api.getView('home').place?.id === 'SUB-S6';
    }
  }
  renderAll();
});
