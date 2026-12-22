/**
 * src/ui/overlays/ending-card.ts
 * 唯一结局与庄重离别纪念卡（严守 Style E 绘本氛围 + 压花银羽印记，零原生 Emoji）。
 */

import type { GameAPI, HomeView } from '../../types/index.ts';
import { renderIcon } from '../../assets/icons.ts';
import { renderSpoonyRigHTML } from '../../assets/spoony-rig.ts';

export function renderEndingOverlay(
  container: HTMLElement,
  api: GameAPI,
  view: HomeView,
): void {
  const ending = view.resolvedEnding;
  if (!ending) return;

  const isMortality = ending.tone === 'mortality';

  container.innerHTML = `
    <div class="overlay-backdrop">
      <div class="paper-sheet ending-sheet tone-${ending.tone}">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:9px;">
          <span class="tag-pill ${isMortality ? 'cr' : 'gold'}">
            ${renderIcon(isMortality ? 'silver_feather' : 'badge_medal', 14)}
            <span>${ending.code} · ${isMortality ? '离别归档' : '阶段结局'}</span>
          </span>
          ${view.identity?.flagCode ? `
            <span class="flag-charm ${view.identity.flagColor === 'white' ? 'white' : ''}">
              脚旗 ${view.identity.flagCode}
            </span>
          ` : ''}
        </div>

        <div style="height:152px;display:flex;align-items:center;justify-content:center;background:rgba(255,253,246,0.72);border:1.2px solid rgba(59,50,42,0.16);border-radius:15px;margin-bottom:12px;">
          <div style="width:146px;height:142px;">
            ${renderSpoonyRigHTML({
              view: isMortality ? 'roost_sleep' : 'flight_glide',
              motion: isMortality ? 'idle' : 'flap',
              plumage: view.plumage,
              sex: view.identity?.sex ?? 'female',
              flagColor: view.identity?.flagColor ?? null,
              flagCode: view.identity?.flagCode ?? null,
            })}
          </div>
        </div>

        <h2 class="sheet-title" style="font-size:21px;">${ending.title}</h2>
        <div style="font-size:12px;color:var(--sb-muted);margin-bottom:10px;font-weight:600;">${ending.subtitle}</div>
        <p style="margin:0 0 10px;font-size:13.5px;line-height:1.72;color:var(--sb-body);">${ending.epilogue}</p>

        ${ending.archiveNote ? `
          <div class="archive-note-box">
            ${renderIcon('silver_feather', 18)}
            <span>${ending.archiveNote}</span>
          </div>
        ` : ''}

        <div style="background:#ECF4EC;border:1px solid rgba(78,96,57,0.22);border-radius:12px;padding:10px 12px;font-size:12.5px;color:#2E4F34;line-height:1.58;margin-bottom:12px;">
          <strong>现实的微光：</strong>${ending.hope}
        </div>

        <details style="margin-bottom:14px;font-size:12px;color:var(--sb-muted);">
          <summary style="cursor:pointer;font-weight:700;">展开本局迁徙回忆录（${view.memories.length} 条）</summary>
          <ul style="margin:6px 0 0;padding-left:16px;line-height:1.58;">
            ${view.memories.map((m) => `<li>${m.text}</li>`).join('')}
          </ul>
        </details>

        <button class="btn btn-primary" id="ending-new-run" style="width:100%;padding:11px;">
          ${renderIcon('wind_depart', 17)} 开启新一趟迁徙（永久保留小屋档案）
        </button>
      </div>
    </div>
  `;

  container.querySelector('#ending-new-run')?.addEventListener('click', async () => {
    await api.dispatch({ type: 'RESET_RUN' });
  });
}
