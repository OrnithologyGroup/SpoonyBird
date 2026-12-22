/**
 * src/ui/screens/map.ts
 * 无国界、4K 无损 Natural Earth 1:50m 东亚—澳大利西亚迁飞海图弹层：
 * 严格使用预烘焙物理海岸线矢量 + 真实经纬度投影落点，零政治边界线、零有损 JPG、零原生 Emoji。
 */

import type { GameAPI, MapView } from '../../types/index.ts';
import {
  EAAF_FUTURE_WAYPOINTS,
  EAAF_GRATICULE_PATH,
  EAAF_LAND_PATH,
  EAAF_LAT_LINES,
  EAAF_MAP_VIEWBOX,
  EAAF_PLACE_POS,
} from '../../assets/eaaf-map-data.ts';
import { renderIcon } from '../../assets/icons.ts';

export function renderMapOverlay(
  container: HTMLElement,
  api: GameAPI,
  view: MapView,
  onClose: () => void,
): void {
  const { width, height } = EAAF_MAP_VIEWBOX;

  const getPos = (placeId: string, fallbackPct: readonly [number, number]): readonly [number, number] => {
    const exact = EAAF_PLACE_POS[placeId];
    if (exact) return exact;
    return [fallbackPct[0] * (width / 100), fallbackPct[1] * (height / 100)];
  };

  const posMap = new Map(view.nodes.map((n) => [n.id, getPos(n.id, n.mapPos)]));

  // 绘制未来完整迁飞区主干走廊暗线（鸭绿江口 → 条子泥 → 华南 → 泰国湾 → 莫塔马湾）
  const yaluPos = posMap.get('LOC-03');
  const futureChain = [
    ...(yaluPos ? [yaluPos] : []),
    ...EAAF_FUTURE_WAYPOINTS.map((w) => w.pos),
  ];
  const futureCorridorSvg =
    futureChain.length >= 2
      ? `<path d="${futureChain.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ')}"
              fill="none" stroke="rgba(44, 92, 104, 0.28)" stroke-width="1.8" stroke-dasharray="3 5" stroke-linecap="round"/>`
      : '';

  // 当前可交互航线弧线
  const edgesSvg = view.edges
    .map((e) => {
      const a = posMap.get(e.from);
      const b = posMap.get(e.to);
      if (!a || !b) return '';
      const mx = (a[0] + b[0]) / 2 + (e.style === 'drift' ? 28 : -18);
      const my = (a[1] + b[1]) / 2 - 8;
      const stroke = e.style === 'main' ? '#2C5C68' : e.style === 'branch' ? '#C4553B' : '#6A7E8B';
      const dash = e.style === 'main' ? '' : e.style === 'branch' ? '6 4' : '3 4';
      return `
        <path d="M ${a[0]} ${a[1]} Q ${mx} ${my} ${b[0]} ${b[1]}"
              fill="none" stroke="${stroke}" stroke-width="${e.traversed ? 3.2 : 2.3}"
              stroke-dasharray="${dash}" stroke-linecap="round" opacity="${e.traversed ? 1 : 0.85}"/>
      `;
    })
    .join('');

  // 未来参考航点（淡灰印记，展现迁飞路线全貌）
  const futureNodesSvg = EAAF_FUTURE_WAYPOINTS.map(
    (wp) => `
      <g transform="translate(${wp.pos[0]}, ${wp.pos[1]})" opacity="0.62">
        <circle r="3.6" fill="#FBF5E6" stroke="#6F5F4B" stroke-width="1.2"/>
        <text x="7" y="3.5" font-size="9.5" fill="#5A4C3C" font-weight="600">${wp.name}</text>
      </g>
    `,
  ).join('');

  // 当前已开放/已落脚站点节点
  const nodesSvg = view.nodes
    .filter((n) => n.kind !== 'micro')
    .map((n) => {
      const [x, y] = posMap.get(n.id) ?? [0, 0];
      const r = n.kind === 'main' ? 7.5 : 6.2;
      const fill =
        n.state === 'current'
          ? '#C4553B'
          : n.state === 'done'
            ? '#6E8354'
            : n.state === 'available'
              ? '#D9A94E'
              : '#9AA8B0';
      const labelLeft = x > width * 0.62;
      return `
        <g transform="translate(${x}, ${y})">
          ${n.state === 'current' ? `<circle r="14" fill="rgba(196, 85, 59, 0.26)"/>` : ''}
          <circle r="${r}" fill="${fill}" stroke="#FFFDF6" stroke-width="2"/>
          <text x="${labelLeft ? -11 : 11}" y="4"
                text-anchor="${labelLeft ? 'end' : 'start'}"
                font-size="11" font-weight="800" fill="#2A2018"
                stroke="#FFFDF6" stroke-width="2.6" paint-order="stroke">${n.name}</text>
          ${n.hasSilverFeather ? `
            <path d="M 8 -13 C 4 -11 2 -6 2 -2 C 6 -2 9 -5 8 -13 Z" fill="#DCE5EC" stroke="#4D6270" stroke-width="1"/>
          ` : ''}
        </g>
      `;
    })
    .join('');

  container.innerHTML = `
    <div class="overlay-backdrop" id="map-backdrop">
      <div class="paper-sheet" style="padding:16px;">
        <header class="panel-head">
          ${renderIcon('map_seal', 24)}
          <h3 class="sheet-title">迁飞地图</h3>
          <span>${view.distanceKm.toLocaleString()} km</span>
          <button class="panel-action" id="map-close" aria-label="关闭地图">${renderIcon('close_ink', 18)}</button>
        </header>

        <div class="eaaf-map-frame">
          <svg class="eaaf-map-svg" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <filter id="map-coast-glow" x="-4%" y="-4%" width="108%" height="108%">
                <feDropShadow dx="0" dy="0" stdDeviation="4.5" flood-color="#E7F3F4" flood-opacity="0.72"/>
              </filter>
            </defs>

            <!-- 经纬暗网 -->
            <path d="${EAAF_GRATICULE_PATH}" fill="none" stroke="rgba(44, 92, 104, 0.12)" stroke-width="0.7"/>

            <!-- 关键纬线与生态带注记 -->
            ${EAAF_LAT_LINES.map(
              (lat) => `
              <path d="${lat.d}" fill="none" stroke="rgba(44, 92, 104, 0.22)" stroke-width="0.9" stroke-dasharray="4 4"/>
              <text x="10" y="${lat.labelY}" font-size="8.8" fill="#3E6170" font-family="ui-monospace, monospace" font-weight="600">${lat.label}</text>
            `,
            ).join('')}

            <!-- Natural Earth 50m 纯物理陆地（无任何国界线，带柔和浅海大陆架光晕） -->
            <path d="${EAAF_LAND_PATH}" fill="#EFE8D6" stroke="#8C7B63" stroke-width="0.9" filter="url(#map-coast-glow)"/>

            <!-- 完整迁飞区参考路径 + 当前站出站航线 -->
            ${futureCorridorSvg}
            ${edgesSvg}
            ${futureNodesSvg}
            ${nodesSvg}

            <!-- 复古航海风玫瑰罗盘角标 -->
            <g transform="translate(362, 444)" opacity="0.78">
              <circle r="24" fill="rgba(251,245,230,0.68)" stroke="#6F5F4B" stroke-width="1"/>
              <polygon points="0,-19 4,0 0,-3 -4,0" fill="#C4553B"/>
              <polygon points="0,19 4,0 0,3 -4,0" fill="#3B322A"/>
              <polygon points="19,0 0,4 3,0 0,-4" fill="#6F5F4B"/>
              <polygon points="-19,0 0,4 -3,0 0,-4" fill="#6F5F4B"/>
              <text x="0" y="-27" text-anchor="middle" font-size="8.5" font-weight="700" fill="#3B322A">N</text>
            </g>

            <desc>Natural Earth 50m Physical (CC0)</desc>
          </svg>
        </div>

        <section class="map-routes" aria-label="可选航线">
          <h4>${view.outboundOptions.some(opt => opt.enabled) ? '选一条航线出发' : `从${view.currentPlaceName}出发`}</h4>
          ${view.outboundOptions.length === 0 ? '<p>这里没有出发航线。</p>' :
          view.outboundOptions.map((opt) => `
            <div class="route-option">
              <button class="btn ${!opt.enabled ? 'btn-soft' : opt.driftWarning || opt.style === 'branch' ? 'btn-warm' : 'btn-primary'}"
                      data-travel="${opt.routeId}" ${opt.enabled ? '' : 'disabled'}>
                ${renderIcon(opt.enabled ? 'wind_depart' : 'lock_wax', 19)}
                <span>${opt.enabled ? '飞往' : ''}${opt.toName}</span>
                <span>${opt.km.toLocaleString()} km</span>
              </button>
              ${opt.enabled && opt.driftWarning ? `<div class="drift-alert">${renderIcon('threat_fog', 18)} ${opt.driftWarning}</div>` : ''}
              ${opt.enabled && opt.style === 'branch' ? '<p>独自穿雾，风险较高</p>' : ''}
              ${!opt.enabled && opt.disabledReason ? `<p>${opt.disabledReason}</p>` : ''}
            </div>`).join('')}
        </section>
      </div>
    </div>
  `;

  container.querySelector('#map-close')?.addEventListener('click', onClose);
  container.querySelector('#map-backdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) onClose();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-travel]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await api.dispatch({ type: 'TRAVEL', routeId: btn.dataset.travel! });
    });
  });
}
