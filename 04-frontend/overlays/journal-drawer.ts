/**
 * 04-frontend/overlays/journal-drawer.ts
 * 统一「野外观察手账」抽屉（合并：旅途备忘 / 鸟类图鉴 / 小屋档案 / 存档与演示工坊），
 * 取代原来杂乱的 5 格底栏与顶栏调试按钮，让主场景始终保持极致沉浸！
 */

import type { GameAPI } from '../../01-types/index.ts';
import { renderIcon } from '../art/icons.ts';
import { renderCabinContentHTML } from '../screens/03-cabin.ts';
import { renderAtlasInto } from '../screens/05-atlas.ts';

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
        <div class="paper-sheet" style="padding:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <div style="display:flex;align-items:center;gap:8px;">
              ${renderIcon('journal_seal', 24)}
              <div>
                <h3 class="sheet-title" style="margin:0;font-size:16.5px;">野外观察手账</h3>
                <div style="font-size:11px;color:var(--sb-muted);">东亚—澳大利西亚迁飞区 · 个人田野档案</div>
              </div>
            </div>
            <button class="btn btn-soft" id="journal-close" style="min-width:36px;min-height:36px;padding:6px;" aria-label="合上手账">
              ${renderIcon('close_ink', 16)}
            </button>
          </div>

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

          <div id="journal-tab-body"></div>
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
              <strong style="font-size:13.5px;">${home.place.name} · 当前体况</strong>
              <span class="tag-pill">${id.sex === 'female' ? '雌鸟' : '雄鸟'} · ${id.age === 'adult' ? '成鸟' : '当年幼鸟'}</span>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;font-size:12px;">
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
                <button class="btn btn-soft" id="j-replay-intro" style="flex:1;font-size:12px;min-height:36px;">
                  重温本站风物短片
                </button>
              ` : ''}
              <button class="btn btn-soft" id="j-toggle-tide" style="flex:1;font-size:12px;min-height:36px;">
                ${renderIcon(home.tide === 'low' ? 'tide_high' : 'tide_low', 16)}
                切换为${home.tide === 'low' ? '涨潮' : '退潮'}
              </button>
              <button class="btn btn-soft" id="j-replay-guide" style="flex:1;font-size:12px;min-height:36px;">
                ${renderIcon('insight', 16)} 重看背景与操作引导
              </button>
            </div>
          </div>

          <div class="journal-card">
            <div style="font-size:13px;font-weight:800;margin-bottom:7px;">本站探索备忘</div>
            <div style="display:flex;flex-direction:column;gap:6px;">
              ${home.tasks
                .map(
                  (t) => `
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;padding:6px 8px;border-radius:9px;background:var(--sb-paper-mid);">
                  <span>${t.title}</span>
                  <span style="display:inline-flex;align-items:center;gap:3px;font-weight:700;color:${t.completed ? 'var(--sb-moss)' : 'var(--sb-muted)'};">
                    ${t.completed ? renderIcon('check_ink', 14) : t.locked ? renderIcon('lock_wax', 14) : ''}
                    ${t.completed ? '已完成' : t.locked ? '未解锁' : '待探索'}
                  </span>
                </div>
              `,
                )
                .join('')}
            </div>
            <div style="margin-top:8px;font-size:11.5px;color:var(--sb-muted);">${home.departHint}</div>
          </div>

          <div class="journal-card" style="margin-bottom:0;">
            <div style="font-size:13px;font-weight:800;margin-bottom:6px;">迁徙回忆录（${home.memories.length}）</div>
            <ul style="margin:0;padding-left:16px;font-size:12px;line-height:1.6;color:var(--sb-body);">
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
          <div style="font-size:13px;font-weight:800;margin-bottom:8px;">独立美术标本工坊</div>
          <a class="btn btn-primary" href="./art/rig-showcase.html" target="_blank" style="width:100%;text-decoration:none;">
            ${renderIcon('storybook_mode', 17)} 打开勺嘴鹬五视图 × 四羽色展示台
          </a>
        </div>

        <div class="journal-card">
          <div style="font-size:13px;font-weight:800;margin-bottom:8px;">快速演示与重置</div>
          <div style="display:flex;flex-direction:column;gap:7px;">
            <button class="btn btn-soft" id="demo-ready">载入预设：第 1 站楚科奇准备就绪</button>
            <button class="btn btn-soft" id="demo-post">载入预设：已环志亮绿 E7（即刻体验起飞/偏航）</button>
            <button class="btn btn-danger-soft" id="reset-current">结束本局重选身份（永久保留小屋与直觉）</button>
          </div>
        </div>

        <div class="journal-card" style="margin-bottom:0;">
          <div style="font-size:13px;font-weight:800;margin-bottom:7px;">JSON 存档备份与恢复</div>
          <textarea id="save-json-box" rows="5" style="width:100%;font-family:ui-monospace,monospace;font-size:11px;border-radius:10px;border:1.3px solid rgba(59,50,42,0.28);padding:8px;background:var(--sb-paper);">${currentJson}</textarea>
          <div style="display:flex;gap:8px;margin-top:8px;">
            <button class="btn btn-soft" id="copy-save" style="flex:1;">复制存档</button>
            <button class="btn btn-primary" id="import-save" style="flex:1;">导入 JSON</button>
          </div>
          <div id="import-msg" style="font-size:11.5px;margin-top:6px;color:#8B3124;"></div>
        </div>
      `;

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
