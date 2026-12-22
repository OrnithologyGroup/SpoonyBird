/** 旁白和野外笔记共用一块纸面，翻看时保留镜头和焦点。 */
import type { GameAPI, HomeView } from '../../types/index.ts';
import { renderSceneBackdropHTML } from '../../assets/chukotka-scene.ts';
import { renderIcon } from '../../assets/icons.ts';
import { mapPoseToRig, renderSpoonyRigHTML } from '../../assets/spoony-rig.ts';

export function renderIntroVignetteOverlay(container: HTMLElement, api: GameAPI, view: HomeView): void {
  const intro = view.activeIntro;
  if (!intro) return;
  const { frame, frameIndex, totalFrames, inspectedIds, placeName } = intro;
  const frameKey = `${view.place?.id}:${frameIndex}`;
  // 探索会触发 UPDATED，但只有换镜头时才需要换画面。
  if (container.querySelector<HTMLElement>('.intro-sheet')?.dataset.frame === frameKey) return;
  container.innerHTML = `
    <div class="overlay-backdrop">
      <section class="paper-sheet intro-sheet" data-frame="${frameKey}">
        <header class="panel-head">
          <strong>${placeName}</strong>
          <span>${frameIndex + 1} / ${totalFrames}</span>
          <button class="panel-action" id="intro-skip">跳过</button>
        </header>
        <div class="vignette-stage">
          ${renderSceneBackdropHTML(frame.visual)}
          <div class="vignette-bird" style="left:${frame.hotspots.length ? 100 - frame.hotspots[0].x : 50}%">
            ${renderSpoonyRigHTML({
              ...mapPoseToRig(frame.visual.pose), plumage: view.plumage, sex: view.identity?.sex ?? 'female',
              flagColor: view.identity?.flagColor ?? null, flagCode: view.identity?.flagCode ?? null,
            })}
          </div>
          ${frame.hotspots.map(hs => `
            <button class="hotspot-pin" data-hs="${hs.id}" aria-label="调查${hs.label}"
                    aria-expanded="false" aria-controls="intro-copy"
                    style="--pin-x:${hs.x}%;--pin-y:${hs.y}%">
              ${renderIcon(inspectedIds.includes(hs.id) ? 'check_ink' : 'curiosity', 18)}
              <span>${hs.label}</span>
              ${inspectedIds.includes(hs.id) ? '' : `
                <span class="investigate" aria-hidden="true">
                  <svg viewBox="0 0 76 60" width="76" height="60">
                    <path d="M12 4 Q38 1 64 4 L62 30 73 28 38 57 3 28 14 30Z"
                          fill="var(--sb-gold)" stroke="var(--leather-edge)" stroke-width="3" stroke-linejoin="round"/>
                    <path d="M16 8 Q38 5 60 8 M16 34 L38 52 60 34" fill="none" stroke="var(--surface-hi)" stroke-width="2"/>
                  </svg>
                  <b>调查</b>
                </span>`}
            </button>`).join('')}
          <div id="intro-feedback" role="status"></div>
        </div>
        <div class="intro-pages" id="intro-copy" aria-live="polite">
          <div><h3 class="sheet-title">${frame.title}</h3>${frame.text}</div>
          ${frame.hotspots.map(hs => `
            <div class="intro-note" aria-hidden="true">
              <h3 class="sheet-title">${renderIcon('citation', 18)} ${hs.detailTitle}</h3>${hs.detailBody}
            </div>`).join('')}
        </div>
        <div class="intro-actions">
          <button class="btn btn-soft" id="intro-back">回看旁白</button>
          <button class="btn btn-primary" id="intro-next">${frameIndex + 1 === totalFrames ? '进入场景' : '继续'}</button>
        </div>
      </section>
    </div>`;

  const pins = container.querySelectorAll<HTMLButtonElement>('[data-hs]');
  const pages = container.querySelectorAll<HTMLElement>('.intro-pages > div');
  const feedback = container.querySelector('#intro-feedback')!;
  const explored = new Set(inspectedIds);
  function showPage(page: number): void {
    feedback.replaceChildren();
    pages.forEach((p, i) => p.setAttribute('aria-hidden', String(i !== page)));
    pins.forEach((pin, i) => pin.setAttribute('aria-expanded', String(i + 1 === page)));
  }
  pins.forEach((pin, i) => {
    pin.addEventListener('click', async () => {
      if (pin.getAttribute('aria-expanded') === 'true') return;
      const id = frame.hotspots[i].id;
      showPage(i + 1);
      if (explored.has(id)) return;
      const result = await api.dispatch({ type: 'INSPECT_HOTSPOT', hotspotId: id });
      if (result.ok) {
        explored.add(id);
        pin.querySelector('.investigate')?.remove();
        pin.querySelector('svg')!.outerHTML = renderIcon('check_ink', 18);
      } else {
        showPage(0);
      }
    });
  });
  container.querySelector('#intro-back')?.addEventListener('click', () => {
    container.querySelector<HTMLElement>('[data-hs][aria-expanded=true]')?.focus({ preventScroll: true });
    showPage(0);
  });
  container.querySelector('#intro-next')!.addEventListener('click', () => api.dispatch({ type: 'NEXT_INTRO' }));
  container.querySelector('#intro-skip')!.addEventListener('click', () => api.dispatch({ type: 'NEXT_INTRO', skip: true }));
}
