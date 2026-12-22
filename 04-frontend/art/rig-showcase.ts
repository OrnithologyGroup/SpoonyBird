/**
 * 04-frontend/art/rig-showcase.ts
 * 独立勺嘴鹬多视图美术工坊逻辑（零后端依赖）。
 */

import '../../ui-kit/tokens.css';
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
  { id: 'side_standing', label: '侧站主视图' },
  { id: 'forage_sweep', label: '浅水扫食图' },
  { id: 'flight_glide', label: '展翅迁飞图' },
  { id: 'roost_sleep', label: '单腿栖息图' },
  { id: 'portrait_front', label: '正脸勺喙特写' },
];

const PLUMAGES: readonly { readonly id: SpoonyPlumage; readonly label: string }[] = [
  { id: 'breeding', label: '繁殖羽（锈红头）' },
  { id: 'molting', label: '换羽过渡（斑驳）' },
  { id: 'non_breeding', label: '冬羽（银灰白）' },
  { id: 'juvenile', label: '当年幼羽（扇贝鳞纹）' },
];

const MOTIONS: readonly { readonly id: SpoonyMotion; readonly label: string }[] = [
  { id: 'idle', label: '自然呼吸眨眼' },
  { id: 'alert', label: '警觉张望' },
  { id: 'step', label: '泥滩迈步' },
  { id: 'sweep', label: '扫水律动' },
  { id: 'flap', label: '振翅滑翔' },
  { id: 'breath_calm', label: '环志稳态呼吸' },
  { id: 'happy', label: '开心雀跃' },
];

const FLAGS: readonly { readonly id: SpoonyFlagColor; readonly label: string }[] = [
  { id: null, label: '未上旗' },
  { id: 'lime_green', label: '亮绿（楚科奇野生）' },
  { id: 'white', label: '白色（人工孵育）' },
  { id: 'yellow', label: '黄色（停歇地）' },
  { id: 'orange', label: '橙色（越冬地）' },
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

function render(): void {
  const root = document.getElementById('rig-studio');
  if (!root) return;

  const pillGroup = <T extends string | null>(
    key: string,
    items: readonly { readonly id: T; readonly label: string }[],
    current: T,
  ) =>
    items
      .map(
        (it) =>
          `<button class="pill-btn ${it.id === current ? 'active' : ''}" data-key="${key}" data-val="${it.id === null ? '__null__' : it.id}">${it.label}</button>`,
      )
      .join('');

  root.innerHTML = `
    <header class="studio-header">
      <div>
        <h1>勺嘴鹬（<i>Calidris pygmaea</i>）多视图可动骨骼美术台</h1>
        <p>独立于后端的前端纯美术组件验证：5 大解剖视图 × 4 套真实羽色 × 反向性二态 × 上胫部 EAAFP 彩色刻字脚旗</p>
      </div>
      <a class="back-link" href="../index.html">← 返回《小勺，一路向南》主游戏</a>
    </header>

    <section class="studio-grid">
      <div class="stage-card">
        <div class="main-stage bg-${state.bg}">
          ${renderSpoonyRigHTML({
            view: state.view,
            plumage: state.plumage,
            sex: state.sex,
            flagColor: state.flagColor,
            flagCode: state.flagCode,
            motion: state.motion,
            flipX: state.flipX,
            showAnnotations: state.showAnnotations,
          })}
        </div>
      </div>

      <div class="control-card">
        <div class="control-group">
          <label>1. 解剖视图（5 Views）</label>
          <div class="pill-row">${pillGroup('view', VIEWS, state.view)}</div>
        </div>
        <div class="control-group">
          <label>2. 真实羽色（4 Plumages）</label>
          <div class="pill-row">${pillGroup('plumage', PLUMAGES, state.plumage)}</div>
        </div>
        <div class="control-group">
          <label>3. 反向性二态（雌略丰满 / 雄略轻盈）</label>
          <div class="pill-row">
            ${pillGroup('sex', [{ id: 'female', label: '♀ 雌鸟 (~34g)' }, { id: 'male', label: '♂ 雄鸟 (~29.5g)' }], state.sex)}
          </div>
        </div>
        <div class="control-group">
          <label>4. EAAFP 上胫部脚旗与刻字码</label>
          <div class="pill-row">
            ${pillGroup('flagColor', FLAGS, state.flagColor)}
            <input class="code-input" id="flag-code-input" maxlength="2" value="${state.flagCode}" aria-label="两位脚旗编码" />
          </div>
        </div>
        <div class="control-group">
          <label>5. 骨骼可动姿态</label>
          <div class="pill-row">${pillGroup('motion', MOTIONS, state.motion)}</div>
        </div>
        <div class="control-group">
          <label>6. 展示选项</label>
          <div class="pill-row">
            ${pillGroup('bg', [{ id: 'tundra', label: '苔原滩涂' }, { id: 'mist', label: '极地晨雾' }, { id: 'dusk', label: '冷海暮色' }], state.bg)}
            <button class="pill-btn ${state.showAnnotations ? 'active' : ''}" id="toggle-ann">解剖标注：${state.showAnnotations ? '开' : '关'}</button>
            <button class="pill-btn ${state.flipX ? 'active' : ''}" id="toggle-flip">水平翻转</button>
          </div>
        </div>
      </div>
    </section>

    <section class="sheet-card">
      <h2 class="sheet-title">五视图同步巡检（点击任意视图切换主舞台）</h2>
      <div class="five-view-sheet">
        ${VIEWS.map(
          (v) => `
          <div class="view-tile" data-pick-view="${v.id}">
            ${renderSpoonyRigHTML({
              view: v.id,
              plumage: state.plumage,
              sex: state.sex,
              flagColor: state.flagColor,
              flagCode: state.flagCode,
              motion: v.id === 'flight_glide' ? 'flap' : v.id === 'forage_sweep' ? 'sweep' : 'idle',
            })}
            <span>${v.label}</span>
          </div>
        `,
        ).join('')}
      </div>
    </section>
  `;

  root.querySelectorAll<HTMLButtonElement>('[data-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.key as keyof StudioState;
      const v = btn.dataset.val === '__null__' ? null : btn.dataset.val;
      (state as unknown as Record<string, unknown>)[k] = v;
      render();
    });
  });

  root.querySelectorAll<HTMLElement>('[data-pick-view]').forEach((tile) => {
    tile.addEventListener('click', () => {
      state.view = tile.dataset.pickView as SpoonyView;
      render();
    });
  });

  const codeInput = root.querySelector<HTMLInputElement>('#flag-code-input');
  codeInput?.addEventListener('input', () => {
    const clean = codeInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 2);
    state.flagCode = clean || 'E7';
    render();
  });

  root.querySelector('#toggle-ann')?.addEventListener('click', () => {
    state.showAnnotations = !state.showAnnotations;
    render();
  });

  root.querySelector('#toggle-flip')?.addEventListener('click', () => {
    state.flipX = !state.flipX;
    render();
  });
}

render();
