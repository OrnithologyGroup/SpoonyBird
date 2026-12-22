/**
 * 游戏封面与手账内的操作引导。
 * 只管理界面偏好，不参与迁徙数值、剧情概率或业务存档裁决。
 */

import sbsSvg from '../../../ui-kit/svg/birds/sbs.svg';

export const ONBOARDING_STORAGE_KEY = 'spoony_bird_onboarding_v1';

export function onboardingState(): string | null {
  try {
    return globalThis.localStorage?.getItem(ONBOARDING_STORAGE_KEY) ?? null;
  } catch {
    return null;
  }
}

export function setOnboardingState(stage: 'guiding' | 'seen'): void {
  try {
    globalThis.localStorage?.setItem(ONBOARDING_STORAGE_KEY, stage);
  } catch {
    // 隐私模式下仍允许本次游玩，只是下次可能再次显示引导。
  }
}

export function renderWelcomeOverlay(container: HTMLElement, onStart: () => void): void {
  container.innerHTML = `
    <section class="cover" aria-labelledby="welcome-title">
      <svg class="cover-flight" viewBox="0 0 390 210" fill="none" aria-hidden="true">
        <path d="M-8 140 C70 204 101 127 67 135 S85 222 245 154 Q279 141 306 95"
              stroke="currentColor" stroke-width="1.6" stroke-dasharray="4 6" stroke-linecap="round"/>
        <g fill="currentColor" transform="translate(18 -12)">
          <path d="M285 73q12 -5 23 6q6 -16 27 -18q-19 8 -25 24q-12 -10 -25 -12"/>
          <path d="M326 91q7 -3 16 2q5 -10 18 -10q-13 4 -17 14q-8 -6 -17 -6"/>
          <path d="M330 51q6 -4 13 0q4 -7 14 -7q-10 4 -13 11q-7 -5 -14 -4"/>
        </g>
      </svg>
      <h1 id="welcome-title">小勺，<small>勺嘴鹬</small><span>一路向南</span></h1>
      <img class="cover-bird" src="${sbsSvg}" alt="勺嘴鹬"/>
      <button class="btn btn-primary" id="welcome-skip">开始迁徙 <span aria-hidden="true">→</span></button>
    </section>
  `;
  container.querySelector('#welcome-skip')!.addEventListener('click', onStart);
}

interface TutorialStep {
  readonly title: string;
  readonly body: string;
  readonly targetSelector: string;
}

const TUTORIAL_STEPS: readonly TutorialStep[] = [
  {
    title: '体脂、健康、食物',
    body: '点贝壳把食物换成体脂，飞得更远。',
    targetSelector: '.corner-hud-left',
  },
  {
    title: '在浅水洼收集食物',
    body: '在浅水洼找虫。涨潮时，可以去手账切换潮汐。',
    targetSelector: '#prop-forage-puddle',
  },
  {
    title: '去老塍课堂答题',
    body: '答对问题，攒下路上的食物。',
    targetSelector: '#prop-tutor-chen',
  },
  {
    title: '认识白旗伙伴阿白',
    body: '和阿白聊聊它的白色脚旗。',
    targetSelector: '#prop-abai',
  },
  {
    title: '从放飞门回到苔原',
    body: '和阿白告别后，去网门准备放飞。',
    targetSelector: '#prop-fledge-gate',
  },
  {
    title: '继续这一段旅程',
    body: '点鸟群，继续上次的故事。',
    targetSelector: '#prop-arrival-beacon',
  },
  {
    title: '野外手账',
    body: '这里能查图鉴、看进度和管理存档。',
    targetSelector: '#open-journal-seal',
  },
  {
    title: '迁飞地图',
    body: '准备好后，在地图上选航线。',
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
          <span class="welcome-kicker">${safeIndex + 1} / ${steps.length}</span>
          <button class="tour-skip" id="tour-skip">跳过</button>
        </div>
        <h3 class="sheet-title" id="tour-title">${step.title}</h3>
        <p class="tour-copy">${step.body}</p>
        <div class="tour-progress" aria-label="引导进度 ${safeIndex + 1} / ${steps.length}">
          ${steps.map((_, i) => `<span class="tour-dot ${i === safeIndex ? 'active' : ''}"></span>`).join('')}
        </div>
        <div class="onboarding-actions" style="margin-top:10px;">
          ${safeIndex > 0 ? '<button class="btn btn-soft" id="tour-prev">上一步</button>' : ''}
          <button class="btn btn-primary" id="tour-next">${safeIndex === steps.length - 1 ? '知道了' : '下一步'}</button>
        </div>
      </section>
    </div>
  `;

  // 把说明卡放在目标另一侧，窄屏或大字号时让卡片内部滚动。
  const card = container.querySelector<HTMLElement>('.tour-card')!;
  const bounds = target.getBoundingClientRect();
  const stage = container.parentElement!.getBoundingClientRect();
  const above = bounds.top - stage.top;
  const below = stage.bottom - bounds.bottom;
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
