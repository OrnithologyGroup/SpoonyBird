import type { ChallengeGrade, MiniGame, MiniGameResult } from '../types/index.ts';

// 统一使用 300 × 400 的局部坐标。局内积分不会直接修改旅程数据。
export interface Point { x: number; y: number }
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const cell = (i: number, cols: number, rows: number): Point => ({
  x: (i % cols + .5) * 300 / cols, y: (Math.floor(i / cols) + .5) * 400 / rows,
});
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

export function createRound(game: MiniGame, mods: Readonly<Record<string, number | boolean>>, insight: boolean) {
  const c = game.config;
  const [s, a, b] = c.targetScore;
  const mod = (key: string, fallback = 1) => Number(mods[key] ?? fallback);
  if (c.engine === 'CompassPuzzle' || c.engine === 'DualMeter') throw new Error('未配置海岸挑战');
  const duration = c.sec;
  const cols = c.engine === 'ForageGrid' ? c.cols : 1;
  const rows = c.engine === 'ForageGrid' ? c.rows : 1;
  const steps = c.engine === 'ForageGrid' && c.steps ? c.steps + mod('extraSteps', 0) : 0;
  const calls = c.engine === 'RhythmBalance' ? c.targets : 0;
  const night = c.engine === 'FlightLane' && c.hazards.includes('glass');
  const flock = c.engine === 'FlightLane' && c.hazards.includes('falcon');
  const lane = c.engine === 'FlightLane' && !flock;
  const shells = c.engine === 'ForageGrid' && !steps;
  const player = { x: 150, y: shells ? 365 : 280 };
  let target = 150;
  let elapsed = 0;
  let hits = 0;
  let points = 0;
  let flashUntil = 0;
  let result: MiniGameResult | undefined;
  const finish = (grade: ChallengeGrade, score = points) => {
    result = { miniGameId: game.id, grade, score: Math.round(score) };
  };

  // 鸟浪的前沿先转向，给跟在后面的小勺留出反应时间。
  const wave = (t: number) => 150 + 84 * Math.sin(t * 1.1) + 22 * Math.sin(t * 2.1);
  const radius = 50 * (insight ? 1.2 : 1);
  let cohesion = 60;
  let falconDist = 55;
  let detached = 0;
  const hitLimit = night ? b : b + 1;
  let gate = 0;
  const gates = [0, 2, 1, 2, 0, 1, 0, 2, 1, 0];
  const gateInfo = () => {
    const time = (gate + 1) * duration / (night ? 10 : 8);
    const gap = gates[gate % gates.length] * 95 + 55;
    return { gap, y: player.y - (time - elapsed) * 105, time,
      glass: night && time > 12, island: !night && time === duration };
  };
  function fly(dt: number) {
    const before = gateInfo();
    const drift = c.engine === 'FlightLane' ? c.drift : 0;
    const gust = night ? (before.glass ? Math.sign(150 - before.gap || 1) * mod('glareScale') : 0)
      : Math.sin(elapsed * 1.7) * mod('windScale');
    target = clamp(target + dt * drift * gust, 16, 284);
    const speed = 300 * mod('agilityMod') * dt;
    player.x += clamp(target - player.x, -speed, speed);
    if (flock) {
      const near = Math.abs(player.x - wave(elapsed)) <= radius;
      cohesion = clamp(cohesion + (near ? 3 : -9) * dt, 0, 100);
      falconDist = clamp(falconDist + (near ? 4 : -13) * dt, 0, 100);
      detached = near ? 0 : detached + dt;
      if (detached >= 1) { hits++; detached -= 1; }
      if (falconDist <= 0) finish('F', 0);
      else if (elapsed >= duration) finish(!hits && cohesion >= s ? 'S' : falconDist > a ? 'A' : 'B', cohesion);
    } else if (elapsed >= before.time) {
      if (Math.abs(player.x - before.gap) > 46) { hits++; flashUntil = elapsed + .45; }
      if (hits >= hitLimit) finish('F', gate);
      else if (elapsed >= duration) finish(hits <= s ? 'S' : hits <= a ? 'A' : 'B', gate + 1);
      else gate++;
    }
  }

  // 退潮泥面。食物从已空的格子里重新出现，不能在原地连点刷分。
  const food = new Set([1, 8, 10, 14, 22, 26]);
  const alert = 46 * mod('alertScale');
  let shield = insight;
  let nextShell = 0;
  let seed = 0;
  function walkers() {
    const t = elapsed * mod('walkerSpeed');
    return [{ x: 150 + 110 * Math.sin(t * .83), y: 105 + 64 * Math.cos(t) },
      { x: 150 + 112 * Math.cos(t * .72), y: 265 + 54 * Math.sin(t) }];
  }
  function flushed() {
    if (flashUntil > elapsed) return true;
    if (!walkers().some(w => distance(w, player) < alert)) return false;
    if (shield) shield = false;
    else { hits++; flashUntil = elapsed + 2; }
    player.x = 150; player.y = 383;
    return true;
  }
  function forage() {
    flushed();
    if (elapsed >= nextShell && food.size < 7) {
      seed = (seed + 13) % (cols * rows);
      if (distance(cell(seed, cols, rows), player) > 35) food.add(seed);
      nextShell = elapsed + .72 * mod('shellInterval');
    }
    if (elapsed >= duration) finish(points >= s && !hits ? 'S' : points >= a ? 'A' : points >= b ? 'B' : 'F');
  }

  // 每走三步清出一条路。起点在左下，终点在右上。
  const grass = new Set([0, 1, 3, 6, 9, 11, 13, 15, 16, 19, 21, 25, 28, 31, 32, 34, 35, 37, 40, 43, 44, 46]);
  const worms = new Set([36, 30, 25, 26, 20, 14, 8, 9, 10, 4, 18, 38, 33, 27, 22, 17]);
  const cuts = [[25, 31], [9, 15], [16, 21], [34, 40]];
  let pos = (rows - 1) * cols;
  let moves = 0;
  if (steps) Object.assign(player, cell(pos, cols, rows));
  const adjacent = (i: number) => Math.abs(pos % cols - i % cols) +
    Math.abs(Math.floor(pos / cols) - Math.floor(i / cols)) === 1;
  function step(i: number) {
    if (!adjacent(i)) return;
    if (grass.has(i)) { hits++; flashUntil = elapsed + .45; }
    else {
      pos = i;
      Object.assign(player, cell(i, cols, rows));
      if (worms.delete(i)) points += 2;
    }
    moves++;
    if (moves % 3 === 0) cuts[moves / 3 - 1]?.forEach(k => grass.delete(k));
    if (pos === cols - 1) finish(points >= s && !hits ? 'S' : points >= a && hits < 2 ? 'A' : 'B');
    else if (moves >= steps) finish('F');
  }

  // 同一次光束只接受一声。上一声命中后忽略同一窗口内的连点。
  let lastCall = -1;
  function beam() {
    const cycle = 4.5 / mod('rangerSpeed');
    const index = Math.floor(elapsed / cycle);
    const offset = elapsed % cycle - cycle * .62;
    return { index, offset, lit: Math.abs(offset) <= .5, called: lastCall === index };
  }
  function call() {
    const light = beam();
    if (light.lit && light.called) return;
    if (light.lit) { lastCall = light.index; points++; }
    else { hits += 20; flashUntil = elapsed + .35; }
    if (hits >= b) finish('F');
    else if (points === calls) finish(hits <= s ? 'S' : hits < a ? 'A' : 'B');
  }

  function tap(x: number, y: number) {
    if (result) return;
    if (lane || flock) target = clamp(x, 16, 284);
    else if (calls) call();
    else if (steps) step(clamp(Math.floor(x * cols / 300), 0, cols - 1) + clamp(Math.floor(y * rows / 400), 0, rows - 1) * cols);
    else if (shells && elapsed >= flashUntil) {
      const i = [...food].find(k => distance(cell(k, cols, rows), { x, y }) < 30);
      Object.assign(player, i === undefined ? { x, y } : cell(i, cols, rows));
      if (!flushed() && i !== undefined) { points++; food.delete(i); }
    }
  }
  function tick(dt: number) {
    if (result) return;
    elapsed = Math.min(duration || Infinity, elapsed + dt);
    if (lane || flock) fly(dt);
    if (shells) forage();
    if (calls && elapsed >= duration) finish(points ? 'B' : 'F');
  }
  function snapshot() {
    return { elapsed, player, points, hits, result, duration, cols, rows, flash: elapsed < flashUntil,
      flock, radius, cohesion, falconDist, center: wave(elapsed), preview: wave(elapsed + .55 + mod('flockPreview', 0)),
      lane, night, hitLimit, obstacle: gateInfo(), insight, shells, food, alert, walkers: walkers(), shield,
      steps, moves, grass, worms, adjacent, clearing: cuts[Math.floor(moves / 3)] ?? [], calls, light: beam() };
  }
  return { tap, tick, snapshot };
}

export type CoastFrame = ReturnType<ReturnType<typeof createRound>['snapshot']>;
