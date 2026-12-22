/**
 * 首次背景简介与可跳过、可重看的五步操作引导。
 * 只管理界面偏好，不参与迁徙数值、剧情概率或业务存档裁决。
 */

import { renderIcon } from '../../assets/icons.ts';
import sbsSvg from '../../../ui-kit/svg/birds/sbs.svg';

export const ONBOARDING_STORAGE_KEY = 'spoony_bird_onboarding_v1';

export function hasSeenOnboarding(): boolean {
  try {
    return globalThis.localStorage?.getItem(ONBOARDING_STORAGE_KEY) === 'seen';
  } catch {
    return false;
  }
}

export function markOnboardingSeen(): void {
  try {
    globalThis.localStorage?.setItem(ONBOARDING_STORAGE_KEY, 'seen');
  } catch {
    // 隐私模式下仍允许本次游玩，只是下次可能再次显示引导。
  }
}

export interface WelcomeCallbacks {
  readonly onContinue: () => void;
  readonly onSkip: () => void;
}

export function renderWelcomeOverlay(container: HTMLElement, callbacks: WelcomeCallbacks): void {
  container.innerHTML = `
    <div class="overlay-backdrop welcome-backdrop">
      <section class="paper-sheet has-tape welcome-sheet" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
        <div class="welcome-kicker">第一封来信 · 楚科奇苔原</div>
        <div class="welcome-bird-frame">
          <img src="${sbsSvg}" alt="繁殖羽勺嘴鹬简笔画"/>
        </div>
        <h2 class="sheet-title" id="welcome-title">你有一封来自北境的小勺日志</h2>
        <p class="welcome-copy">我是一只勺嘴鹬，喙尖像一把小黑勺，正要从楚科奇出发，完成单程约 8,000 公里的南迁。一路上，我会经过潮涨潮落的滩涂，也会遇到同伴、科学家和突如其来的小麻烦。</p>
        <p class="welcome-copy">你不是替我飞行的主角，而是收到我日志的远方朋友、后援团团长。帮我收好食物、回答老塍的问题、认识湿地邻居，再在我犹豫时给一个建议。我会把一路的小波折和小确幸，都写进寄给你的手账。</p>
        <div class="welcome-role-note">
          ${renderIcon('journal_seal', 18)}
          <span>准备行囊 · 接收日志 · 答题应援 · 文明观鸟</span>
        </div>
        <div class="onboarding-actions">
          <button class="btn btn-primary" id="welcome-continue">拆开第一封日志</button>
          <button class="btn btn-soft" id="welcome-skip">跳过引导，直接游玩</button>
        </div>
        <p class="onboarding-footnote">以后可在「野外手账 → 旅途」重新查看背景与操作引导。</p>
      </section>
    </div>
  `;
  container.querySelector('#welcome-continue')?.addEventListener('click', callbacks.onContinue);
  container.querySelector('#welcome-skip')?.addEventListener('click', callbacks.onSkip);
  container.querySelector<HTMLButtonElement>('#welcome-continue')?.focus();
}

interface TutorialStep {
  readonly title: string;
  readonly body: string;
  readonly targetSelector: string;
}

const TUTORIAL_STEPS: readonly TutorialStep[] = [
  {
    title: '先看小勺的状态',
    body: '左上角依次是体脂、健康和食物。体脂是远行的燃料；点食物微标，可以把食物消化为体脂。地点印章则会让当前可探索的景物轻轻发光。',
    targetSelector: '.corner-hud-left',
  },
  {
    title: '在浅水洼收集食物',
    body: '点泛着暖光的浅水洼，完成第一次扫水觅食；之后再来点水洼就能继续收集食物。退潮时泥滩露出，涨潮时就去休息或观察别的景物。',
    targetSelector: '#prop-forage-puddle',
  },
  {
    title: '去老塍课堂答题',
    body: '点岸边浮木上的老塍进入课堂。题库会优先轮换没见过的题，答对可获得更多食物，部分题还能点亮剧情里有用的“鸟类学直觉”。',
    targetSelector: '#prop-tutor-chen',
  },
  {
    title: '认识白旗伙伴阿白',
    body: '点阿白，听听白色脚旗的故事。离开营地后，浅水洼和老塍课堂就在楚科奇主滩涂上。',
    targetSelector: '#prop-abai',
  },
  {
    title: '从放飞门回到苔原',
    body: '和阿白聊过后，跟随放飞故事回到主滩涂。也可以点营地的网门，查看放飞进度。',
    targetSelector: '#prop-fledge-gate',
  },
  {
    title: '继续这一段旅程',
    body: '点鸟群标记，接着阅读刚才暂退的故事，做出你的选择。',
    targetSelector: '#prop-arrival-beacon',
  },
  {
    title: '打开手账，读日志与图鉴',
    body: '右上第二枚印章是野外手账。这里能重看旅途回忆、切换潮汐、查看鸟种图鉴和小屋收藏，也能随时重看这份操作引导。',
    targetSelector: '#open-journal-seal',
  },
  {
    title: '准备妥当，就打开迁飞海图',
    body: '探索场景里的主线物件，攒够体脂后，点右上罗盘选择航线。途中可能收到自然观察、求助、暖心来信或小彩蛋；危机总有安全化解的办法。',
    targetSelector: '#open-map-seal',
  },
];

export function clearTutorialHighlight(): void {
  document.querySelectorAll('.tour-highlight').forEach((el) => el.classList.remove('tour-highlight'));
}

export interface TutorialCallbacks {
  readonly onChange: (index: number) => void;
  readonly onFinish: () => void;
}

export function renderTutorialOverlay(
  container: HTMLElement,
  index: number,
  callbacks: TutorialCallbacks,
): void {
  clearTutorialHighlight();
  const steps = TUTORIAL_STEPS.filter((s) => document.querySelector(s.targetSelector));
  if (!steps.length) {
    callbacks.onFinish();
    return;
  }
  const safeIndex = Math.max(0, Math.min(steps.length - 1, index));
  const step = steps[safeIndex];
  const target = document.querySelector(step.targetSelector)!;
  target.classList.add('tour-highlight');

  container.innerHTML = `
    <div class="tour-backdrop">
      <section class="tour-card" role="dialog" aria-modal="true" aria-labelledby="tour-title" tabindex="-1">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span class="welcome-kicker">后援团第一课 · ${safeIndex + 1} / ${steps.length}</span>
          <button class="tour-skip" id="tour-skip">跳过</button>
        </div>
        <h3 class="sheet-title" id="tour-title">${step.title}</h3>
        <p class="tour-copy">${step.body}</p>
        <div class="tour-progress" aria-label="引导进度 ${safeIndex + 1} / ${steps.length}">
          ${steps.map((_, i) => `<span class="tour-dot ${i === safeIndex ? 'active' : ''}"></span>`).join('')}
        </div>
        <div class="onboarding-actions" style="margin-top:10px;">
          ${safeIndex > 0 ? '<button class="btn btn-soft" id="tour-prev">上一步</button>' : ''}
          <button class="btn btn-primary" id="tour-next">${safeIndex === steps.length - 1 ? '开始照顾小勺' : '下一步'}</button>
        </div>
      </section>
    </div>
  `;

  // 把说明卡放在目标另一侧，窄屏或大字号时让卡片内部滚动。
  const card = container.querySelector<HTMLElement>('.tour-card')!;
  const bounds = target.getBoundingClientRect();
  const above = bounds.top;
  const below = window.innerHeight - bounds.bottom;
  card.style.alignSelf = above > below ? 'flex-start' : 'flex-end';
  card.style.maxHeight = `calc(${Math.max(above, below)}px - 32px - var(--safe-t) - var(--safe-b))`;
  container.querySelector('#tour-skip')?.addEventListener('click', callbacks.onFinish);
  container.querySelector('#tour-prev')?.addEventListener('click', () => callbacks.onChange(safeIndex - 1));
  container.querySelector('#tour-next')?.addEventListener('click', () => {
    if (safeIndex === steps.length - 1) callbacks.onFinish();
    else callbacks.onChange(safeIndex + 1);
  });
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') callbacks.onFinish();
    if (event.key === 'ArrowRight' && safeIndex < steps.length - 1) callbacks.onChange(safeIndex + 1);
    if (event.key === 'ArrowLeft' && safeIndex > 0) callbacks.onChange(safeIndex - 1);
  });
  card.focus();
}
