/**
 * src/ui/screens/atlas.ts
 * 野外手账 · 「图鉴」页签（严格斜体拉丁学名 + IUCN 分级 + 手绘水彩物种卡片，零 Emoji）。
 */

import type { AtlasView } from '../../types/index.ts';
import { renderIcon } from '../../assets/icons.ts';
import sbsSvg from '../../../ui-kit/svg/birds/sbs.svg';
import redNeckedStintSvg from '../../../ui-kit/svg/birds/red_necked_stint.svg';
import dunlinSvg from '../../../ui-kit/svg/birds/dunlin.svg';
import barTailedGodwitSvg from '../../../ui-kit/svg/birds/bar_tailed_godwit.svg';
import greatKnotSvg from '../../../ui-kit/svg/birds/great_knot.svg';
import silhouetteSvg from '../../../ui-kit/svg/birds/silhouette.svg';

let selectedBirdId: string | null = null;

const SPECIES_ART: Readonly<Record<string, { readonly src: string; readonly alt: string }>> = {
  sbs: { src: sbsSvg, alt: '勺嘴鹬' },
  red_necked_stint: { src: redNeckedStintSvg, alt: '红颈滨鹬' },
  dunlin: { src: dunlinSvg, alt: '黑腹滨鹬' },
  bar_tailed_godwit: { src: barTailedGodwitSvg, alt: '斑尾塍鹬' },
  great_knot: { src: greatKnotSvg, alt: '大滨鹬' },
};

function renderSpeciesArt(artKey: string, unlocked: boolean): string {
  if (!unlocked) {
    return `<img src="${silhouetteSvg}" alt="未解锁鸟种剪影" style="opacity:0.42;"/>`;
  }
  const art = SPECIES_ART[artKey];
  if (art) {
    return `<img src="${art.src}" alt="${art.alt}繁殖羽简笔画"/>`;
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
