/**
 * 05-tools/build-eaaf-map.ts
 * 基于 Natural Earth 50m 公共领域（Public Domain / CC0）纯物理陆地数据（land-50m.json），
 * 严格剔除国界线，采用等积圆锥投影离线预烘焙 4K 无损东亚—澳大利西亚迁飞海图数据至 04-frontend/art/eaaf-map-data.ts。
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { geoConicEqualArea, geoGraticule, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';

import { loadPack } from '../03-backend/core/loader.ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const topoPath = resolve(__dirname, '../node_modules/world-atlas/land-50m.json');
const outPath = resolve(__dirname, '../04-frontend/art/eaaf-map-data.ts');

const rawTopo = JSON.parse(readFileSync(topoPath, 'utf8')) as Topology<{
  land: GeometryCollection;
}>;

const landGeo = feature(rawTopo, rawTopo.objects.land);

// 面向东亚—澳大利西亚迁飞区（EAAF: 90°E–179°E, 8°N–67°N）定制的等积圆锥投影
const WIDTH = 420;
const HEIGHT = 500;

const eaafExtent = {
  type: 'MultiPoint' as const,
  coordinates: [
    [92, 10],
    [179, 65],
    [102, 66],
    [152, 12],
  ],
};

const projection = geoConicEqualArea()
  .rotate([-132, 0])
  .parallels([18, 55])
  .fitExtent([[18, 22], [WIDTH - 18, HEIGHT - 22]], eaafExtent)
  .clipExtent([[-24, -24], [WIDTH + 24, HEIGHT + 24]]);

const pathGen = geoPath(projection).digits(1);
const landPathD = pathGen(landGeo) ?? '';

// 仅保留东亚区域的柔和纬线（20°N / 35°N / 50°N / 62.5°N）
const latLines: { readonly lat: number; readonly label: string; readonly d: string; readonly labelY: number }[] = [
  { lat: 62.5, label: '62.5°N 楚科奇极地' },
  { lat: 50, label: '50°N 鄂霍次克冷海' },
  { lat: 35, label: '35°N 黄渤海滩涂' },
  { lat: 20, label: '20°N 华南—东南亚' },
].map((row) => {
  const lineGeo = {
    type: 'LineString' as const,
    coordinates: Array.from({ length: 30 }, (_, i) => [84 + i * 3.4, row.lat]),
  };
  const d = pathGen(lineGeo) ?? '';
  const leftPt = projection([96, row.lat]) ?? [16, 100];
  return {
    lat: row.lat,
    label: row.label,
    d,
    labelY: Math.round(leftPt[1] - 4),
  };
});

// 轻量经纬暗网
const graticuleD = pathGen(
  geoGraticule().extent([[80, 4], [180, 70]]).step([15, 15])(),
) ?? '';

// 精确投影所有已加载数据包站点 + 迁飞区关键未来参考地标（展示完整南迁通道脉络）
const pack = loadPack('sbs-eaaf');
const placeCoords: Record<string, readonly [number, number]> = {};
for (const place of Object.values(pack.places)) {
  const pt = projection([place.coord[1], place.coord[0]]);
  if (pt) {
    placeCoords[place.id] = [Number(pt[0].toFixed(1)), Number(pt[1].toFixed(1))];
  }
}

const futureWaypoints = [
  { id: 'LOC-04', name: '江苏条子泥', coord: [32.8, 120.9] as const },
  { id: 'LOC-05', name: '广东湛江/雷州', coord: [21.1, 110.4] as const },
  { id: 'LOC-07', name: '泰国湾盐田', coord: [13.5, 100.2] as const },
  { id: 'LOC-08', name: '缅甸莫塔马湾', coord: [16.8, 97.1] as const },
].map((wp) => {
  const pt = projection([wp.coord[1], wp.coord[0]]) ?? [0, 0];
  return {
    id: wp.id,
    name: wp.name,
    pos: [Number(pt[0].toFixed(1)), Number(pt[1].toFixed(1))] as readonly [number, number],
  };
});

const fileContent = `/**
 * 04-frontend/art/eaaf-map-data.ts
 * 【自动生成 · 请勿手工编辑】
 * 由 05-tools/build-eaaf-map.ts 基于 Natural Earth 1:50m Public Domain (CC0) 纯物理陆地矢量生成。
 * 严格不含任何政治国界线，100% 符合无国界自然地理规范。
 */

export const EAAF_MAP_VIEWBOX = { width: ${WIDTH}, height: ${HEIGHT} } as const;

export const EAAF_LAND_PATH = ${JSON.stringify(landPathD)};

export const EAAF_GRATICULE_PATH = ${JSON.stringify(graticuleD)};

export const EAAF_LAT_LINES: readonly {
  readonly lat: number;
  readonly label: string;
  readonly d: string;
  readonly labelY: number;
}[] = ${JSON.stringify(latLines, null, 2)};

export const EAAF_PLACE_POS: Readonly<Record<string, readonly [number, number]>> = ${JSON.stringify(placeCoords, null, 2)};

export const EAAF_FUTURE_WAYPOINTS: readonly {
  readonly id: string;
  readonly name: string;
  readonly pos: readonly [number, number];
}[] = ${JSON.stringify(futureWaypoints, null, 2)};
`;

writeFileSync(outPath, fileContent, 'utf8');
console.log(
  `✅ build-eaaf-map 完成：已生成无国界无损矢量海图 (${(fileContent.length / 1024).toFixed(1)} KB) -> ${outPath}`,
);
