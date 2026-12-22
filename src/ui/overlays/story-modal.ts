/**
 * src/ui/overlays/story-modal.ts
 * 纸艺手账风故事决策弹层：顶贴和纸胶带 + 翻面野外科研方格纸学术脚注 + 定制手绘图标（零 Emoji）。
 */

import type { GameAPI, HomeView } from '../../types/index.ts';
import { renderIcon, type GameIconName } from '../../assets/icons.ts';
import { mapPoseToRig, renderSpoonyRigHTML } from '../../assets/spoony-rig.ts';

const TONE_META: Readonly<Record<string, { readonly ico: GameIconName; readonly label: string }>> = {
  nature: { ico: 'storybook_mode', label: '自然观察' },
  warm: { ico: 'trust', label: '保育温情' },
  mystery: { ico: 'curiosity', label: '隐藏线索' },
  crisis: { ico: 'threat_fog', label: '迁徙危机' },
};

export function renderStoryModalOverlay(
  container: HTMLElement,
  api: GameAPI,
  view: HomeView,
): void {
  const story = view.activeStory;
  if (!story) return;

  let showFootnote = false;

  const draw = () => {
    const poseCfg = mapPoseToRig(story.visual.pose);
    const meta = TONE_META[story.tone] ?? TONE_META.nature;

    container.innerHTML = `
      <div class="overlay-backdrop">
        <div class="paper-sheet has-tape">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:9px;">
            <span class="tag-pill">${renderIcon(meta.ico, 14)} ${meta.label}</span>
            <div style="display:flex;gap:6px;">
              ${story.footnote || story.citations.length > 0 ? `
                <button class="btn btn-soft" id="story-flip" style="min-height:34px;padding:4px 10px;font-size:11.5px;">
                  ${renderIcon('citation', 14)}
                  <span>${showFootnote ? '返回剧情' : '翻面学术脚注'}</span>
                </button>
              ` : ''}
              <button class="btn btn-soft" id="story-close" style="min-width:34px;min-height:34px;padding:5px;" aria-label="暂退">
                ${renderIcon('close_ink', 15)}
              </button>
            </div>
          </div>

          <h3 class="sheet-title">${story.title}</h3>

          ${showFootnote ? `
            <div class="grid-notebook-panel">
              ${story.footnote ? `<p style="margin:0 0 10px;"><strong>鸟类学依据：</strong>${story.footnote}</p>` : ''}
              ${story.card ? `
                <div style="background:rgba(255,253,246,0.92);border-radius:10px;padding:10px;margin-bottom:10px;border:1px solid rgba(59,50,42,0.16);">
                  <div><strong>科学结论：</strong>${story.card.conclusion}</div>
                  <div style="margin-top:5px;"><strong>保护行动：</strong>${story.card.action}</div>
                  ${story.card.hope ? `<div style="margin-top:5px;"><strong>保育微光：</strong>${story.card.hope}</div>` : ''}
                </div>
              ` : ''}
              <div style="font-size:11.5px;color:var(--sb-muted);">
                <strong>权威参考文献：</strong>
                <ul style="margin:5px 0 0;padding-left:16px;">
                  ${story.citations
                    .map((c) => `<li style="margin-bottom:4px;">[${c.tier}] ${c.authors} (${c.year}). <i>${c.title}</i>. ${c.publisher}.</li>`)
                    .join('')}
                </ul>
              </div>
            </div>
          ` : `
            <div style="display:flex;gap:11px;align-items:center;background:var(--sb-paper-mid);border:1.2px solid rgba(59,50,42,0.16);border-radius:14px;padding:10px;margin-bottom:10px;">
              <div style="width:92px;height:88px;flex-shrink:0;">
                ${renderSpoonyRigHTML({
                  view: story.visual.prop === 'banding_tent' ? 'portrait_front' : poseCfg.view,
                  motion: poseCfg.motion,
                  plumage: view.plumage,
                  sex: view.identity?.sex ?? 'female',
                  flagColor: view.identity?.flagColor ?? null,
                  flagCode: view.identity?.flagCode ?? null,
                })}
              </div>
              <p style="margin:0;font-size:13px;line-height:1.65;color:var(--sb-body);">${story.body}</p>
            </div>

            <div class="story-choices">
              ${story.choices
                .map((c) => {
                  const prefixIcon =
                    c.style === 'insight'
                      ? renderIcon('insight', 15)
                      : c.launchesMiniGame?.mode === 'pixel'
                        ? renderIcon('pixel_mode', 15)
                        : c.launchesMiniGame
                          ? renderIcon('storybook_mode', 15)
                          : '';
                  const mgBadge = c.launchesMiniGame
                    ? `<span class="tag-pill ${c.launchesMiniGame.mode === 'pixel' ? 'pixel' : ''}" style="margin-left:6px;">${c.launchesMiniGame.mode === 'pixel' ? '像素挑战' : '绘本挑战'}</span>`
                    : '';
                  return `
                    <button class="choice-btn style-${c.style}" data-choice="${c.id}" ${c.enabled ? '' : 'disabled'}>
                      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                        ${prefixIcon}
                        <span>${c.label}</span>
                        ${mgBadge}
                      </div>
                      ${!c.enabled && c.lockHint ? `
                        <div style="font-size:11px;color:#8B3124;margin-top:4px;display:flex;align-items:center;gap:4px;">
                          ${renderIcon('lock_wax', 13)} ${c.lockHint}
                        </div>
                      ` : ''}
                    </button>
                  `;
                })
                .join('')}
            </div>
          `}
        </div>
      </div>
    `;

    container.querySelector('#story-flip')?.addEventListener('click', () => {
      showFootnote = !showFootnote;
      draw();
    });

    container.querySelector('#story-close')?.addEventListener('click', async () => {
      await api.dispatch({ type: 'CLOSE_STORY' });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const choiceId = btn.dataset.choice!;
        await api.dispatch({ type: 'PICK_CHOICE', storyId: story.id, choiceId });
      });
    });
  };

  draw();
}
