/**
 * src/ui/overlays/journal-drawer.ts
 * 统一「野外观察手账」抽屉（合并：旅途备忘 / 鸟类图鉴 / 小屋档案 / 存档与演示工坊），
 * 取代原来杂乱的 5 格底栏与顶栏调试按钮，让主场景始终保持极致沉浸！
 */

import type { GameAPI } from '../../types/index.ts';
import { renderIcon } from '../../assets/icons.ts';
import { renderCabinContentHTML } from '../screens/cabin.ts';
import { renderAtlasInto } from '../screens/atlas.ts';

export type JournalTab = 'journey' | 'atlas' | 'cabin' | 'archive';

let currentTab: JournalTab = 'journey';

export function renderJournalOverlay(
  container: HTMLElement,
  api: GameAPI,
  onClose: () => void,
  onReplayGuide: () => void,
): void {
  const draw = () => {
    const home = api.getView('home');
    const cabin = api.getView('cabin');
    const atlas = api.getView('atlas');

    container.innerHTML = `
      <div class="overlay-backdrop" id="journal-backdrop">
        <div class="field-book">
          <header class="panel-head">
            ${renderIcon('journal_seal', 24)}
            <h3 class="sheet-title">野外手账</h3>
            <button class="panel-action" id="journal-close" aria-label="合上手账">
              ${renderIcon('close_ink', 19)}
            </button>
          </header>

          <div class="journal-tabs">
            <button class="journal-tab ${currentTab === 'journey' ? 'active' : ''}" data-jtab="journey">
              ${renderIcon('nav', 15)} 旅途
            </button>
            <button class="journal-tab ${currentTab === 'atlas' ? 'active' : ''}" data-jtab="atlas">
              ${renderIcon('atlas_bird', 15)} 图鉴
            </button>
            <button class="journal-tab ${currentTab === 'cabin' ? 'active' : ''}" data-jtab="cabin">
              ${renderIcon('cabin_nest', 15)} 小屋
            </button>
            <button class="journal-tab ${currentTab === 'archive' ? 'active' : ''}" data-jtab="archive">
              ${renderIcon('settings_compass', 15)} 档案
            </button>
          </div>

          <div class="book-page">
            <div class="binding-rings" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
            <div id="journal-tab-body"></div>
          </div>
        </div>
      </div>
    `;

    const bodyEl = container.querySelector<HTMLElement>('#journal-tab-body')!;

    if (currentTab === 'journey') {
      const st = home.stats;
      const id = home.identity;
      bodyEl.innerHTML = `
        ${home.hasActiveRun && home.place && id ? `
          <div class="journal-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <strong style="font-size:13.5px;">${home.place.name.replace('Headstarting ', '')}</strong>
              <span class="tag-pill">${id.sex === 'female' ? '雌鸟' : '雄鸟'} · ${id.age === 'adult' ? '成鸟' : '当年幼鸟'}</span>
            </div>
            <div class="vital-list">
              <div style="display:flex;align-items:center;gap:5px;">${renderIcon('fat', 16)} 体脂 <strong>${st.fat}/${st.maxFat}</strong></div>
              <div style="display:flex;align-items:center;gap:5px;">${renderIcon('health', 16)} 健康 <strong>${st.health}/100</strong></div>
              <div style="display:flex;align-items:center;gap:5px;">${renderIcon('nav', 16)} 导航 <strong>${st.nav}/100</strong></div>
              <div style="display:flex;align-items:center;gap:5px;">${renderIcon('flock', 16)} 鸟群 <strong>${st.flock}</strong></div>
              <div style="display:flex;align-items:center;gap:5px;">${renderIcon('trust', 16)} 信任 <strong>${st.trust}</strong></div>
              <div style="display:flex;align-items:center;gap:5px;">${renderIcon('curiosity', 16)} 探索 <strong>${st.curiosity}</strong></div>
            </div>

            <div class="stitch-divider"></div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${home.place.intro.length > 0 ? `
                <button class="btn btn-soft" id="j-replay-intro" style="flex:1;padding:4px;">
                  重看短片
                </button>
              ` : ''}
              <button class="btn btn-soft" id="j-toggle-tide" style="flex:1;padding:4px;">
                ${renderIcon(home.tide === 'low' ? 'tide_high' : 'tide_low', 16)}
                ${home.tide === 'low' ? '涨潮' : '退潮'}
              </button>
              <button class="btn btn-soft" id="j-replay-guide" style="flex:1;padding:4px;">
                ${renderIcon('insight', 16)} 玩法
              </button>
            </div>
          </div>

          <div class="journal-card">
            <div style="font-size:13px;font-weight:800;margin-bottom:7px;">本站足迹</div>
            <div>
              ${home.tasks
                .map(
                  (t) => `
                <div class="task-line">
                  ${renderIcon(t.completed ? 'check_ink' : t.locked ? 'lock_wax' : 'curiosity', 18)}
                  <span>${t.title}</span>
                  <span>${t.completed ? '完成' : t.locked ? '未解锁' : '待探索'}</span>
                </div>
              `,
                )
                .join('')}
            </div>

          </div>

          <div class="journal-card" style="margin-bottom:0;">
            <div style="font-size:13px;font-weight:800;margin-bottom:6px;">旅途记录（${home.memories.length}）</div>
            <ul class="travel-log">
              ${[...home.memories].reverse().map((m) => `<li style="margin-bottom:4px;">${m.text}</li>`).join('')}
            </ul>
          </div>
        ` : `<div class="journal-card">尚未开启本局迁徙。</div>`}
      `;

      bodyEl.querySelector('#j-replay-intro')?.addEventListener('click', async () => {
        onClose();
        await api.dispatch({ type: 'OPEN_INTRO' });
      });
      bodyEl.querySelector('#j-toggle-tide')?.addEventListener('click', async () => {
        await api.dispatch({ type: 'TOGGLE_TIDE' });
        draw();
      });
      bodyEl.querySelector('#j-replay-guide')?.addEventListener('click', onReplayGuide);
    } else if (currentTab === 'atlas') {
      renderAtlasInto(bodyEl, atlas);
    } else if (currentTab === 'cabin') {
      bodyEl.innerHTML = renderCabinContentHTML(cabin);
    } else {
      const currentJson = api.exportSave();
      bodyEl.innerHTML = `
        <div class="journal-card">
          <a class="btn btn-primary" href="./art/rig-showcase.html" target="_blank" style="width:100%;text-decoration:none;">
            ${renderIcon('storybook_mode', 17)} 观察勺嘴鹬羽色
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
            <div style="display:flex;gap:8px;margin-top:8px;">
              <button class="btn btn-soft" id="copy-save" style="flex:1;">复制存档</button>
              <button class="btn btn-primary" id="import-save" style="flex:1;">导入存档</button>
            </div>
          </details>
          <div id="import-msg" style="font-size:11.5px;margin-top:6px;color:#8B3124;"></div>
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

    container.querySelector('#journal-close')?.addEventListener('click', onClose);
    container.querySelector('#journal-backdrop')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) onClose();
    });
    container.querySelectorAll<HTMLButtonElement>('[data-jtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentTab = btn.dataset.jtab as JournalTab;
        draw();
      });
    });
  };

  draw();
}
