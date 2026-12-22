/**
 * src/main.ts
 * 全屏活态世界总控入口：
 * - 零底栏、零通栏、零原生 Emoji；
 * - 主画布始终保持 100% 活态自然湿地场景，按需弹出迁飞海图 / 野外手账 / 老塍课堂 / 剧情 / 双画风小挑战。
 */

import '../ui-kit/tokens.css';
import type { GameEvent, IntroHotspot, MiniGame, MiniGameResult } from './types/index.ts';
import { createGameAPI } from './game/index.ts';
import { renderIcon, type GameIconName } from './assets/icons.ts';
import { launchForageGridPixel } from './minigames/forage-grid-pixel.ts';
import { launchRhythmBalance } from './minigames/rhythm-balance.ts';
import { renderEndingOverlay } from './ui/overlays/ending-card.ts';
import { renderIdentitySetupOverlay } from './ui/overlays/identity-setup.ts';
import { renderIntroVignetteOverlay } from './ui/overlays/intro-vignette.ts';
import { renderJournalOverlay } from './ui/overlays/journal-drawer.ts';
import {
  clearTutorialHighlight,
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
let activeHotspot: IntroHotspot | null = null;
let activeMiniGame: {
  readonly miniGame: MiniGame;
  readonly modifiers: Readonly<Record<string, number | boolean>>;
  readonly insightActive: boolean;
  readonly flagCodePool: readonly string[];
} | null = null;
let cleanupMiniGame: (() => void) | null = null;
let welcomeOpen = false;
let firstTrip = false;
let tutorialPending = false;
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
  const group = document.createElement('div');
  group.className = 'whisper-group';
  group.append(...messages);
  if (activeMiniGame) {
    // 开场旁白放在操作区之后，避免计时开始时挤动控件。
    overlayEl.querySelector('.pixel-modal, .paper-sheet')?.append(group);
    return;
  }
  const anchor = overlayEl.querySelector('.paper-sheet .panel-head, .ending-sheet .sheet-title, .journal-card:has(#j-toggle-tide)');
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
  const quiz = api.getView('quiz');
  const hasUnownedInsight = Boolean(
    quiz.question?.grantsInsight && !home.unlockedInsights.includes(quiz.question.grantsInsight),
  );

  renderHomeScreen(
    worldEl,
    api,
    home,
    {
      dismissTip: firstTrip && !tutorialPending ? finishOnboarding : undefined,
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

function markOnboardingSeen(): void {
  firstTrip = false;
  setOnboardingState('seen');
}

function finishOnboarding(): void {
  markOnboardingSeen();
  tutorialPending = false;
  clearTutorialHighlight();
  renderAll();
}

function replayOnboarding(): void {
  activePanel = null;
  tutorialPending = true;
  tutorialIndex = 0;
  renderAll();
}

function renderOverlays(): void {
  if (activeMiniGame) return;

  const home = api.getView('home');
  worldEl.inert = Boolean(welcomeOpen || home.needsIdentitySetup || home.resolvedEnding ||
    home.activeIntro || home.activeStory || tutorialPending || activePanel);

  if (welcomeOpen) {
    renderWelcomeOverlay(overlayEl, () => {
      setOnboardingState('guiding');
      welcomeOpen = false;
      renderAll();
    });
    return;
  }

  if (home.needsIdentitySetup) {
    renderIdentitySetupOverlay(overlayEl, api);
    return;
  }

  if (home.resolvedEnding) {
    activePanel = null;
    renderEndingOverlay(overlayEl, api, home);
    return;
  }

  if (home.activeIntro) {
    renderIntroVignetteOverlay(overlayEl, api, home, activeHotspot, (hs) => {
      activeHotspot = hs;
    });
    return;
  }

  if (home.activeStory) {
    renderStoryModalOverlay(overlayEl, api, home);
    return;
  }

  if (tutorialPending && home.hasActiveRun) {
    activePanel = null;
    renderTutorialOverlay(overlayEl, tutorialIndex, {
      onChange: (index) => {
        tutorialIndex = index;
        renderOverlays();
      },
      onFinish: finishOnboarding,
    });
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
    activeMiniGame = null;
    cleanupMiniGame = null;
    renderAll();
  };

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
      if (firstTrip && api.getView('cabin').totalRuns > 1) markOnboardingSeen();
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
      if (firstTrip) markOnboardingSeen();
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
  const params = new URLSearchParams(window.location.search);
  const demo = params.get('demo');
  if (demo === 'station1_ready' || demo === 'station1_post_banding') {
    await api.dispatch({ type: 'LOAD_DEMO', preset: demo });
  } else if (demo === 'setup') {
    await api.dispatch({ type: 'RESET_RUN' });
  } else {
    const totalRuns = api.getView('cabin').totalRuns;
    const stage = onboardingState();
    welcomeOpen = !stage && !api.getView('home').hasActiveRun && totalRuns === 0;
    firstTrip = welcomeOpen || (stage === 'guiding' && totalRuns <= 1);
  }
  renderAll();
});
