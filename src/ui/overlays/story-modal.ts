/**
 * src/ui/overlays/story-modal.ts
 * 纸艺手账风故事决策弹层：顶贴和纸胶带 + 翻面野外科研方格纸学术脚注 + 定制手绘图标（零 Emoji）。
 */

import type { GameAPI, HomeView } from '../../types/index.ts';
import { coastalArt } from '../../assets/coast.ts';
import { renderIcon } from '../../assets/icons.ts';
import { renderSceneBackdropHTML } from '../../assets/chukotka-scene.ts';
import { mapPoseToRig, renderSpoonyRigHTML } from '../../assets/spoony-rig.ts';

export function renderStoryModalOverlay(
  container: HTMLElement,
  api: GameAPI,
  view: HomeView,
): void {
  const story = view.activeStory;
  if (!story) return;

  const art = coastalArt(story.visual.prop);
  const poseCfg = mapPoseToRig(story.visual.pose);

  container.innerHTML = `
    <div class="overlay-backdrop">
      <div class="paper-sheet story-sheet">
        <header class="panel-head">
          <h3 class="sheet-title">${story.title}</h3>
          <button class="panel-action" id="story-close" aria-label="暂退">${renderIcon('close_ink', 19)}</button>
        </header>
        <div id="story-notes" hidden>
          <div class="grid-notebook-panel">
            ${story.footnote ? `<p style="margin:0 0 10px;">${story.footnote}</p>` : ''}
            ${story.card ? `
              <div style="background:rgba(255,253,246,0.92);border-radius:10px;padding:10px;margin-bottom:10px;border:1px solid rgba(59,50,42,0.16);">
                <div><strong>科学结论：</strong>${story.card.conclusion}</div>
                <div style="margin-top:5px;"><strong>保护行动：</strong>${story.card.action}</div>
                ${story.card.hope ? `<div style="margin-top:5px;"><strong>保育微光：</strong>${story.card.hope}</div>` : ''}
              </div>
            ` : ''}
            <div style="font-size:11.5px;color:var(--sb-muted);">
              <strong>参考资料</strong>
              <ul style="margin:5px 0 0;padding-left:16px;">
                ${story.citations
                  .map((c) => `<li style="margin-bottom:4px;">[${c.tier}] ${c.authors} (${c.year}). <i>${c.title}</i>. ${c.publisher}.</li>`)
                  .join('')}
              </ul>
            </div>
          </div>
        </div>
        <div id="story-front">
          <div class="story-scene">
            ${renderSceneBackdropHTML({
              scene: story.visual.scene, weather: story.visual.weather, tide: story.visual.tide,
              prop: story.visual.prop,
            })}
            ${art ? `<div class="story-find">${art}</div>` : ''}
            <div class="story-bird">
              ${renderSpoonyRigHTML({
                view: story.visual.prop === 'banding_tent' ? 'portrait_front' : poseCfg.view,
                motion: poseCfg.motion,
                plumage: view.plumage,
                sex: view.identity?.sex ?? 'female',
                flagColor: view.identity?.flagColor ?? null,
                flagCode: view.identity?.flagCode ?? null,
              })}
            </div>
          </div>
          <p class="story-text">${story.body}</p>

          <div class="story-choices">
            ${story.choices
              .map((c) => {
                const primary = c.launchesMiniGame || story.choices.length === 1;
                return `
                  <button class="${primary ? 'btn btn-primary' : 'choice-btn'} style-${c.style}"
                          data-choice="${c.id}" ${c.enabled ? '' : 'disabled'}>
                    ${c.style === 'insight' ? renderIcon('insight', 18) : ''}
                    ${c.label}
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
        </div>
        ${story.footnote || story.card || story.citations.length ? `
          <button class="panel-action" id="story-flip" aria-expanded="false" aria-controls="story-notes">
            ${renderIcon('citation', 17)} <span>野外笔记</span>
          </button>
        ` : ''}
      </div>
    </div>
  `;

  container.querySelector('#story-flip')?.addEventListener('click', () => {
    const notes = container.querySelector<HTMLElement>('#story-notes')!;
    notes.hidden = !notes.hidden;
    container.querySelector<HTMLElement>('#story-front')!.hidden = !notes.hidden;
    container.querySelector('#story-flip span')!.textContent = notes.hidden ? '野外笔记' : '回到故事';
    container.querySelector('#story-flip')!.setAttribute('aria-expanded', String(!notes.hidden));
    container.querySelector('.story-sheet')!.scrollTop = 0;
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
}
