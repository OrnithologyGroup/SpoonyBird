/**
 * src/assets/chukotka-scene.ts
 * 【独立全屏自然舞台底图组件】零后端依赖，只读视觉语义参数，
 * 将手绘水彩底图、飘浮极地晨雾、气候色温柔光、潮汐水面与前景摇曳苔草自然合成 9:16 沉浸世界。
 */

import chukotkaImg from '../../ui-kit/scenes/01-chukotka.jpg';
import thaiImg from '../../ui-kit/scenes/05-thaigulf.jpg';
import mottamaImg from '../../ui-kit/scenes/06-mottama.jpg';
import huananImg from '../../ui-kit/scenes/04-huanan.jpg';
import yaluImg from '../../ui-kit/scenes/03-yalu.jpg';
import tiaoziniImg from '../../ui-kit/scenes/02-tiaozini.jpg';

export interface SceneBackdropProps {
  readonly scene?: string;
  readonly weather?: 'clear' | 'mist' | 'storm' | 'blizzard' | 'neon_rain' | 'oil_haze';
  readonly tide?: 'low' | 'high';
  readonly prop?: string;
  readonly showForegroundGrass?: boolean;
}

const SCENE_IMAGE_MAP: Readonly<Record<string, string>> = {
  loc_chukotka: chukotkaImg,
  loc_huanan: huananImg,
  loc_thai: thaiImg,
  loc_mottama: mottamaImg,
  loc_rescue: huananImg,
  loc_roost: tiaoziniImg,
  loc_yalu: yaluImg,
  loc_tiaozini: tiaoziniImg,
};

export function renderSceneBackdropHTML(props: SceneBackdropProps): string {
  const imgSrc = SCENE_IMAGE_MAP[props.scene ?? 'loc_chukotka'] ?? chukotkaImg;
  const weather = props.weather ?? 'clear';
  const roost = props.scene === 'loc_roost';
  const rescue = props.scene === 'loc_rescue';
  const tide = props.tide ?? (roost ? 'high' : 'low');

  return `
    <div class="scene-backdrop weather-${weather} tide-${tide}">
      <img class="scene-bg-img" src="${imgSrc}" alt="" draggable="false" />
      <div class="scene-climate-veil"></div>
      <div class="scene-mist-band"></div>
      <div class="scene-scrim-top"></div>
      ${weather === 'oil_haze' ? '<div class="scene-oil-sheen"></div>' : ''}
      ${weather === 'blizzard' ? '<div class="scene-snow-veil"></div>' : ''}
      <div class="scene-tide-water">
        <div class="tide-foam"></div>
      </div>
      ${rescue ? '<div class="rescue-window"><div></div></div>' : ''}
      ${roost ? `<svg viewBox="0 0 360 140" class="roost-islet" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-8 87Q98 16 216 33T372 85Q187 145 -8 87" fill="var(--mud-light)" stroke="var(--p-paper-hi)" stroke-width="3"/>
        <path d="M-2 80Q97 17 192 33T365 76Q183 112 -2 80" fill="var(--mud)"/>
        <path d="M0 78Q26 52 35 64T94 48Q117 46 136 70T185 46Q257 16 360 63L360 54Q255 16 192 29T0 54" fill="var(--grass-fore-lit)"/>
        <path d="M40 98h77m-27 9h70m57 -5h46m-9 8h34" fill="none" stroke="var(--p-paper)" stroke-width="2"/>
      </svg>` : ''}
      ${props.showForegroundGrass && !rescue ? `
        <svg class="scene-foreground-grass" viewBox="0 0 420 90" preserveAspectRatio="none" aria-hidden="true">
          <g class="grass-sway" opacity="0.82">
            <path d="M-4 92 C6 58 14 42 22 24 C18 48 16 68 18 92 Z" fill="#4E6644"/>
            <path d="M12 92 C24 64 34 52 46 38 C34 58 28 74 28 92 Z" fill="#637D54"/>
            <path d="M32 92 C40 72 48 64 58 54 C49 70 46 80 46 92 Z" fill="#7D9668"/>
          </g>
          <g class="grass-sway" style="animation-delay: -1.6s" opacity="0.82">
            <path d="M424 92 C412 58 402 42 394 26 C399 49 402 68 400 92 Z" fill="#4E6644"/>
            <path d="M406 92 C394 65 382 52 370 40 C382 59 388 75 388 92 Z" fill="#637D54"/>
            <path d="M382 92 C374 74 366 64 356 56 C366 71 369 81 369 92 Z" fill="#7D9668"/>
          </g>
        </svg>
      ` : ''}
    </div>
  `;
}
