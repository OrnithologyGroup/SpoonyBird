/**
 * 游戏封面、开局引导与手账重看。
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

export function setOnboardingState(stage: string): void {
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
      <button class="btn btn-primary" id="welcome-start">开始迁徙</button>
    </section>
  `;
  container.querySelector('#welcome-start')!.addEventListener('click', onStart);
}

type Step = readonly [target: string, title: string, body: string];

const camp: Step[] = [
  ['#prop-abai', '先去认识阿白', '点「找阿白」，听听它的故事。'],
  ['#prop-fledge-gate', '飞出营地', '点放飞门，展开翅膀飞向苔原。'],
];

const tundra: Step[] = [
  ['.vital-strip', '攒足体脂，准备南飞', '左边是体脂，中间是健康。点贝壳吃东西，补充体脂。'],
  ['#prop-forage-puddle', '在浅水洼找吃的', '跟着金色箭头去觅食。以后再点水洼，就能直接啄虫。'],
  ['#prop-banding-tent', '到帐篷报到', '找林博士称重、戴脚旗。已有白旗就只需复测。'],
  ['#prop-tutor-chen', '向老塍请教', '答题能赚食物。答对关键题，能解锁新的选择。'],
  ['#prop-willow', '回望苔原', '点矮柳，回想你在苔原的夏天。'],
  ['#prop-camp-ridge', '去营地串门', '点远坡的白帐篷，去找戴白旗的阿白。'],
  ['#open-journal-seal', '翻开野外手账', '在「旅途」看足迹，在「图鉴」认鸟，在「小屋」看徽章和结局。'],
  ['#open-map-seal', '选一条南飞的路', '点天上的鸟群选出发时间，再开地图选航线。迷路时点左上角的地名。'],
];

const arrival: Step[] = [
  ['#prop-arrival-beacon', '沿着金色箭头探索', '点箭头下的物件，继续眼前的故事。'],
  ['#prop-tutor-chen', '听老塍讲当地的事', '答对问题，挑战时会得到帮助。'],
  ['#prop-forage-puddle', '补给', '点浅水洼找食物，再点左上角的贝壳补充体脂。'],
  ['#open-map-seal', '沿海岸南飞', '罗盘亮起时，打开地图选航线。'],
];

export function renderTutorialOverlay(
  container: HTMLElement,
  index: number,
  replay: boolean,
  onChange: (index: number) => void,
  onFinish: () => void,
): () => void {
  const inCamp = document.getElementById('prop-abai');
  const atStart = document.getElementById('prop-banding-tent');
  const steps = inCamp ? (inCamp.classList.contains('completed') ? camp.slice(1) : camp)
    : atStart ? tundra : arrival.filter(([selector]) => document.querySelector(selector));
  const current = Math.min(index, steps.length - 1);
  const [selector, title, body] = steps[current];
  const target = document.querySelector<HTMLElement>(selector);
  const last = current === steps.length - 1;

  container.innerHTML = `
    <dialog class="tour-backdrop" aria-labelledby="tour-title" aria-describedby="tour-copy">
      <div class="tour-light"></div>
      <section class="tour-card">
        <header>
          <span>迁徙手记　${current + 1} / ${steps.length}</span>
          ${replay && !last ? '<button class="panel-action" id="tour-close">合上</button>' : ''}
        </header>
        <h3 id="tour-title">${title}</h3>
        <p id="tour-copy">${body}</p>
        <footer>
          ${current ? '<button class="btn btn-soft" id="tour-prev">上一步</button>' : ''}
          <button class="btn btn-primary" id="tour-next" autofocus>${last ? (replay ? '合上手记' : '开始探索') : '下一步'}</button>
        </footer>
      </section>
    </dialog>
  `;

  const dialog = container.querySelector('dialog')!;
  const card = dialog.querySelector<HTMLElement>('.tour-card')!;
  const light = dialog.querySelector<HTMLElement>('.tour-light')!;
  const position = () => {
    const { clientWidth: w, clientHeight: h } = dialog;
    const rect = target?.getBoundingClientRect() ?? new DOMRect(w / 2, h / 4, 0, 0);
    Object.assign(light.style, {
      left: `${rect.left - 5}px`, top: `${rect.top - 5}px`,
      width: `${rect.width + 10}px`, height: `${rect.height + 10}px`,
    });
    const right = w - rect.right;
    const side = Math.max(rect.left, right) >= Math.max(300, Math.min(420, w * .5));
    card.style.width = `${Math.min(372, side ? Math.max(rect.left, right) - 42 : w - 32)}px`;
    const above = rect.top > h - rect.bottom;
    card.style.maxHeight = `${(side ? h : Math.max(rect.top, h - rect.bottom)) - 40}px`;
    const x = side ? (rect.left > right ? rect.left - card.offsetWidth - 24 : rect.right + 24)
      : rect.left + (rect.width - card.offsetWidth) / 2;
    const y = side ? rect.top + (rect.height - card.offsetHeight) / 2
      : above ? rect.top - card.offsetHeight - 24 : rect.bottom + 24;
    card.style.left = `${Math.max(16, Math.min(x, w - card.offsetWidth - 16))}px`;
    card.style.top = `${Math.max(16, Math.min(y, h - card.offsetHeight - 16))}px`;
  };
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    if (replay) onFinish();
  });
  dialog.querySelector('#tour-close')?.addEventListener('click', onFinish);
  dialog.querySelector('#tour-prev')?.addEventListener('click', () => onChange(current - 1));
  dialog.querySelector('#tour-next')!.addEventListener('click', () => last ? onFinish() : onChange(current + 1));
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' && !last) onChange(current + 1);
    if (event.key === 'ArrowLeft' && current > 0) onChange(current - 1);
  });
  dialog.showModal();
  position();
  const observer = new ResizeObserver(position);
  observer.observe(dialog);
  observer.observe(card);
  if (target) observer.observe(target);
  // 旋转时场景画框会在视口之后重新居中。
  const shell = container.closest('.app-shell');
  if (shell) observer.observe(shell);
  return () => {
    observer.disconnect();
    dialog.close();
  };
}
