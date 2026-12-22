/**
 * src/assets/rig-showcase.ts
 * 观察羽色。选项仅作用于本页的勺嘴鹬。
 */

import '../../ui-kit/tokens.css';
import './rig-showcase.css';
import {
  renderSpoonyRigHTML,
  type SpoonyFlagColor,
  type SpoonyMotion,
  type SpoonyPlumage,
  type SpoonySex,
  type SpoonyView,
} from './spoony-rig.ts';

interface StudioState {
  view: SpoonyView;
  plumage: SpoonyPlumage;
  sex: SpoonySex;
  flagColor: SpoonyFlagColor;
  flagCode: string;
  motion: SpoonyMotion;
  bg: 'mist' | 'tundra' | 'dusk';
  flipX: boolean;
  showAnnotations: boolean;
}

const VIEWS: readonly { readonly id: SpoonyView; readonly label: string }[] = [
  { id: 'side_standing', label: '侧身' },
  { id: 'forage_sweep', label: '扫食' },
  { id: 'flight_glide', label: '展翅' },
  { id: 'roost_sleep', label: '栖息' },
  { id: 'portrait_front', label: '正面' },
];

const PLUMAGES: readonly { readonly id: SpoonyPlumage; readonly label: string }[] = [
  { id: 'breeding', label: '繁殖羽' },
  { id: 'molting', label: '换羽期' },
  { id: 'non_breeding', label: '冬羽' },
  { id: 'juvenile', label: '幼羽' },
];

const MOTIONS: readonly { readonly id: SpoonyMotion; readonly label: string }[] = [
  { id: 'idle', label: '呼吸' },
  { id: 'alert', label: '张望' },
  { id: 'step', label: '迈步' },
  { id: 'sweep', label: '扫水' },
  { id: 'flap', label: '振翅' },
  { id: 'breath_calm', label: '平静' },
  { id: 'happy', label: '雀跃' },
];

const FLAGS: readonly { readonly id: SpoonyFlagColor; readonly label: string }[] = [
  { id: null, label: '无脚旗' },
  { id: 'lime_green', label: '亮绿 · 楚科奇野生' },
  { id: 'white', label: '白色 · 人工孵育' },
  { id: 'yellow', label: '黄色 · 停歇地' },
  { id: 'orange', label: '橙色 · 越冬地' },
];

const state: StudioState = {
  view: 'side_standing',
  plumage: 'breeding',
  sex: 'female',
  flagColor: 'lime_green',
  flagCode: 'E7',
  motion: 'idle',
  bg: 'tundra',
  flipX: false,
  showAnnotations: true,
};

const root = document.getElementById('rig-studio')!;
const groups = {
  plumage: PLUMAGES,
  sex: [{ id: 'female', label: '雌鸟 · 约 34 g' }, { id: 'male', label: '雄鸟 · 约 29.5 g' }],
  motion: MOTIONS,
  flagColor: FLAGS,
  bg: [{ id: 'tundra', label: '苔原' }, { id: 'mist', label: '晨雾' }, { id: 'dusk', label: '暮色' }],
} as const;

function choices(key: keyof typeof groups, title: string): string {
  return `<fieldset class="${key}"><legend>${title}</legend><div class="keys">
    ${groups[key].map(({ id, label }) => `
      <button data-key="${key}" data-val="${id ?? ''}">${label}</button>`).join('')}
  </div></fieldset>`;
}

root.innerHTML = `
  <header>
    <a class="back-link" href="../index.html">回到旅程</a>
    <h1>观察羽色</h1>
    <i>Calidris pygmaea</i>
  </header>
  <section class="studio-grid">
    <div class="folio">
      <div class="main-stage">
        <div class="specimen"></div>
        <div class="tools">
          <button id="toggle-ann">标注</button>
          <button id="toggle-flip">转身</button>
        </div>
      </div>
      <div class="five-view-sheet" role="group" aria-label="观察角度">
        ${VIEWS.map(v => `<button class="view-tile" data-pick-view="${v.id}"><span></span>${v.label}</button>`).join('')}
      </div>
    </div>
    <div class="notes">
      ${choices('plumage', '羽色')}
      ${choices('sex', '体型')}
      ${choices('motion', '动作')}
      ${choices('flagColor', '脚旗')}
      <label class="code">脚旗编号 <input id="flag-code-input" maxlength="2" value="${state.flagCode}" autocomplete="off" /></label>
      ${choices('bg', '景色')}
    </div>
  </section>
`;

const stage = root.querySelector<HTMLElement>('.main-stage')!;
const code = root.querySelector<HTMLInputElement>('#flag-code-input')!;
const annotations = root.querySelector<HTMLButtonElement>('#toggle-ann')!;
const flip = root.querySelector<HTMLButtonElement>('#toggle-flip')!;

function update(): void {
  stage.dataset.bg = state.bg;
  stage.querySelector('.specimen')!.innerHTML = renderSpoonyRigHTML({
    ...state, ariaLabel: `勺嘴鹬 · ${PLUMAGES.find(p => p.id === state.plumage)?.label}`,
  });
  code.disabled = !state.flagColor;
  annotations.setAttribute('aria-pressed', String(state.showAnnotations));
  flip.setAttribute('aria-pressed', String(state.flipX));
  for (const button of root.querySelectorAll<HTMLButtonElement>('[data-key]')) {
    const key = button.dataset.key as keyof typeof groups;
    button.setAttribute('aria-pressed', String((state[key] ?? '') === button.dataset.val));
  }
  for (const tile of root.querySelectorAll<HTMLButtonElement>('[data-pick-view]')) {
    const view = tile.dataset.pickView as SpoonyView;
    tile.setAttribute('aria-pressed', String(view === state.view));
    tile.querySelector('span')!.innerHTML = renderSpoonyRigHTML({
      view, plumage: state.plumage, sex: state.sex, flagColor: state.flagColor, flagCode: state.flagCode,
      motion: view === 'flight_glide' ? 'flap' : view === 'forage_sweep' ? 'sweep' : 'idle',
    });
  }
}

root.addEventListener('click', (event) => {
  const button = (event.target as Element).closest('button');
  if (!button) return;
  if (button === annotations) state.showAnnotations = !state.showAnnotations;
  else if (button === flip) state.flipX = !state.flipX;
  else if (button.dataset.pickView) state.view = button.dataset.pickView as SpoonyView;
  else if (button.dataset.key) {
    const key = button.dataset.key as keyof typeof groups;
    const item = groups[key].find(({ id }) => (id ?? '') === button.dataset.val);
    if (item) Object.assign(state, { [key]: item.id });
  }
  update();
});

code.addEventListener('input', () => {
  code.value = code.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.value.length === 2) {
    state.flagCode = code.value;
    update();
  }
});
code.addEventListener('blur', () => { code.value = state.flagCode; });

update();
