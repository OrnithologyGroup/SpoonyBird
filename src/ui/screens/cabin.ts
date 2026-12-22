/**
 * src/ui/screens/cabin.ts
 * 野外手账 · 「小屋」页签：结局画廊、隐藏成就徽章、湿地明信片与 T1–T3 参考文献总库（零 Emoji）。
 */

import type { CabinView } from '../../types/index.ts';
import { renderIcon } from '../../assets/icons.ts';
import pcChukotka from '../../../ui-kit/postcards/01-chukotka.jpg';
import pcTiaozini from '../../../ui-kit/postcards/03-tiaozini.jpg';
import pcHuanan from '../../../ui-kit/postcards/04-huanan.jpg';
import pcThai from '../../../ui-kit/postcards/05-thaigulf.jpg';
import pcMottama from '../../../ui-kit/postcards/06-mottama.jpg';
import pcYalu from '../../../ui-kit/postcards/02-yalu.jpg';

const POSTCARD_IMG: Readonly<Record<string, string>> = {
  pc_chukotka: pcChukotka,
  pc_tiaozini: pcTiaozini,
  pc_huanan: pcHuanan,
  pc_yalu: pcYalu,
  pc_thai: pcThai,
  pc_mottama: pcMottama,
};

export function renderCabinContentHTML(view: CabinView): string {
  return `
    <div class="journal-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:9px;">
        <strong style="font-size:13.5px;display:inline-flex;align-items:center;gap:6px;">
          ${renderIcon('cabin_nest', 18)} 迁徙纪念馆
        </strong>
        <span class="ink-stamp">累计 ${view.totalRuns} 次</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;">
        <div style="background:var(--sb-paper-mid);border-radius:11px;padding:8px 4px;">
          <div style="font-size:17px;font-weight:800;color:var(--sb-teal);">${view.endingsUnlocked}/${view.endingsTotal}</div>
          <div style="font-size:11px;color:var(--sb-muted);">结局档案</div>
        </div>
        <div style="background:var(--sb-paper-mid);border-radius:11px;padding:8px 4px;">
          <div style="font-size:17px;font-weight:800;color:#9A6D18;">${view.badgesUnlocked}/${view.badgesTotal}</div>
          <div style="font-size:11px;color:var(--sb-muted);">徽章成就</div>
        </div>
        <div style="background:var(--sb-paper-mid);border-radius:11px;padding:8px 4px;">
          <div style="font-size:17px;font-weight:800;color:var(--sb-moss);">${view.birdsCount.unlocked}/${view.birdsCount.total}</div>
          <div style="font-size:11px;color:var(--sb-muted);">收录鸟种</div>
        </div>
      </div>
    </div>

    <div class="journal-card">
      <div style="font-size:13px;font-weight:800;margin-bottom:8px;display:flex;align-items:center;gap:5px;">
        ${renderIcon('silver_feather', 17)} 结局与银羽档案
      </div>
      <div style="display:flex;flex-direction:column;gap:7px;">
        ${view.endings
          .map(
            (e) => `
          <div style="border:1px solid rgba(59,50,42,0.18);border-radius:12px;padding:9px 10px;background:${e.unlocked ? 'var(--sb-paper-hi)' : '#F2EFE6'};opacity:${e.unlocked ? 1 : 0.72};">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <strong style="font-size:12.5px;">${e.unlocked ? e.title : '未发现的结局'}</strong>
              <span class="ink-stamp ${e.tone === 'mortality' ? 'cr' : 'gold'}">
                ${e.unlocked ? `×${e.count}` : '未解锁'}
              </span>
            </div>
            ${e.epilogue ? `<p style="margin:5px 0 0;font-size:11.5px;color:var(--sb-body);line-height:1.5;">${e.epilogue}</p>` : ''}
          </div>
        `,
          )
          .join('')}
      </div>
    </div>

    <div class="journal-card">
      <div style="font-size:13px;font-weight:800;margin-bottom:8px;display:flex;align-items:center;gap:5px;">
        ${renderIcon('badge_medal', 17)} 探索徽章
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;">
        ${view.badges
          .map(
            (b) => `
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;padding:8px 9px;border-radius:11px;background:${b.unlocked ? '#F4F8F0' : '#F4F1E8'};border:1px solid rgba(59,50,42,0.14);">
            <div style="display:flex;gap:7px;align-items:flex-start;">
              ${renderIcon(b.unlocked ? 'badge_medal' : 'lock_wax', 18)}
              <div>
                <div style="font-size:12.5px;font-weight:700;">${b.title}</div>
                ${b.unlocked || !b.secret ? `<div>${b.desc}</div>` : ''}
              </div>
            </div>
          </div>
        `,
          )
          .join('')}
      </div>
    </div>

    <div class="journal-card">
      <div style="font-size:13px;font-weight:800;margin-bottom:8px;">沿途湿地明信片</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        ${view.postcards
          .map(
            (pc) => `
          <div style="border-radius:12px;overflow:hidden;border:1.3px solid rgba(59,50,42,0.2);background:var(--sb-paper-hi);">
            <div style="height:82px;background:var(--sb-paper-mid);display:flex;align-items:center;justify-content:center;overflow:hidden;">
              ${pc.unlocked && POSTCARD_IMG[pc.id]
                ? `<img src="${POSTCARD_IMG[pc.id]}" alt="${pc.placeName}" style="width:100%;height:100%;object-fit:cover;"/>`
                : `<span style="display:inline-flex;align-items:center;gap:4px;font-size:11px;color:var(--sb-muted);">${renderIcon('lock_wax', 14)}尚未寄出</span>`}
            </div>
            <div style="padding:6px 7px;font-size:11px;font-weight:700;">${pc.placeName}</div>
          </div>
        `,
          )
          .join('')}
      </div>
    </div>

    <div class="journal-card" style="margin-bottom:0;">
      <details>
        <summary style="cursor:pointer;font-size:12.5px;font-weight:800;color:var(--sb-teal);display:flex;align-items:center;gap:5px;">
          ${renderIcon('citation', 16)} 参考资料 · ${view.citations.length} 篇
        </summary>
        <ul style="margin:9px 0 0;padding-left:16px;font-size:11.5px;line-height:1.6;color:var(--sb-body);">
          ${view.citations
            .map((c) => `<li style="margin-bottom:5px;"><strong>[${c.tier}]</strong> ${c.authors} (${c.year}). <i>${c.title}</i>. ${c.publisher}.</li>`)
            .join('')}
        </ul>
      </details>
    </div>
  `;
}
