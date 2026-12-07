/**
 * 04-frontend/screens/05-atlas.ts
 * 野外手账 · 「图鉴」页签（严格斜体拉丁学名 + IUCN 分级 + 手绘水彩物种卡片，零 Emoji）。
 */

import type { AtlasView } from '../../01-types/index.ts';
import { renderIcon } from '../art/icons.ts';
import { renderSpoonyRigHTML } from '../art/spoony-rig.ts';
import barTailedSvg from '../../ui-kit/svg/birds/bar_tailed.svg';
import greatKnotSvg from '../../ui-kit/svg/birds/great_knot.svg';
import silhouetteSvg from '../../ui-kit/svg/birds/silhouette.svg';

let selectedBirdId: string | null = null;

function renderSpeciesArt(artKey: string, unlocked: boolean): string {
  if (!unlocked) {
    return `<img src="${silhouetteSvg}" alt="未解锁鸟种剪影" style="opacity:0.42;"/>`;
  }
  if (artKey === 'sbs') {
    return renderSpoonyRigHTML({ view: 'side_standing', plumage: 'breeding', sex: 'female', flagColor: 'lime_green', flagCode: 'E7' });
  }
  if (artKey === 'bar_tailed_godwit') {
    return `<img src="${barTailedSvg}" alt="斑尾塍鹬"/>`;
  }
  if (artKey === 'great_knot') {
    return `<img src="${greatKnotSvg}" alt="大滨鹬"/>`;
  }
  if (artKey === 'red_necked_stint') {
    return `
      <svg viewBox="0 0 120 90" width="94" height="70" aria-label="红颈滨鹬">
        <path d="M 55 62 L 53 80 M 67 62 L 69 80" stroke="#3B322A" stroke-width="2.4" stroke-linecap="round"/>
        <ellipse cx="62" cy="50" rx="26" ry="15" fill="#FAF7F0" stroke="#3B322A" stroke-width="1.3"/>
        <path d="M 46 44 C 58 34, 82 36, 94 52 C 78 56, 56 54, 46 44 Z" fill="#5A4232"/>
        <circle cx="42" cy="38" r="13" fill="#C9643D" stroke="#3B322A" stroke-width="1.3"/>
        <path d="M 30 37 L 14 40" stroke="#221E1B" stroke-width="2.3" stroke-linecap="round"/>
        <circle cx="38" cy="35" r="2.6" fill="#111"/><circle cx="37.2" cy="34.2" r="0.9" fill="#FFF"/>
      </svg>
    `;
  }
  if (artKey === 'dunlin') {
    return `
      <svg viewBox="0 0 120 90" width="94" height="70" aria-label="黑腹滨鹬">
        <path d="M 56 62 L 54 80 M 68 62 L 70 80" stroke="#3B322A" stroke-width="2.4" stroke-linecap="round"/>
        <ellipse cx="63" cy="50" rx="27" ry="15" fill="#FAF7F0" stroke="#3B322A" stroke-width="1.3"/>
        <ellipse cx="59" cy="57" rx="14" ry="7" fill="#1F2226"/>
        <path d="M 46 43 C 60 32, 84 36, 96 52 C 78 55, 58 53, 46 43 Z" fill="#9A5334"/>
        <circle cx="42" cy="38" r="12" fill="#E8E1D5" stroke="#3B322A" stroke-width="1.3"/>
        <path d="M 31 37 Q 18 39 10 46" fill="none" stroke="#221E1B" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="38" cy="35" r="2.5" fill="#111"/>
      </svg>
    `;
  }
  return `
    <svg viewBox="0 0 120 90" width="94" height="70" aria-label="长尾贼鸥">
      <path d="M 76 48 L 116 42 M 76 50 L 114 48" stroke="#3B322A" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M 30 46 C 46 32, 74 34, 84 48 C 68 58, 44 58, 30 46 Z" fill="#F4F2EC" stroke="#3B322A" stroke-width="1.3"/>
      <path d="M 42 42 C 56 26, 78 24, 96 34 C 82 44, 62 48, 42 42 Z" fill="#596470"/>
      <circle cx="32" cy="38" r="9.5" fill="#F8F3D8" stroke="#3B322A" stroke-width="1.2"/>
      <path d="M 24 34 C 28 28, 38 28, 41 34 Z" fill="#23282E"/>
      <path d="M 23 39 L 13 42" stroke="#23282E" stroke-width="2.5" stroke-linecap="round"/>
    </svg>
  `;
}

export function renderAtlasInto(container: HTMLElement, view: AtlasView): void {
  const detailItem = selectedBirdId ? view.birds.find((b) => b.bird.id === selectedBirdId) ?? null : null;

  container.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:9px;">
      <span style="font-size:12px;color:var(--sb-muted);">点击已收录鸟种查看辨识特征与引文</span>
      <span class="tag-pill">${view.unlockedCount} / ${view.totalCount}</span>
    </div>

    ${detailItem && detailItem.unlocked ? `
      <div class="grid-notebook-panel" style="margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;">
          <div>
            <span class="tag-pill ${detailItem.bird.iucn.toLowerCase()}">IUCN ${detailItem.bird.iucn}</span>
            <h4 style="margin:5px 0 2px;font-family:var(--font-serif);font-size:16px;">${detailItem.bird.cnName} <span style="font-size:11.5px;font-weight:500;color:var(--sb-muted);">${detailItem.bird.enName}</span></h4>
            <div style="font-family:var(--font-latin);font-style:italic;font-size:12px;color:#47606E;">${detailItem.bird.latinName}</div>
          </div>
          <button class="btn btn-soft" id="close-bird-detail" style="min-width:32px;min-height:32px;padding:4px;">
            ${renderIcon('close_ink', 14)}
          </button>
        </div>

        <ul style="margin:8px 0;padding-left:16px;font-size:12px;line-height:1.58;">
          ${detailItem.bird.traits.map((t) => `<li>${t}</li>`).join('')}
        </ul>

        <div style="background:rgba(255,253,246,0.85);border-radius:10px;padding:8px 10px;font-size:12px;line-height:1.5;">
          <strong>野外笔记：</strong>${detailItem.bird.coldFact}
        </div>
        ${detailItem.bird.artSimplificationNote ? `
          <div style="margin-top:5px;font-size:11px;color:var(--sb-muted);">※ 艺术简化说明：${detailItem.bird.artSimplificationNote}</div>
        ` : ''}
        <div style="margin-top:6px;font-size:11px;color:var(--sb-muted);">
          引文：${detailItem.citations.map((c) => `${c.authors} (${c.year})`).join('；')}
        </div>
      </div>
    ` : ''}

    <div class="atlas-grid">
      ${view.birds
        .map(
          (item) => `
        <article class="bird-card ${item.unlocked ? '' : 'locked'}" data-bird-id="${item.bird.id}">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:10px;color:var(--sb-muted);font-weight:700;">${item.bird.catalogNo}</span>
            <span class="tag-pill ${item.bird.iucn.toLowerCase()}">${item.bird.iucn}</span>
          </div>
          <div class="bird-art-frame">
            ${renderSpeciesArt(item.bird.artKey, item.unlocked)}
          </div>
          <div style="font-family:var(--font-serif);font-size:13.5px;font-weight:700;">${item.unlocked ? item.bird.cnName : '未收录'}</div>
          <div style="font-family:var(--font-latin);font-size:10.5px;font-style:italic;color:var(--sb-muted);">
            ${item.unlocked ? item.bird.latinName : '探索湿地与热点解锁'}
          </div>
        </article>
      `,
        )
        .join('')}
    </div>
  `;

  container.querySelector('#close-bird-detail')?.addEventListener('click', () => {
    selectedBirdId = null;
    renderAtlasInto(container, view);
  });

  container.querySelectorAll<HTMLElement>('[data-bird-id]').forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.dataset.birdId!;
      const target = view.birds.find((b) => b.bird.id === id);
      if (!target || !target.unlocked) return;
      selectedBirdId = selectedBirdId === id ? null : id;
      renderAtlasInto(container, view);
    });
  });
}
