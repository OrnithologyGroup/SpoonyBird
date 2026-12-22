/**
 * src/ui/screens/home.ts
 * 全屏活态世界主舞台（零底栏、零下方堆叠任务白卡）：
 * - 左上仅 3 枚极简去文字生理微标 + 地点印章
 * - 右上仅 2 枚手绘印章（迁飞罗盘 + 野外观察手账）
 * - 所有主线、支线、微场景与导师老塍以情景物件长在湿地画面中，点击即互动！
 */

import type { GameAPI, HomeView, PlumageKey } from '../../types/index.ts';
import { renderSceneBackdropHTML } from '../../assets/chukotka-scene.ts';
import { coastalArt } from '../../assets/coast.ts';
import { renderIcon } from '../../assets/icons.ts';
import { mapPoseToRig, renderLegFlag, renderSpoonyRigHTML, type SpoonyMotion, type SpoonyView } from '../../assets/spoony-rig.ts';
import tutorChenSvg from '../../../ui-kit/svg/tutor-chen.svg';
import sbsSvg from '../../../ui-kit/svg/birds/sbs.svg';

const PLUMAGE_LABEL: Record<PlumageKey, string> = {
  breeding: '繁殖羽', juvenile: '幼羽', molting: '换羽中', non_breeding: '非繁殖羽',
};

export interface WorldCallbacks {
  readonly onOpenMap: () => void;
  readonly onOpenJournal: () => void;
  readonly onOpenQuiz: () => void;
}

let foodPopOpen = false;
let guideFlashUntil = 0;
let temporaryActorOverride: { readonly view?: SpoonyView; readonly motion?: SpoonyMotion; readonly until: number } | null = null;
let bottomWhisperText = '';
let whisperTimer: number | undefined;

function renderDiegeticTentSvg(completed: boolean): string {
  return `
    <svg width="78" height="62" viewBox="0 0 86 68" aria-hidden="true">
      <ellipse class="prop-aura" cx="43" cy="48" rx="34" ry="12" fill="rgba(240, 200, 119, ${completed ? 0 : 0.45})"/>
      <ellipse cx="43" cy="54" rx="28" ry="6" fill="rgba(59, 50, 42, 0.2)"/>
      ${completed ? `
        <!-- 环志完毕：仅留一根轻巧标桩与微扬绿丝带 -->
        <line x1="43" y1="24" x2="43" y2="54" stroke="#3B322A" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M43 26 L58 29 L43 34 Z" fill="#6EE048" stroke="#2F7D1A" stroke-width="1.3"/>
      ` : `
        <!-- 科研迷彩帐篷 + 防风拉绳 -->
        <path d="M12 52 L39 16 L72 52 Z" fill="#6D8669" stroke="#3B322A" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M39 16 L58 52 L72 52 Z" fill="#587056" opacity="0.65"/>
        <path d="M33 52 L39 30 L47 52 Z" fill="#2F3D31" stroke="#3B322A" stroke-width="1.3"/>
        <line x1="22" y1="38" x2="7" y2="53" stroke="#3B322A" stroke-width="1.1" stroke-dasharray="2 2"/>
        <line x1="60" y1="38" x2="78" y2="53" stroke="#3B322A" stroke-width="1.1" stroke-dasharray="2 2"/>
        <!-- 帐篷旁小小亮绿脚旗标牌 -->
        <rect x="52" y="42" width="11" height="7" rx="2" fill="#6EE048" stroke="#2F7D1A" stroke-width="1.2"/>
      `}
    </svg>
  `;
}

function renderDiegeticCampSvg(unlocked: boolean): string {
  return `
    <svg width="74" height="54" viewBox="0 0 84 62" aria-hidden="true">
      <ellipse class="prop-aura" cx="42" cy="40" rx="33" ry="12" fill="rgba(255, 253, 246, 0.55)"/>
      <ellipse cx="42" cy="49" rx="28" ry="5.5" fill="rgba(59, 50, 42, 0.16)"/>
      <path d="M14 48 L22 22 L62 22 L70 48 Z" fill="#FBFDFD" stroke="#3B322A" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M22 22 L42 12 L62 22" fill="#E3EFF4" stroke="#3B322A" stroke-width="1.4" stroke-linejoin="round"/>
      <line x1="34" y1="22" x2="31" y2="48" stroke="#8CA4B0" stroke-width="1" stroke-dasharray="2 2"/>
      <line x1="50" y1="22" x2="53" y2="48" stroke="#8CA4B0" stroke-width="1" stroke-dasharray="2 2"/>
      <rect x="37" y="34" width="10" height="14" rx="2" fill="${unlocked ? '#A3C8D6' : '#536D7A'}" opacity="0.65"/>
      <!-- 白色脚旗徽标 -->
      <rect x="61" y="34" width="10" height="7" rx="2" fill="#FFFFFF" stroke="#5D707D" stroke-width="1.2"/>
    </svg>
  `;
}

function renderDiegeticPuddleSvg(isMainPending: boolean): string {
  return `
    <svg width="96" height="54" viewBox="0 0 108 60" aria-hidden="true">
      <ellipse class="prop-aura" cx="54" cy="34" rx="44" ry="16" fill="rgba(240, 200, 119, ${isMainPending ? 0.36 : 0.14})"/>
      <ellipse cx="54" cy="35" rx="40" ry="13" fill="rgba(128, 186, 204, 0.52)" stroke="#3B6D7D" stroke-width="1.35"/>
      <ellipse cx="48" cy="34" rx="22" ry="6.5" fill="none" stroke="#FFFDF6" stroke-width="1.4" opacity="0.82"/>
      <ellipse cx="64" cy="36" rx="11" ry="3.5" fill="none" stroke="${isMainPending ? '#F0C877' : '#D5EEF5'}" stroke-width="1.4"/>
      <circle cx="46" cy="34" r="2.2" fill="#E07A5E"/>
      <circle cx="62" cy="36" r="1.9" fill="#F0C877"/>
    </svg>
  `;
}

function renderDiegeticFlockSvg(ready: boolean): string {
  return `
    <svg width="136" height="58" viewBox="0 0 148 64" aria-hidden="true">
      ${ready ? `
        <path class="prop-aura" d="M12 40 Q 68 18 134 26" fill="none" stroke="#F0C877" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="6 5"/>
      ` : ''}
      <g fill="none" stroke="#33291F" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="${ready ? 0.94 : 0.62}">
        <path d="M28 32 C33 25 39 25 43 31 C47 25 53 25 58 32"/>
        <path d="M62 22 C66 16 72 16 76 21 C80 16 86 16 90 22"/>
        <path d="M92 31 C96 26 101 26 104 30 C107 26 112 26 116 31"/>
        <path d="M52 41 C55 37 59 37 62 40 C65 37 69 37 72 41"/>
      </g>
    </svg>
  `;
}

function renderDiegeticWillowSvg(): string {
  return `
    <svg width="66" height="58" viewBox="0 0 74 66" aria-hidden="true">
      <ellipse class="prop-aura" cx="37" cy="40" rx="26" ry="14" fill="rgba(240, 200, 119, 0.32)"/>
      <ellipse cx="37" cy="54" rx="22" ry="5" fill="rgba(59, 50, 42, 0.16)"/>
      <path d="M22 52 C14 38 18 22 34 22 C44 14 60 22 58 38 C60 46 52 52 46 52 Z"
            fill="#839B68" stroke="#3B322A" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M28 52 C26 42 30 34 38 30 M44 52 C44 43 42 36 37 32" stroke="#5A4634" stroke-width="1.6" stroke-linecap="round" fill="none"/>
      <circle cx="29" cy="28" r="2.2" fill="#F8E2B2"/>
      <circle cx="46" cy="31" r="2" fill="#F8E2B2"/>
    </svg>
  `;
}

function renderTutorOnDriftwoodSvg(hasUnownedInsight: boolean): string {
  return `
    <div style="position:relative;width:64px;height:70px;">
      ${hasUnownedInsight ? `<div class="prop-aura" style="position:absolute;inset:2px;border-radius:50%;background:radial-gradient(circle,rgba(240,200,119,0.52),transparent 70%);"></div>` : ''}
      <img src="${tutorChenSvg}" alt="导师老塍" style="width:52px;height:52px;position:relative;z-index:2;margin:0 auto;"/>
      <svg width="64" height="22" viewBox="0 0 68 24" style="position:relative;top:-8px;z-index:1;" aria-hidden="true">
        <ellipse cx="34" cy="18" rx="26" ry="4.5" fill="rgba(59, 50, 42, 0.2)"/>
        <path d="M10 15 C16 8 50 7 58 14 C56 19 14 20 10 15 Z" fill="#A68B6B" stroke="#3B322A" stroke-width="1.5"/>
      </svg>
    </div>
  `;
}

export function renderHomeScreen(
  container: HTMLElement,
  api: GameAPI,
  view: HomeView,
  callbacks: WorldCallbacks,
  hasUnownedInsight: boolean,
): void {
  if (!view.hasActiveRun || !view.place || !view.identity) {
    container.innerHTML = `
      <div class="living-world">
        ${renderSceneBackdropHTML({ scene: 'loc_chukotka', weather: 'mist', tide: 'low', showForegroundGrass: true })}
      </div>
    `;
    return;
  }

  const place = view.place;
  const id = view.identity;
  const recheck = id.flagColor === 'white';
  const st = view.stats;
  const now = Date.now();
  const guiding = now < guideFlashUntil;

  // 同步气候色温属性至根节点
  const appShell = document.getElementById('app-shell');
  if (appShell) {
    const climate = place.id === 'LOC-13' ? 'fog' : place.id === 'LOC-01' || place.id === 'SUB-S6' ? 'arctic' : 'estuary';
    appShell.setAttribute('data-climate', climate);
  }

  const taskById = new Map(view.tasks.map((t) => [t.storyId, t]));
  const m1 = taskById.get('st1_m1_forage');
  const m2 = taskById.get('st1_m2_banding');
  const m3 = taskById.get('st1_m3_wind_depart');
  const b1 = taskById.get('st1_b1_camp_glimpse');
  const b2 = taskById.get('st1_b2_identity_echo');
  const s6Meet = taskById.get('sub_s6_abai_meet');
  const s6Grad = taskById.get('sub_s6_fledge_lesson');

  const fatPct = Math.min(100, Math.round((st.fat / Math.max(1, st.maxFat)) * 100));
  const defaultPose = mapPoseToRig(view.visual.pose);
  const activeOverride = temporaryActorOverride && now < temporaryActorOverride.until ? temporaryActorOverride : null;
  const rigView: SpoonyView = activeOverride?.view ?? defaultPose.view;
  const rigMotion: SpoonyMotion =
    activeOverride?.motion ??
    (rigView === 'flight_glide' ? 'flap' : rigView === 'forage_sweep' ? 'sweep' : 'idle');

  const flagBadge = id.flagColor
    ? `<span class="flag-charm ${id.flagColor === 'white' ? 'white' : ''}">${id.flagCode ?? ''}</span>`
    : '';

  const microS6 = view.microEntries.find((m) => m.id === 'SUB-S6');

  // 按当前地点动态组装“长在场景里的情景物件”
  let diegeticObjectsHtml = '';
  let tip = '';
  const tutor = `<!-- 4. 岸边浮木上的导师老塍（点击直接开小课堂） -->
      <button class="world-prop ${hasUnownedInsight ? 'actionable' : ''} ${guiding && hasUnownedInsight ? 'guide-pulse' : ''}"
              id="prop-tutor-chen" aria-label="向导师老塍请教迁徙知识">
        ${renderTutorOnDriftwoodSvg(hasUnownedInsight)}
        <span class="prop-whisper-tag">
          ${renderIcon(hasUnownedInsight ? 'insight' : 'tutor_chen', 13)}
          <span>答题</span>
        </span>
      </button>`;

  if (place.id === 'LOC-01') {
    const m1Pending = Boolean(m1 && !m1.completed && !m1.locked);
    const m2Pending = Boolean(m2 && !m2.completed && !m2.locked);
    const m3Ready = Boolean(m3 && !m3.completed && !m3.locked);
    const b1Pending = Boolean(b1 && !b1.completed && !b1.locked);
    const b2Pending = Boolean(b2 && !b2.completed && !b2.locked);

    if (m1Pending) tip = '点浅水洼，找虫吃。';
    else if (m2Pending) tip = recheck ? '点帐篷，找林博士复测体重。' : '点帐篷，去找环志员。';
    else if (m3Ready) tip = '点天上的鸟群，选出发时间。';
    else if (view.canDepart) tip = '准备好啦！打开地图选航线。';
    else tip = view.departHint;

    diegeticObjectsHtml = `
      <!-- 1. 天际南迁候鸟群与顺风线（主 1-3 起飞抉择 / 直接起飞南下） -->
      ${m3Ready || view.canDepart ? `
        <button class="world-prop actionable ${view.canDepart ? '' : 'next-target'} ${guiding ? 'guide-pulse' : ''}" id="prop-sky-flock"
                style="left:52%;top:25%;" aria-label="${view.canDepart ? '随鸟群南飞启程' : '白令海起风前夜抉择'}">
          ${renderDiegeticFlockSvg(true)}
          <span class="prop-whisper-tag">
            ${renderIcon('wind_depart', 14)}
            <span>${view.canDepart ? '启程南飞' : '选出发时间'}</span>
          </span>
        </button>
      ` : `
        <div class="world-prop" style="left:54%;top:25%;pointer-events:none;opacity:0.55;">
          ${renderDiegeticFlockSvg(false)}
        </div>
      `}

      <!-- 2. 远坡白布保育围笼（支 1-A / 微场景 SUB-S6） -->
      <button class="world-prop ${b1Pending || microS6?.unlocked ? 'actionable' : ''} ${!b1Pending && !microS6?.unlocked ? 'completed' : ''} ${guiding && (b1Pending || microS6?.unlocked) ? 'guide-pulse' : ''}"
              id="prop-camp-ridge" aria-label="探索远坡孵育营地">
        ${renderDiegeticCampSvg(Boolean(microS6?.unlocked))}
        <span class="prop-whisper-tag">
          ${renderIcon('camp_tent', 13)}
          <span>${microS6?.unlocked ? '孵育营地' : '营地'}</span>
        </span>
      </button>

      <!-- 3. 矮柳丛回望（支 1-B 雌/雄/幼鸟专属身份剧情） -->
      ${b2 ? `
        <button class="world-prop ${b2Pending ? 'actionable' : 'completed'} ${guiding && b2Pending ? 'guide-pulse' : ''}"
                id="prop-willow" aria-label="启程前的身份回望">
          ${renderDiegeticWillowSvg()}
          <span class="prop-whisper-tag">
            ${renderIcon('curiosity', 13)}
            <span>${b2Pending ? '回望' : '已回望'}</span>
          </span>
        </button>
      ` : ''}

      ${tutor}

      <!-- 5. 砂嘴迷彩环志（主 1-2 / 绘本 GAME-02） -->
      ${m2 ? `
        <button class="world-prop ${m2Pending ? 'actionable' : 'completed'} ${m2Pending && !m1Pending ? 'next-target' : ''} ${guiding && m2Pending ? 'guide-pulse' : ''}"
                id="prop-banding-tent" aria-label="${recheck ? '复测体重' : '前往环志帐篷'}">
          ${renderDiegeticTentSvg(m2.completed)}
          <span class="prop-whisper-tag">
            ${renderIcon(m2.completed ? 'check_ink' : 'banding_flag', 13)}
            <span>${m2.completed ? '已' : ''}${recheck ? '复测' : '环志'}</span>
          </span>
        </button>
      ` : ''}

      <!-- 6. 前景浅水触觉洼地（主 1-1 像素 GAME-01 / 完成后点水即扫食） -->
      <button class="world-prop ${m1Pending ? 'actionable next-target' : ''} ${guiding && m1Pending ? 'guide-pulse' : ''}"
              id="prop-forage-puddle" aria-label="在浅水洼勺喙扫食">
        ${renderDiegeticPuddleSvg(m1Pending)}
        <span class="prop-whisper-tag">
          ${renderIcon(m1Pending ? 'pixel_mode' : 'forage_ripple', 13)}
          <span>${m1Pending ? '觅食' : '啄虫'}</span>
        </span>
      </button>
    `;
  } else if (place.id === 'SUB-S6') {
    const meetPending = Boolean(s6Meet && !s6Meet.completed);
    const gradPending = Boolean(s6Grad && !s6Grad.completed);
    tip = meetPending ? '点「找阿白」，和它打个招呼。' : '点放飞门，飞向苔原。';

    diegeticObjectsHtml = `
      <!-- 微景 S6：隔网相望的找阿白 -->
      <button class="world-prop ${meetPending ? 'actionable next-target' : 'completed'} ${guiding && meetPending ? 'guide-pulse' : ''}"
              id="prop-abai" aria-label="和阿白打招呼">
        <div style="width:104px;height:100px;">
          ${renderSpoonyRigHTML({
            view: 'side_standing',
            plumage: 'juvenile',
            sex: 'female',
            flagColor: 'white',
            flagCode: 'W1',
            flipX: false,
            motion: 'idle',
          })}
        </div>
        <span class="prop-whisper-tag">
          ${renderIcon('banding_flag', 13)}
          <span>${meetPending ? '找阿白' : '见过阿白'}</span>
        </span>
      </button>

      <!-- 微景 S6：孵育营地放飞门 -->
      <button class="world-prop ${gradPending && !meetPending ? 'actionable next-target' : ''} ${guiding && gradPending ? 'guide-pulse' : ''}"
              id="prop-fledge-gate" style="left:25%;top:43%;" aria-label="推开放飞网门飞向苔原">
        ${renderDiegeticCampSvg(true)}
        <span class="prop-whisper-tag">
          ${renderIcon('wind_depart', 13)}
          <span>${gradPending ? '放飞门' : '飞回大苔原'}</span>
        </span>
      </button>
    `;
  } else {
    const task = view.tasks.find((t) => !t.completed && !t.locked);
    const refuel = !task && !view.canDepart;
    if (place.kind === 'main') {
      diegeticObjectsHtml = `${tutor}
        <button class="world-prop ${refuel ? 'actionable next-target' : ''}" id="prop-forage-puddle">
          ${renderDiegeticPuddleSvg(refuel)}
          <span class="prop-whisper-tag">${renderIcon('forage_ripple', 13)}<span>觅食</span></span>
        </button>`;
    }
    if (task) {
      tip = task.marker ? `跟着金色箭头，点「${task.marker}」。` : '点鸟群，继续旅程。';
      diegeticObjectsHtml += `
        <button class="world-prop actionable next-target" id="prop-arrival-beacon" data-prop="${task.prop ?? 'flock'}">
          ${coastalArt(task.prop) || renderDiegeticFlockSvg(true)}
          <span class="prop-whisper-tag">${renderIcon('insight', 13)}<span>${task.marker ?? '继续旅程'}</span></span>
        </button>`;
    } else if (refuel) {
      tip = view.departHint;
      diegeticObjectsHtml += `
        <button class="world-prop actionable" id="coast-refuel">
          ${coastalArt('shell')}
          <span class="prop-whisper-tag">补体脂</span>
        </button>`;
    } else if (view.canDepart) {
      diegeticObjectsHtml += `
        <button class="world-prop actionable" id="prop-sky-flock" style="left:50%;top:32%">
          ${renderDiegeticFlockSvg(true)}
          <span class="prop-whisper-tag">${renderIcon('wind_depart', 13)}<span>启程</span></span>
        </button>`;
    }
  }

  container.innerHTML = `
    <div class="living-world" id="living-world">
      ${renderSceneBackdropHTML({
        scene: view.visual.scene,
        weather: view.visual.weather,
        tide: view.visual.tide,
        showForegroundGrass: true,
      })}

      <!-- 左上：极简地点印章 + 3 枚去文字核心生理微标 -->
      <div class="corner-hud-left">
        <button class="place-stamp-btn" id="place-guide-btn" title="查看下一步">
          <span class="place-stamp-name">${place.name}</span>
          <span class="place-stamp-coord">${place.coord[0].toFixed(1)}°N</span>
          ${flagBadge}
        </button>

        <div class="vital-strip">
          <div class="vital-pill" title="体脂储备 ${st.fat}/${st.maxFat}">
            ${renderIcon('fat', 17)}
            <div class="vital-track"><div class="vital-fill fat" style="width:${fatPct}%"></div></div>
          </div>

          <div class="vital-pill" title="身体状况 ${st.health}/100">
            ${renderIcon('health', 17)}
            <div class="vital-track"><div class="vital-fill health" style="width:${st.health}%"></div></div>
          </div>

          <button class="vital-pill interactive" id="food-pouch-btn" title="点击消化食物转化为体脂">
            ${renderIcon('food', 17)}
            <span class="vital-num">${st.food}</span>
          </button>
        </div>

        ${foodPopOpen ? `
          <div class="food-popover">
            <span>食物 <strong>${st.food}</strong></span>
            <button class="btn btn-warm" id="quick-convert-fat" style="min-height:44px;"
                    ${st.food < 6 || st.fat >= st.maxFat ? 'disabled' : ''}>
              ${st.fat >= st.maxFat ? '体脂已满' : '吃 6 份，体脂 +9'}
            </button>
          </div>
        ` : ''}
      </div>

      <!-- 右上：仅 2 枚手绘印章（迁飞海图罗盘 + 野外观察手账） -->
      <div class="corner-hud-right">
        <button class="seal-btn ${view.canDepart ? 'ready-glow' : ''}" id="open-map-seal" title="东亚—澳大利西亚迁飞海图" aria-label="打开迁飞海图">
          <span class="compass-dial" aria-hidden="true"></span>地图
        </button>
        <button class="seal-btn" id="open-journal-seal" title="野外手账" aria-label="打开野外手账">
          ${renderIcon('journal_seal', 30)}手账
          ${view.unlockedInsights.length > 0 ? '<span class="seal-dot" title="已点亮知识直觉"></span>' : ''}
        </button>
      </div>

      <!-- 场景情景交互物件层 -->
      <div class="diegetic-layer">
        ${diegeticObjectsHtml}
      </div>

      <!-- 主角与图鉴共用同一幅侧视简笔立绘，避免两套画风造成割裂 -->
      <div class="actor-reflection" aria-hidden="true"></div>
      <button class="hero-actor-anchor" id="hero-actor-btn" aria-label="抖抖羽毛 · ${PLUMAGE_LABEL[view.plumage]}">
        <svg class="hero-actor-art motion-${rigMotion}" data-view="${rigView}"
             data-plumage="${view.plumage}" viewBox="0 0 260 220" aria-hidden="true">
          <image href="${sbsSvg}" width="260" height="220"/>
          ${view.plumage === 'juvenile' || view.plumage === 'non_breeding'
            ? '<path d="M155 50 Q172 37 194 47" fill="none" stroke="var(--sb-paper-hi)" stroke-width="4" stroke-linecap="round"/>'
            : ''}
          ${renderLegFlag(141, 174, id.flagColor, id.flagCode, 1.15)}
        </svg>
      </button>

      ${view.canReturnFromMicro ? `
        <button class="micro-return-pill" id="leave-micro-pill">
          ${renderIcon('wind_depart', 15)}
          <span>返回楚科奇主滩涂</span>
        </button>
      ` : bottomWhisperText ? `
        <div class="bottom-whisper">
          <span class="bottom-whisper-pill">${bottomWhisperText}</span>
        </div>
      ` : ''}
    </div>
  `;

  bottomWhisperText = '';
  window.clearTimeout(whisperTimer);
  const whisper = container.querySelector('.bottom-whisper');
  if (whisper) whisperTimer = window.setTimeout(() => whisper.remove(), 3000);

  // 地点印章：轻点柔和提示场上可交互景物
  container.querySelector('#place-guide-btn')?.addEventListener('click', () => {
    guideFlashUntil = Date.now() + 2400;
    bottomWhisperText = tip || view.departHint;
    renderHomeScreen(container, api, view, callbacks, hasUnownedInsight);
  });

  container.querySelector('#coast-refuel')?.addEventListener('click', () => {
    foodPopOpen = true;
    renderHomeScreen(container, api, view, callbacks, hasUnownedInsight);
  });
  container.querySelector('#food-pouch-btn')?.addEventListener('click', () => {
    foodPopOpen = !foodPopOpen;
    renderHomeScreen(container, api, view, callbacks, hasUnownedInsight);
  });

  container.querySelector('#quick-convert-fat')?.addEventListener('click', async () => {
    foodPopOpen = false;
    await api.dispatch({ type: 'CONVERT_FOOD_TO_FAT', foodAmount: 6 });
  });

  container.querySelector('#open-map-seal')?.addEventListener('click', callbacks.onOpenMap);
  container.querySelector('#open-journal-seal')?.addEventListener('click', callbacks.onOpenJournal);

  // 点击主角小勺：温柔雀跃互动 + 身份语境耳语
  container.querySelector('#hero-actor-btn')?.addEventListener('click', () => {
    temporaryActorOverride = { view: 'side_standing', motion: 'happy', until: Date.now() + 1200 };
    bottomWhisperText =
      id.flagCode
        ? `腿上的 ${id.flagColor === 'white' ? '白色' : '亮绿'}脚旗「${id.flagCode}」在微光里轻轻一闪。`
        : id.age === 'juvenile'
          ? '第一次独自望向南方，你抖了抖羽毛。'
          : '白令海的冷风渐起，该为八千公里的南迁攒足体脂了。';
    renderHomeScreen(container, api, view, callbacks, hasUnownedInsight);
    window.setTimeout(() => {
      if (temporaryActorOverride && Date.now() >= temporaryActorOverride.until) {
        temporaryActorOverride = null;
        renderHomeScreen(container, api, api.getView('home'), callbacks, hasUnownedInsight);
      }
    }, 1250);
  });

  // 情景物件 1：浅水洼（未完成主 1-1 -> 开剧情/像素 GAME-01；已完成 -> 点水即扫食 + 水波特效）
  container.querySelector('#prop-forage-puddle')?.addEventListener('click', async () => {
    if (m1 && !m1.completed && !m1.locked) {
      await api.dispatch({ type: 'OPEN_STORY', storyId: 'st1_m1_forage' });
      return;
    }
    temporaryActorOverride = { view: 'forage_sweep', motion: 'sweep', until: Date.now() + 1300 };
    const result = await api.dispatch({ type: 'FORAGE_TAP' });
    if (!result.ok) temporaryActorOverride = null;
  });

  // 情景物件 2：环志科研帐篷
  container.querySelector('#prop-banding-tent')?.addEventListener('click', async () => {
    if (m2 && !m2.completed && !m2.locked) {
      await api.dispatch({ type: 'OPEN_STORY', storyId: 'st1_m2_banding' });
    } else {
      bottomWhisperText = m2?.completed ? '林博士记下了你的体重和脚旗编号。' : '先去浅水洼找点吃的吧。';
      renderHomeScreen(container, api, view, callbacks, hasUnownedInsight);
    }
  });

  // 情景物件 3：远坡营地 / 进入 SUB-S6
  container.querySelector('#prop-camp-ridge')?.addEventListener('click', async () => {
    if (b1 && !b1.completed && !b1.locked) {
      await api.dispatch({ type: 'OPEN_STORY', storyId: 'st1_b1_camp_glimpse' });
    } else if (microS6?.unlocked) {
      await api.dispatch({ type: 'ENTER_MICRO', microPlaceId: 'SUB-S6' });
    }
  });

  // 情景物件 4：矮柳丛身份回望
  container.querySelector('#prop-willow')?.addEventListener('click', async () => {
    if (b2 && !b2.completed && !b2.locked) {
      await api.dispatch({ type: 'OPEN_STORY', storyId: 'st1_b2_identity_echo' });
    }
  });

  // 情景物件 5：浮木上的导师老塍
  container.querySelector('#prop-tutor-chen')?.addEventListener('click', callbacks.onOpenQuiz);

  // 情景物件 6：天际候鸟群（主 1-3 选出发时间 / 起飞开海图）
  container.querySelector('#prop-sky-flock')?.addEventListener('click', async () => {
    if (m3 && !m3.completed && !m3.locked) {
      await api.dispatch({ type: 'OPEN_STORY', storyId: 'st1_m3_wind_depart' });
    } else if (view.canDepart) {
      callbacks.onOpenMap();
    }
  });

  // 微场景 SUB-S6 情景物件
  container.querySelector('#prop-abai')?.addEventListener('click', async () => {
    if (s6Meet && !s6Meet.completed) {
      await api.dispatch({ type: 'OPEN_STORY', storyId: 'sub_s6_abai_meet' });
    }
  });

  container.querySelector('#prop-fledge-gate')?.addEventListener('click', async () => {
    if (s6Grad && !s6Grad.completed) {
      await api.dispatch({ type: 'OPEN_STORY', storyId: 'sub_s6_fledge_lesson' });
    } else {
      await api.dispatch({ type: 'LEAVE_MICRO' });
    }
  });

  container.querySelector('#leave-micro-pill')?.addEventListener('click', async () => {
    await api.dispatch({ type: 'LEAVE_MICRO' });
  });

  container.querySelector('#prop-arrival-beacon')?.addEventListener('click', async () => {
    const firstOpen = view.tasks.find((t) => !t.completed && !t.locked);
    if (firstOpen) {
      await api.dispatch({ type: 'OPEN_STORY', storyId: firstOpen.storyId });
    }
  });
}
