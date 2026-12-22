/**
 * src/ui/screens/atlas.ts
 * 野外手账 · 「图鉴」页签（严格斜体拉丁学名 + IUCN 分级 + 手绘水彩物种卡片，零 Emoji）。
 */

import type { AtlasView } from '../../types/index.ts';
import { renderIcon } from '../../assets/icons.ts';
import dowitcher from '../../../ui-kit/svg/birds/dowitcher.svg';
import curlewSandpiper from '../../../ui-kit/svg/birds/curlew_sandpiper.svg';
import sandPlover from '../../../ui-kit/svg/birds/sand_plover.svg';
import spoonbillSvg from '../../../ui-kit/svg/birds/black_faced_spoonbill.svg';
import sbsSvg from '../../../ui-kit/svg/birds/sbs.svg';
import redNeckedStintSvg from '../../../ui-kit/svg/birds/red_necked_stint.svg';
import dunlinSvg from '../../../ui-kit/svg/birds/dunlin.svg';
import barTailedGodwitSvg from '../../../ui-kit/svg/birds/bar_tailed_godwit.svg';
import greatKnotSvg from '../../../ui-kit/svg/birds/great_knot.svg';

const SPECIES_ART: Readonly<Record<string, { readonly src: string; readonly alt: string }>> = {
  dowitcher: { src: dowitcher, alt: '半蹼鹬' },
  curlew_sandpiper: { src: curlewSandpiper, alt: '弯嘴滨鹬' },
  sand_plover: { src: sandPlover, alt: '铁嘴沙鸻' },
  black_faced_spoonbill: { src: spoonbillSvg, alt: '黑脸琵鹭' },
  sbs: { src: sbsSvg, alt: '勺嘴鹬' },
  red_necked_stint: { src: redNeckedStintSvg, alt: '红颈滨鹬' },
  dunlin: { src: dunlinSvg, alt: '黑腹滨鹬' },
  bar_tailed_godwit: { src: barTailedGodwitSvg, alt: '斑尾塍鹬' },
  great_knot: { src: greatKnotSvg, alt: '大滨鹬' },
};

function renderSpeciesArt(artKey: string, unlocked: boolean): string {
  const art = SPECIES_ART[artKey];
  if (art) {
    return `<img src="${art.src}" alt="${unlocked ? art.alt : '待发现的鸟种'}"/>`;
  }
  return `
    <svg viewBox="0 0 120 90" width="94" height="70" aria-label="${unlocked ? '长尾贼鸥' : '待发现的鸟种'}">
      <path d="M 76 48 L 116 42 M 76 50 L 114 48" stroke="#3B322A" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M 30 46 C 46 32, 74 34, 84 48 C 68 58, 44 58, 30 46 Z" fill="#F4F2EC" stroke="#3B322A" stroke-width="1.3"/>
      <path d="M 42 42 C 56 26, 78 24, 96 34 C 82 44, 62 48, 42 42 Z" fill="#596470"/>
      <circle cx="32" cy="38" r="9.5" fill="#F8F3D8" stroke="#3B322A" stroke-width="1.2"/>
      <path d="M 24 34 C 28 28, 38 28, 41 34 Z" fill="#23282E"/>
      <path d="M 23 39 L 13 42" stroke="#23282E" stroke-width="2.5" stroke-linecap="round"/>
    </svg>
  `;
}

export function renderAtlasInto(container: HTMLElement, view: AtlasView, selectedBirdId?: string): void {
  const detailItem = selectedBirdId ? view.birds.find((b) => b.bird.id === selectedBirdId) ?? null : null;

  container.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:9px;">
      <span style="font-size:12px;color:var(--sb-muted);">已遇见</span>
      <span class="ink-stamp">${view.unlockedCount} / ${view.totalCount}</span>
    </div>

    ${detailItem && detailItem.unlocked ? `
      <div class="grid-notebook-panel" style="margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;">
          <div>
            <span class="ink-stamp ${detailItem.bird.iucn.toLowerCase()}">IUCN ${detailItem.bird.iucn}</span>
            <h4 style="margin:5px 0 2px;font-family:var(--font-serif);font-size:16px;">${detailItem.bird.cnName} <span style="font-size:11.5px;font-weight:500;color:var(--sb-muted);">${detailItem.bird.enName}</span></h4>
            <div style="font-family:var(--font-latin);font-style:italic;font-size:12px;color:#47606E;">${detailItem.bird.latinName}</div>
          </div>
          <button class="btn btn-soft" id="close-bird-detail" aria-label="合上鸟种卡" style="min-width:32px;min-height:32px;padding:4px;">
            ${renderIcon('close_ink', 14)}
          </button>
        </div>

        <div class="bird-art-frame">${renderSpeciesArt(detailItem.bird.artKey, true)}</div>
        <ul style="margin:8px 0;padding-left:16px;font-size:12px;line-height:1.58;">
          ${detailItem.bird.traits.map((t) => `<li>${t}</li>`).join('')}
        </ul>

        <div style="background:rgba(255,253,246,0.85);border-radius:10px;padding:8px 10px;font-size:12px;line-height:1.5;">
          <strong>野外笔记：</strong>${detailItem.bird.coldFact}
        </div>
        <details class="sources"><summary>插画与参考资料</summary>
        ${detailItem.bird.artSimplificationNote ? `
          <div style="margin-top:5px;font-size:11px;color:var(--sb-muted);">${detailItem.bird.artSimplificationNote}</div>
        ` : ''}
        <div style="margin-top:6px;font-size:11px;color:var(--sb-muted);">
          引文：${detailItem.citations.map((c) => `${c.authors} (${c.year})`).join('；')}
        </div>
        </details>
      </div>
    ` : ''}

    <div class="atlas-grid">
      ${view.birds
        .map(
          (item) => `
        <button ${item.unlocked ? '' : 'disabled'} class="bird-card ${item.unlocked ? '' : 'locked'}" data-bird-id="${item.bird.id}">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:10px;color:var(--sb-muted);font-weight:700;">${item.bird.catalogNo}</span>
            <span class="ink-stamp ${item.bird.iucn.toLowerCase()}">${item.bird.iucn}</span>
          </div>
          <div class="bird-art-frame">
            ${renderSpeciesArt(item.bird.artKey, item.unlocked)}
          </div>
          ${item.unlocked ? `<strong>${item.bird.cnName}</strong>` : renderIcon('lock_wax', 16)}
        </button>
      `,
        )
        .join('')}
    </div>
  `;

  container.querySelector('#close-bird-detail')?.addEventListener('click', () => {
    renderAtlasInto(container, view);
    container.querySelector<HTMLElement>(`[data-bird-id="${selectedBirdId}"]`)?.focus();
  });

  container.querySelectorAll<HTMLElement>('[data-bird-id]').forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.dataset.birdId!;
      if (id === selectedBirdId) return;
      renderAtlasInto(container, view, id);
      container.scrollTop = 0;
      container.querySelector<HTMLElement>('#close-bird-detail')?.focus();
    });
  });
}
