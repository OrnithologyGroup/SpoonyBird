/** 野外手账。封面、装订和页签只在打开时装配一次。 */
import type { GameAPI, HomeView } from '../../types/index.ts';
import { renderIcon } from '../../assets/icons.ts';
import { renderCabinContentHTML } from '../screens/cabin.ts';
import { renderAtlasInto } from '../screens/atlas.ts';

type JournalTab = 'journey' | 'atlas' | 'cabin' | 'archive';

function renderJourney(body: HTMLElement, home: HomeView): void {
  const { place, identity, stats, tasks, memories } = home;
  if (!place || !identity) return;
  const main = tasks.filter(t => t.role === 'main');
  body.innerHTML = `
    <div class="journey-page">
      <section class="field-entry">
        <div class="book-heading">
          <h3>${place.name}</h3>
          <span class="ink-stamp">${identity.sex === 'female' ? '雌' : '雄'} · ${identity.age === 'adult' ? '成鸟' : '幼鸟'}</span>
        </div>
        <div class="vital-list">
          <span>${renderIcon('fat')}体脂 <b>${stats.fat}/${stats.maxFat}</b></span>
          <span>${renderIcon('health')}健康 <b>${stats.health}</b></span>
          <span>${renderIcon('nav')}导航 <b>${stats.nav}</b></span>
          <span>${renderIcon('flock')}鸟群 <b>${stats.flock}</b></span>
          <span>${renderIcon('trust')}信任 <b>${stats.trust}</b></span>
          <span>${renderIcon('curiosity')}探索 <b>${stats.curiosity}</b></span>
        </div>
        <div class="book-actions">
          ${home.canReplayIntro ? `<button class="btn btn-soft" id="j-replay-intro">${renderIcon('storybook_mode', 17)}重看短片</button>` : ''}
          <button class="btn btn-soft" id="j-replay-guide">${renderIcon('insight', 17)}玩法</button>
        </div>
      </section>
      <section class="field-entry">
        <div class="book-heading">
          <h3>本站足迹</h3>
          ${main.length ? `<span>主线 ${main.filter(t => t.completed).length} / ${main.length}</span>` : ''}
        </div>
        ${tasks.map(t => `
          <div class="task-line ${t.completed ? 'done' : ''}">
            ${renderIcon(t.completed ? 'check_ink' : t.locked ? 'lock_wax' : 'curiosity', 18)}
            <span>${t.title}</span>
            <span>${t.completed ? '已完成' : t.locked ? '未解锁' : t.role === 'main' ? '待完成' : '探索'}</span>
          </div>`).join('')}
      </section>
      <section class="field-entry journey-log">
        <div class="book-heading"><h3>旅途记录</h3><span>${memories.length} 条</span></div>
        <ul class="travel-log"></ul>
      </section>
    </div>`;
  const log = body.querySelector('.travel-log')!;
  for (const memory of [...memories].reverse()) {
    const item = document.createElement('li');
    item.textContent = memory.text;
    log.append(item);
  }
}

export function renderJournalOverlay(
  container: HTMLElement,
  api: GameAPI,
  onClose: () => void,
  onReplayGuide: () => void,
): void {
  container.innerHTML = `
    <div class="overlay-backdrop" id="journal-backdrop">
      <section class="field-book" aria-label="野外手账">
        <header class="panel-head">
          ${renderIcon('journal_seal', 24)}
          <h3 class="sheet-title">野外手账</h3>
          <button class="panel-action" id="journal-close" aria-label="合上手账">${renderIcon('close_ink', 19)}</button>
        </header>
        <nav class="journal-tabs" aria-label="手账目录">
          <button class="journal-tab" data-jtab="journey">${renderIcon('nav', 16)}旅途</button>
          <button class="journal-tab" data-jtab="atlas">${renderIcon('atlas_bird', 16)}图鉴</button>
          <button class="journal-tab" data-jtab="cabin">${renderIcon('cabin_nest', 16)}小屋</button>
          <button class="journal-tab" data-jtab="archive">${renderIcon('settings_compass', 16)}档案</button>
        </nav>
        <div class="book-page">
          <div class="binding-rings" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          <div id="journal-tab-body" tabindex="0"></div>
        </div>
      </section>
    </div>`;
  const bodyEl = container.querySelector<HTMLElement>('#journal-tab-body')!;
  const tabs = container.querySelectorAll<HTMLButtonElement>('[data-jtab]');
  function openPage(tab: JournalTab): void {
    if (bodyEl.dataset.tab === tab) return;
    bodyEl.dataset.tab = tab;
    tabs.forEach(btn => btn.setAttribute('aria-current', btn.dataset.jtab === tab ? 'page' : 'false'));
    bodyEl.scrollTop = 0;
    if (tab === 'journey') {
      renderJourney(bodyEl, api.getView('home'));
      bodyEl.querySelector('#j-replay-intro')?.addEventListener('click', () => {
        onClose();
        void api.dispatch({ type: 'OPEN_INTRO' });
      });
      bodyEl.querySelector('#j-replay-guide')?.addEventListener('click', onReplayGuide);
    } else if (tab === 'atlas') {
      renderAtlasInto(bodyEl, api.getView('atlas'));
    } else if (tab === 'cabin') {
      bodyEl.innerHTML = renderCabinContentHTML(api.getView('cabin'));
    } else {
      renderArchive(bodyEl, api, onClose);
    }
  }
  container.querySelector('#journal-close')!.addEventListener('click', onClose);
  container.querySelector('#journal-backdrop')!.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) onClose();
  });
  tabs.forEach(btn => btn.addEventListener('click', () => openPage(btn.dataset.jtab as JournalTab)));
  openPage('journey');
}

function renderArchive(bodyEl: HTMLElement, api: GameAPI, onClose: () => void): void {
  const currentJson = api.exportSave();
  bodyEl.innerHTML = `
    <div class="journal-card">
      <a class="btn btn-primary" href="./art/rig-showcase.html" target="_blank" style="width:100%;text-decoration:none;">
        ${renderIcon('storybook_mode', 17)} 观察羽色
      </a>
    </div>

    <div class="journal-card">
      <details class="sources">
        <summary>演示与重置</summary>
        <div class="story-choices">
          <button class="btn btn-soft" id="demo-ready">从楚科奇开始</button>
          <button class="btn btn-soft" id="demo-post">从环志后开始</button>
          <button class="btn btn-danger-soft" id="reset-current">结束本局，重新选鸟</button>
        </div>
      </details>
    </div>

    <div class="journal-card" style="margin-bottom:0;">
      <details class="sources">
        <summary>存档备份与恢复</summary>
        <textarea id="save-json-box" aria-label="存档 JSON" rows="5" style="width:100%;"></textarea>
        <div class="book-actions">
          <button class="btn btn-soft" id="copy-save">复制存档</button>
          <button class="btn btn-primary" id="import-save">导入存档</button>
        </div>
      </details>
      <div id="import-msg" role="status"></div>
    </div>
  `;

  bodyEl.querySelector<HTMLTextAreaElement>('#save-json-box')!.value = currentJson;
  bodyEl.querySelector('#demo-ready')?.addEventListener('click', async () => {
    await api.dispatch({ type: 'LOAD_DEMO', preset: 'station1_ready' });
    onClose();
  });
  bodyEl.querySelector('#demo-post')?.addEventListener('click', async () => {
    await api.dispatch({ type: 'LOAD_DEMO', preset: 'station1_post_banding' });
    onClose();
  });
  bodyEl.querySelector('#reset-current')?.addEventListener('click', async () => {
    await api.dispatch({ type: 'RESET_RUN' });
    onClose();
  });
  bodyEl.querySelector('#copy-save')?.addEventListener('click', async () => {
    const box = bodyEl.querySelector<HTMLTextAreaElement>('#save-json-box')!;
    try {
      await navigator.clipboard.writeText(box.value);
      bodyEl.querySelector('#import-msg')!.textContent = '已复制到剪贴板。';
    } catch {
      box.select();
      bodyEl.querySelector('#import-msg')!.textContent = '已全选，请按 Ctrl+C 复制。';
    }
  });
  bodyEl.querySelector('#import-save')?.addEventListener('click', async () => {
    const box = bodyEl.querySelector<HTMLTextAreaElement>('#save-json-box')!;
    const res = await api.dispatch({ type: 'IMPORT_SAVE', rawJson: box.value });
    if (res.ok) onClose();
    else bodyEl.querySelector('#import-msg')!.textContent = `导入失败：${res.error ?? '格式无效'}`;
  });
}
