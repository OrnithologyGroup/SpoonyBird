/**
 * src/ui/overlays/intro-vignette.ts
 * 到站风物交互短片弹层（一地四镜 / 微场景三镜 + 可点击地理/生态/鸟类热点，零原生 Emoji）。
 */

import type { GameAPI, HomeView, IntroHotspot } from '../../types/index.ts';
import { renderSceneBackdropHTML } from '../../assets/chukotka-scene.ts';
import { renderIcon } from '../../assets/icons.ts';
import { mapPoseToRig, renderSpoonyRigHTML } from '../../assets/spoony-rig.ts';

export function renderIntroVignetteOverlay(
  container: HTMLElement,
  api: GameAPI,
  view: HomeView,
  activeHotspot: IntroHotspot | null,
  onSelectHotspot: (hs: IntroHotspot | null) => void,
): void {
  const intro = view.activeIntro;
  if (!intro) return;

  const { frame, frameIndex, totalFrames, inspectedIds, placeName } = intro;
  const poseCfg = mapPoseToRig(frame.visual.pose);
  const isLast = frameIndex + 1 >= totalFrames;

  container.innerHTML = `
    <div class="overlay-backdrop">
      <div class="paper-sheet intro-sheet">
        <header class="panel-head">
          <strong>${placeName}</strong>
          <button class="panel-action" id="intro-skip">跳过</button>
        </header>

        <div class="vignette-stage">
          ${renderSceneBackdropHTML({
            scene: frame.visual.scene,
            weather: frame.visual.weather,
            tide: frame.visual.tide ?? 'low',
            prop: frame.visual.prop,
          })}
          <div class="vignette-bird">
            ${renderSpoonyRigHTML({
              view: poseCfg.view,
              motion: poseCfg.motion,
              plumage: view.plumage,
              sex: view.identity?.sex ?? 'female',
              flagColor: view.identity?.flagColor ?? null,
              flagCode: view.identity?.flagCode ?? null,
            })}
          </div>
          ${frame.hotspots
            .map((hs) => {
              const done = inspectedIds.includes(hs.id);
              return `
                <button class="hotspot-pin ${done ? 'inspected' : ''}" data-hs="${hs.id}" style="left:${hs.x}%;top:${hs.y}%;">
                  ${done ? renderIcon('check_ink', 12) : renderIcon('curiosity', 12)}
                  <span>${hs.label}</span>
                </button>
              `;
            })
            .join('')}
        </div>

        <h3 class="sheet-title">${frame.title}</h3>
        <p style="margin:0 0 10px;font-size:var(--fs-body);line-height:1.68;color:var(--sb-body);">${frame.text}</p>

        ${activeHotspot ? `
          <div class="grid-notebook-panel" style="padding:10px 12px;margin-bottom:10px;">
            <strong style="display:inline-flex;align-items:center;gap:5px;">
              ${renderIcon('citation', 15)} ${activeHotspot.detailTitle}
            </strong>
            <div style="margin-top:4px;">${activeHotspot.detailBody}</div>
          </div>
        ` : ''}

        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:4px;">
          <span style="font-family:ui-monospace,monospace;font-size:12px;color:var(--sb-muted);font-weight:700;">
            ${frameIndex + 1} / ${totalFrames}
          </span>
          <button class="btn btn-primary" id="intro-next" style="flex:1;">
            ${isLast ? '开始探索' : '继续 →'}
          </button>
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-hs]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const hs = frame.hotspots.find((h) => h.id === btn.dataset.hs) ?? null;
      onSelectHotspot(hs);
      if (hs) {
        await api.dispatch({ type: 'INSPECT_HOTSPOT', hotspotId: hs.id });
      }
    });
  });

  container.querySelector('#intro-next')?.addEventListener('click', async () => {
    onSelectHotspot(null);
    await api.dispatch({ type: 'NEXT_INTRO' });
  });

  container.querySelector('#intro-skip')?.addEventListener('click', async () => {
    onSelectHotspot(null);
    await api.dispatch({ type: 'NEXT_INTRO', skip: true });
  });
}
