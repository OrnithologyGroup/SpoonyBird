/**
 * 04-frontend/art/spoony-rig.ts
 * 【独立前端核心美术组件】多视图、四羽色、可分部位活动的勺嘴鹬（Calidris pygmaea）精绘 SVG 骨骼系统。
 *
 * 设计原则：
 * 1. 零后端依赖：仅接受声明式纯视觉属性（SpoonyRigProps），可在独立美术台或任意页面直接渲染；
 * 2. 鸟类学形态严谨：
 *    - 标志性黑色铲状宽扁勺形喙（侧视厚实微扩、正视清晰宽铲）；
 *    - 四套真实羽色（繁殖锈红婚羽 / 换羽斑驳过渡 / 银灰非繁殖冬羽 / 无红头具扇贝纹的当年幼羽）；
 *    - 反向体型二态（雌鸟略丰满 1.04，雄鸟略轻盈 0.97）；
 *    - 遵循 EAAFP 真实上旗部位：彩色塑料脚旗位于上胫部（跗跖关节上方），含清晰两位刻字码。
 * 3. 分层可动骨骼（data-part）：body-root / neck-head / wing-front / wing-back / tail /
 *    leg-front / leg-back / leg-flag / bill-upper / bill-lower / eyelid。
 */

export type SpoonyView =
  | 'side_standing'
  | 'forage_sweep'
  | 'flight_glide'
  | 'roost_sleep'
  | 'portrait_front';

export type SpoonyPlumage = 'breeding' | 'molting' | 'non_breeding' | 'juvenile';
export type SpoonySex = 'female' | 'male';
export type SpoonyFlagColor = 'lime_green' | 'white' | 'yellow' | 'orange' | null;
export type SpoonyMotion = 'idle' | 'alert' | 'step' | 'sweep' | 'flap' | 'breath_calm' | 'happy';

export interface SpoonyRigProps {
  readonly view?: SpoonyView;
  readonly plumage?: SpoonyPlumage;
  readonly sex?: SpoonySex;
  readonly flagColor?: SpoonyFlagColor;
  readonly flagCode?: string | null;
  readonly motion?: SpoonyMotion;
  readonly flipX?: boolean;
  readonly showAnnotations?: boolean;
  readonly ariaLabel?: string;
}

interface PlumagePalette {
  readonly crown: string;
  readonly faceHood: string;
  readonly faceHoodDeep: string;
  readonly supercilium: string;
  readonly belly: string;
  readonly flankTint: string;
  readonly backBase: string;
  readonly covertDark: string;
  readonly covertEdge: string;
  readonly primaryTip: string;
  readonly breastSpeckle: string;
  readonly showHood: boolean;
  readonly hoodOpacity: number;
  readonly isMolting: boolean;
  readonly isJuvenile: boolean;
}

const PALETTES: Readonly<Record<SpoonyPlumage, PlumagePalette>> = {
  breeding: {
    crown: '#523426',
    faceHood: '#CC6239',
    faceHoodDeep: '#A64322',
    supercilium: '#E79A6D',
    belly: '#FCF9F2',
    flankTint: '#F2E7D8',
    backBase: '#5A3F2F',
    covertDark: '#2E231D',
    covertEdge: '#D58454',
    primaryTip: '#231D1A',
    breastSpeckle: '#4C2D1F',
    showHood: true,
    hoodOpacity: 1,
    isMolting: false,
    isJuvenile: false,
  },
  molting: {
    crown: '#696A6D',
    faceHood: '#C77A57',
    faceHoodDeep: '#9E583D',
    supercilium: '#EFECE5',
    belly: '#FAF8F3',
    flankTint: '#E8E6E0',
    backBase: '#727980',
    covertDark: '#474C52',
    covertEdge: '#C79B7D',
    primaryTip: '#2C2F33',
    breastSpeckle: '#6E5A4C',
    showHood: true,
    hoodOpacity: 0.56,
    isMolting: true,
    isJuvenile: false,
  },
  non_breeding: {
    crown: '#7F8B94',
    faceHood: '#F6F4EE',
    faceHoodDeep: '#E4E2DC',
    supercilium: '#FFFFFF',
    belly: '#FFFFFF',
    flankTint: '#ECEFF1',
    backBase: '#87939C',
    covertDark: '#65717A',
    covertEdge: '#DCE2E6',
    primaryTip: '#343A40',
    breastSpeckle: '#8C97A0',
    showHood: false,
    hoodOpacity: 0,
    isMolting: false,
    isJuvenile: false,
  },
  juvenile: {
    crown: '#634E3C',
    faceHood: '#E8D5B9',
    faceHoodDeep: '#CFAF86',
    supercilium: '#FFF9EC',
    belly: '#FDFBF5',
    flankTint: '#F2E8D5',
    backBase: '#5B4938',
    covertDark: '#362A20',
    covertEdge: '#E8CFA2',
    primaryTip: '#2B241E',
    breastSpeckle: '#8D7254',
    showHood: false,
    hoodOpacity: 0,
    isMolting: false,
    isJuvenile: true,
  },
};

const FLAG_STYLES: Readonly<Record<Exclude<SpoonyFlagColor, null>, { readonly fill: string; readonly stroke: string; readonly text: string }>> = {
  lime_green: { fill: '#6EE048', stroke: '#2F7D1A', text: '#102A09' },
  white:      { fill: '#FBFDFE', stroke: '#6E7F8D', text: '#1F2C36' },
  yellow:     { fill: '#F7D24B', stroke: '#9F7B0E', text: '#2D2105' },
  orange:     { fill: '#F58A3C', stroke: '#9E4612', text: '#2B1103' },
};

let uidCounter = 0;

function escapeXml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** 绘制真实上胫部 EAAFP 塑料脚旗（跗跖关节上方） */
function renderLegFlag(
  x: number,
  y: number,
  flagColor: SpoonyFlagColor,
  flagCode: string | null | undefined,
  scale = 1,
): string {
  if (!flagColor) return '';
  const st = FLAG_STYLES[flagColor];
  const code = escapeXml((flagCode ?? 'E7').slice(0, 2));
  return `
    <g data-part="leg-flag" transform="translate(${x}, ${y}) scale(${scale})">
      <!-- 紧贴胫骨的旗筒与伸出标牌 -->
      <path d="M -3.5 -6 L 4 -6 L 14 -6.5 C 15.5 -6.5 16.5 -5.5 16.5 -4 L 16.5 4 C 16.5 5.5 15.5 6.5 14 6.5 L 4 6 L -3.5 6 Z"
            fill="${st.fill}" stroke="${st.stroke}" stroke-width="1.35" stroke-linejoin="round"/>
      <line x1="2.5" y1="-5.5" x2="2.5" y2="5.5" stroke="${st.stroke}" stroke-width="0.9" opacity="0.5"/>
      <text x="9.5" y="2.8" text-anchor="middle" font-family="ui-monospace, Menlo, monospace"
            font-size="8.2" font-weight="800" fill="${st.text}" letter-spacing="-0.3">${code}</text>
    </g>
  `;
}

/** 生成层叠扇贝覆羽细节（成鸟繁殖羽的锈红羽缘 / 幼鸟奶油金扇贝鳞纹） */
function renderWingFeatherLayers(pal: PlumagePalette, uid: string): string {
  const scallopedRow = (y: number, xs: readonly number[], rx: number, ry: number, rot: number) =>
    xs
      .map(
        (x) => `
      <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})"
               fill="${pal.covertDark}" stroke="${pal.covertEdge}" stroke-width="${pal.isJuvenile ? 2.1 : 1.55}"/>`,
      )
      .join('');

  return `
    <g data-part="wing-front">
      <!-- 翼主体基底 -->
      <path d="M 102 126 C 122 108, 168 106, 206 130 C 218 138, 224 148, 222 155
               C 192 161, 146 164, 114 156 C 102 152, 95 138, 102 126 Z"
            fill="url(#${uid}-wing)" stroke="#3B322A" stroke-width="1.35" stroke-linejoin="round" filter="url(#${uid}-wc)"/>
      <!-- 小覆羽与肩羽（带清晰羽缘） -->
      ${scallopedRow(124, [118, 132, 146, 160], 9.5, 5.4, 8)}
      <!-- 中覆羽扇贝层 -->
      ${scallopedRow(134, [120, 135, 151, 167, 182], 10.2, 5.6, 11)}
      <!-- 大覆羽与三级飞羽 -->
      ${scallopedRow(145, [132, 149, 166, 184, 199], 11.2, 5.4, 13)}
      ${pal.isMolting ? `
        <!-- 换羽过渡期错落新生冬羽斑块 -->
        <ellipse cx="144" cy="133" rx="11" ry="5.5" transform="rotate(10 144 133)" fill="#8B969F" stroke="#DCE2E6" stroke-width="1.4"/>
        <ellipse cx="164" cy="144" rx="12" ry="5.2" transform="rotate(13 164 144)" fill="#8B969F" stroke="#DCE2E6" stroke-width="1.4"/>
      ` : ''}
      <!-- 伸出的深色初级飞羽尖（略超尾端） -->
      <path d="M 188 145 L 234 156 L 228 161 L 182 154 Z" fill="${pal.primaryTip}"/>
      <path d="M 184 151 L 226 161 L 219 165 L 176 157 Z" fill="#3A3430"/>
      <!-- 细白翼带高光 -->
      <path d="M 118 151 C 148 154, 178 152, 206 150" fill="none" stroke="#FAF8F3" stroke-width="1.6" stroke-linecap="round" opacity="0.72"/>
    </g>
  `;
}

/** 渲染解剖学标注叠加层（仅在独立美术展示台开启） */
function renderAnnotations(view: SpoonyView): string {
  if (view === 'portrait_front') {
    return `
      <g class="rig-annotations" font-family="system-ui, sans-serif" font-size="9.5" font-weight="600" fill="#2A4452">
        <line x1="130" y1="158" x2="212" y2="168" stroke="#2D6A7E" stroke-dasharray="3 2" stroke-width="1.1"/>
        <circle cx="130" cy="158" r="2.6" fill="#2D6A7E"/>
        <text x="215" y="171">宽扁铲状勺喙 (赫布斯特小体)</text>
        <line x1="94" y1="95" x2="36" y2="74" stroke="#2D6A7E" stroke-dasharray="3 2" stroke-width="1.1"/>
        <circle cx="94" cy="95" r="2.6" fill="#2D6A7E"/>
        <text x="8" y="70">可动眼睑</text>
      </g>
    `;
  }
  if (view === 'flight_glide') {
    return `
      <g class="rig-annotations" font-family="system-ui, sans-serif" font-size="9.5" font-weight="600" fill="#2A4452">
        <line x1="140" y1="92" x2="205" y2="54" stroke="#2D6A7E" stroke-dasharray="3 2" stroke-width="1.1"/>
        <circle cx="140" cy="92" r="2.6" fill="#2D6A7E"/>
        <text x="190" y="48">明显白色翼带</text>
        <line x1="218" y1="156" x2="225" y2="196" stroke="#2D6A7E" stroke-dasharray="3 2" stroke-width="1.1"/>
        <circle cx="218" cy="156" r="2.6" fill="#2D6A7E"/>
        <text x="180" y="208">收拢尾后脚旗</text>
      </g>
    `;
  }
  return `
    <g class="rig-annotations" font-family="system-ui, sans-serif" font-size="9.5" font-weight="600" fill="#2A4452">
      <line x1="48" y1="108" x2="22" y2="66" stroke="#2D6A7E" stroke-dasharray="3 2" stroke-width="1.1"/>
      <circle cx="48" cy="108" r="2.5" fill="#2D6A7E"/>
      <text x="6" y="61">勺状宽喙尖</text>
      <line x1="158" y1="130" x2="205" y2="86" stroke="#2D6A7E" stroke-dasharray="3 2" stroke-width="1.1"/>
      <circle cx="158" cy="130" r="2.5" fill="#2D6A7E"/>
      <text x="192" y="80">分层扇贝覆羽</text>
      <line x1="132" y1="184" x2="192" y2="196" stroke="#2D6A7E" stroke-dasharray="3 2" stroke-width="1.1"/>
      <circle cx="132" cy="184" r="2.5" fill="#2D6A7E"/>
      <text x="195" y="199">上胫部 EAAFP 脚旗</text>
    </g>
  `;
}

/** 1. 经典侧站视图（站立/警觉/迈步） */
function renderSideStanding(pal: PlumagePalette, uid: string, flagColor: SpoonyFlagColor, flagCode: string | null): string {
  return `
    <!-- 地面湿滩倒影 -->
    <ellipse data-part="shadow" cx="136" cy="228" rx="64" ry="9" fill="rgba(40, 62, 74, 0.16)"/>
    <ellipse cx="136" cy="228" rx="42" ry="4.5" fill="rgba(40, 62, 74, 0.10)"/>

    <!-- 后腿（左腿 + 小金属环） -->
    <g data-part="leg-back">
      <path d="M 145 170 L 151 192 L 147 224" fill="none" stroke="#2B3036" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- 细小金属环 -->
      <rect x="145.2" y="205" width="5.2" height="4.2" rx="1" fill="#C9D2D9" stroke="#5A6670" stroke-width="0.9"/>
      <!-- 脚趾 -->
      <path d="M 147 224 L 131 227 M 147 224 L 143 229 M 147 224 L 156 227" fill="none" stroke="#2B3036" stroke-width="2.6" stroke-linecap="round"/>
    </g>

    <!-- 前腿（右腿 + 上胫部彩色塑料脚旗） -->
    <g data-part="leg-front">
      <path d="M 127 171 L 131 193 L 122 225" fill="none" stroke="#1E2328" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- 脚趾 -->
      <path d="M 122 225 L 105 228 M 122 225 L 118 231 M 122 225 L 131 228" fill="none" stroke="#1E2328" stroke-width="2.8" stroke-linecap="round"/>
      ${renderLegFlag(131, 183, flagColor, flagCode, 1)}
    </g>

    <!-- 可动躯干总成（呼吸律动） -->
    <g data-part="body-root">
      <!-- 尾羽 -->
      <g data-part="tail">
        <path d="M 196 150 L 238 158 L 235 166 L 190 163 Z" fill="#463A32" stroke="#2A2420" stroke-width="1.2"/>
        <path d="M 192 158 L 228 166 L 222 170 L 185 164 Z" fill="#F6F4EE"/>
      </g>

      <!-- 圆润流线躯体 -->
      <path d="M 85 112 C 110 98, 168 102, 204 134 C 214 143, 211 160, 192 169
               C 162 181, 114 182, 86 164 C 66 151, 66 125, 85 112 Z"
            fill="url(#${uid}-belly)" stroke="#3B322A" stroke-width="1.4" stroke-linejoin="round" filter="url(#${uid}-wc)"/>

      <!-- 繁殖羽/换羽胸前锈红延伸块 -->
      ${pal.showHood ? `
        <path d="M 75 118 C 94 114, 118 122, 128 142 C 118 155, 96 158, 78 148 C 68 141, 68 127, 75 118 Z"
              fill="url(#${uid}-hood)" opacity="${pal.hoodOpacity}"/>
      ` : ''}

      <!-- 幼鸟淡暖米色胸侧晕染 -->
      ${pal.isJuvenile ? `
        <path d="M 76 122 C 95 119, 116 126, 122 143 C 106 151, 86 150, 74 140 Z"
              fill="${pal.faceHood}" opacity="0.65"/>
      ` : ''}

      <!-- 胁部细羽斑纹 -->
      <g fill="${pal.breastSpeckle}" opacity="0.58">
        <ellipse cx="110" cy="153" rx="3.4" ry="1.3" transform="rotate(14 110 153)"/>
        <ellipse cx="122" cy="157" rx="3.8" ry="1.3" transform="rotate(10 122 157)"/>
        <ellipse cx="136" cy="160" rx="3.5" ry="1.2" transform="rotate(6 136 160)"/>
        <ellipse cx="100" cy="148" rx="3" ry="1.2" transform="rotate(20 100 148)"/>
      </g>

      <!-- 层叠精绘翼羽 -->
      ${renderWingFeatherLayers(pal, uid)}

      <!-- 可动头颈总成 -->
      <g data-part="neck-head">
        <!-- 颈部与头部圆廓 -->
        <path d="M 68 124 C 62 106, 66 76, 86 68 C 105 60, 122 72, 124 91
                 C 125 106, 118 121, 108 129 C 93 135, 75 133, 68 124 Z"
              fill="${pal.showHood ? `url(#${uid}-hood)` : pal.belly}"
              stroke="#38302B" stroke-width="1.6"/>

        <!-- 冬羽/幼鸟头顶深冠与清晰白眉纹 -->
        <path d="M 74 79 C 82 65, 106 61, 118 76 C 108 75, 92 75, 78 83 Z"
              fill="${pal.crown}"/>
        <!-- 眉纹（supercilium） -->
        <path d="M 74 88 C 82 78, 99 76, 112 83" fill="none" stroke="${pal.supercilium}" stroke-width="3.6" stroke-linecap="round" opacity="0.92"/>
        ${pal.isMolting ? `
          <!-- 换羽期面颊白斑 -->
          <ellipse cx="95" cy="108" rx="11" ry="7" fill="#FAF8F3" opacity="0.72"/>
          <ellipse cx="83" cy="96" rx="6" ry="4" fill="#FAF8F3" opacity="0.65"/>
        ` : ''}
        <!-- 贯眼纹（loral line） -->
        <path d="M 68 95 L 84 93" stroke="#3B312B" stroke-width="2" stroke-linecap="round" opacity="${pal.showHood ? 0.35 : 0.72}"/>

        <!-- 标志性黑色铲状勺喙（上下颌可微张） -->
        <g data-part="bill-lower">
          <path d="M 69 99 L 36 108 C 30 110, 31 114, 38 113 L 71 104 Z" fill="#171A1E"/>
        </g>
        <g data-part="bill-upper">
          <path d="M 70 93 L 36 102 C 26 104, 24 111, 34 111 C 42 111, 47 107, 52 105 L 71 100 Z"
                fill="url(#${uid}-bill)" stroke="#0D0F12" stroke-width="1.15" stroke-linejoin="round"/>
          <!-- 勺喙宽扁前端高光 -->
          <ellipse cx="34" cy="106.5" rx="5.5" ry="2.2" transform="rotate(-10 34 106.5)" fill="#586470" opacity="0.55"/>
        </g>

        <!-- 灵动黑眼与自然眨眼眼睑 -->
        <g data-part="eye">
          <circle cx="88" cy="90" r="6.4" fill="#161414"/>
          <circle cx="88" cy="90" r="7.2" fill="none" stroke="${pal.supercilium}" stroke-width="1.2" opacity="0.7"/>
          <circle cx="86" cy="87.8" r="2.2" fill="#FFFFFF"/>
          <circle cx="90.3" cy="91.8" r="0.9" fill="#FFFFFF" opacity="0.75"/>
          <ellipse data-part="eyelid" cx="88" cy="86" rx="7.2" ry="7.4" fill="${pal.showHood ? pal.faceHood : pal.crown}"/>
        </g>
      </g>
    </g>
  `;
}

/** 2. 浅水扫食视图（俯身横扫 + 动态水波涟漪） */
function renderForageSweep(pal: PlumagePalette, uid: string, flagColor: SpoonyFlagColor, flagCode: string | null): string {
  return `
    <!-- 浅水洼背景水面与动态触觉涟漪 -->
    <ellipse cx="118" cy="224" rx="96" ry="16" fill="rgba(125, 179, 198, 0.28)"/>
    <ellipse data-part="water-ripple" cx="44" cy="222" rx="26" ry="7" fill="none" stroke="#6BB0C8" stroke-width="2"/>
    <ellipse data-part="water-ripple" cx="44" cy="222" rx="15" ry="4" fill="none" stroke="#FFFFFF" stroke-width="1.5" style="animation-delay: 0.45s"/>

    <!-- 双腿稳立浅水 -->
    <g data-part="leg-back">
      <path d="M 149 162 L 157 186 L 154 218" fill="none" stroke="#2B3036" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <g data-part="leg-front">
      <path d="M 131 164 L 136 188 L 128 220" fill="none" stroke="#1E2328" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      ${renderLegFlag(136, 177, flagColor, flagCode, 0.96)}
    </g>

    <!-- 俯身躯干 -->
    <g data-part="body-root">
      <g transform="rotate(-17 136 150)">
        <g data-part="tail">
          <path d="M 194 146 L 236 144 L 235 154 L 190 158 Z" fill="#463A32" stroke="#2A2420" stroke-width="1.2"/>
        </g>
        <path d="M 85 112 C 110 98, 168 102, 204 134 C 214 143, 211 160, 192 169
                 C 162 181, 114 182, 86 164 C 66 151, 66 125, 85 112 Z"
              fill="url(#${uid}-belly)" stroke="#38302B" stroke-width="1.6"/>
        ${pal.showHood ? `
          <path d="M 75 118 C 94 114, 118 122, 128 142 C 118 155, 96 158, 78 148 C 68 141, 68 127, 75 118 Z"
                fill="url(#${uid}-hood)" opacity="${pal.hoodOpacity}"/>
        ` : ''}
        ${renderWingFeatherLayers(pal, uid)}
      </g>

      <!-- 探入水面的可动头颈与铲喙 -->
      <g data-part="neck-head">
        <path d="M 88 134 C 72 138, 56 154, 58 172 C 60 186, 78 192, 92 184
                 C 104 176, 108 155, 104 142 Z"
              fill="${pal.showHood ? `url(#${uid}-hood)` : pal.belly}" stroke="#38302B" stroke-width="1.6"/>
        <path d="M 60 158 C 64 144, 82 138, 94 146 C 84 150, 72 154, 64 164 Z" fill="${pal.crown}"/>
        <path d="M 65 167 C 71 157, 82 153, 92 155" fill="none" stroke="${pal.supercilium}" stroke-width="3" stroke-linecap="round"/>

        <!-- 探入水面的宽扁小黑勺 + 水花 -->
        <g data-part="bill-upper">
          <path d="M 64 181 L 44 216 C 39 223, 49 227, 54 219 L 72 185 Z"
                fill="url(#${uid}-bill)" stroke="#0D0F12" stroke-width="1.2"/>
          <ellipse cx="47" cy="219" rx="6" ry="3.2" fill="#2A3138"/>
        </g>
        <circle cx="34" cy="209" r="2.2" fill="#8FD0E6" opacity="0.85"/>
        <circle cx="58" cy="211" r="1.8" fill="#8FD0E6" opacity="0.75"/>

        <g data-part="eye">
          <circle cx="77" cy="166" r="5.5" fill="#161414"/>
          <circle cx="75.5" cy="164.5" r="1.9" fill="#FFFFFF"/>
          <ellipse data-part="eyelid" cx="77" cy="163" rx="6" ry="6.2" fill="${pal.showHood ? pal.faceHood : pal.crown}"/>
        </g>
      </g>
    </g>
  `;
}

/** 3. 展翅迁飞视图（含关键野外辨识特征：显著白色翼带！） */
function renderFlightGlide(pal: PlumagePalette, uid: string, flagColor: SpoonyFlagColor, flagCode: string | null): string {
  return `
    <!-- 高空顺风流线 -->
    <g data-part="airflow" stroke="rgba(90, 148, 174, 0.42)" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="14 8" fill="none">
      <path d="M 28 54 C 76 46, 130 52, 184 44"/>
      <path d="M 52 198 C 108 190, 168 194, 232 184"/>
    </g>

    <!-- 远侧后翼 -->
    <g data-part="wing-back">
      <path d="M 118 118 C 122 80, 152 46, 198 34 C 194 64, 178 96, 152 122 Z"
            fill="${pal.covertDark}" stroke="#231D1A" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M 134 108 C 154 88, 174 68, 191 49" fill="none" stroke="#FAF8F3" stroke-width="2.6" stroke-linecap="round" opacity="0.85"/>
    </g>

    <!-- 收拢于尾后的双腿与微型脚旗 -->
    <g data-part="leg-front">
      <path d="M 178 144 L 222 155" stroke="#1E2328" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M 176 149 L 216 161" stroke="#2D333A" stroke-width="3.2" stroke-linecap="round"/>
      ${renderLegFlag(206, 154, flagColor, flagCode, 0.78)}
    </g>

    <!-- 流线飞行躯干 -->
    <g data-part="body-root">
      <!-- 展开的扇形尾羽（中央暗色、两侧雪白） -->
      <g data-part="tail">
        <path d="M 184 134 L 234 128 L 232 146 L 182 145 Z" fill="#FAF8F3" stroke="#5A636B" stroke-width="1"/>
        <path d="M 184 136 L 233 134 L 232 141 L 183 142 Z" fill="#3B332E"/>
      </g>

      <path d="M 64 114 C 90 104, 146 108, 190 132 C 194 140, 184 152, 164 156
               C 130 162, 86 154, 62 134 C 55 127, 56 118, 64 114 Z"
            fill="url(#${uid}-belly)" stroke="#38302B" stroke-width="1.5"/>

      ${pal.showHood ? `
        <path d="M 58 118 C 78 110, 102 114, 112 132 C 98 144, 76 144, 60 132 Z"
              fill="url(#${uid}-hood)" opacity="${pal.hoodOpacity}"/>
      ` : ''}

      <!-- 飞行前伸头部与勺喙 -->
      <g data-part="neck-head">
        <ellipse cx="69" cy="116" rx="22" ry="17" fill="${pal.showHood ? `url(#${uid}-hood)` : pal.belly}" stroke="#38302B" stroke-width="1.5"/>
        <path d="M 54 107 C 64 97, 84 99, 89 110 C 78 109, 64 109, 54 107 Z" fill="${pal.crown}"/>
        <path d="M 55 113 C 64 106, 76 106, 85 111" fill="none" stroke="${pal.supercilium}" stroke-width="2.8" stroke-linecap="round"/>
        <g data-part="bill-upper">
          <path d="M 50 117 L 19 122 C 11 123, 11 129, 20 129 C 28 129, 34 126, 51 123 Z"
                fill="url(#${uid}-bill)" stroke="#0D0F12" stroke-width="1.15"/>
          <ellipse cx="19" cy="125.5" rx="4.8" ry="1.9" fill="#5D6975" opacity="0.55"/>
        </g>
        <g data-part="eye">
          <circle cx="66" cy="113" r="4.8" fill="#161414"/>
          <circle cx="64.6" cy="111.5" r="1.7" fill="#FFFFFF"/>
        </g>
      </g>

      <!-- 近侧主翼（极具张力的弧形展翅 + 显著白色翼带 + 分层初级飞羽） -->
      <g data-part="wing-front">
        <path d="M 96 124 C 102 82, 134 40, 192 22 C 198 32, 192 64, 174 96
                 C 158 122, 132 138, 102 138 Z"
              fill="url(#${uid}-wing)" stroke="#231D1A" stroke-width="1.6" stroke-linejoin="round"/>
        <!-- 羽缘层次与飞羽羽轴 -->
        <path d="M 118 118 C 134 92, 158 64, 186 38" fill="none" stroke="${pal.covertEdge}" stroke-width="2.2" opacity="0.8"/>
        <path d="M 124 126 C 148 102, 168 78, 188 52" fill="none" stroke="#FFFFFF" stroke-width="4.2" stroke-linecap="round" opacity="0.94"/>
        <!-- 初级飞羽末端分叉 -->
        <path d="M 176 42 L 195 25 M 172 56 L 191 42 M 166 72 L 184 61" stroke="#1E1916" stroke-width="2.2" stroke-linecap="round"/>
      </g>
    </g>
  `;
}

/** 4. 单腿缩头栖息睡眠视图（真实鸻鹬高潮停歇睡姿） */
function renderRoostSleep(pal: PlumagePalette, uid: string, flagColor: SpoonyFlagColor, flagCode: string | null): string {
  return `
    <ellipse data-part="shadow" cx="132" cy="228" rx="52" ry="8" fill="rgba(40, 62, 74, 0.16)"/>

    <!-- 单腿金鸡独立（另一腿完全收进腹羽保暖） -->
    <g data-part="leg-front">
      <path d="M 134 172 L 136 196 L 130 226" fill="none" stroke="#1E2328" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 130 226 L 114 228 M 130 226 L 128 231 M 130 226 L 140 228" fill="none" stroke="#1E2328" stroke-width="2.7" stroke-linecap="round"/>
      ${renderLegFlag(136, 184, flagColor, flagCode, 1)}
    </g>

    <g data-part="body-root">
      <g data-part="tail">
        <path d="M 192 152 L 228 160 L 225 167 L 188 164 Z" fill="#463A32" stroke="#2A2420" stroke-width="1.2"/>
      </g>

      <!-- 蓬松保暖的圆球状睡姿躯干 -->
      <path d="M 74 128 C 88 100, 164 100, 198 134 C 210 148, 204 168, 184 176
               C 150 188, 102 186, 80 166 C 68 155, 67 140, 74 128 Z"
            fill="url(#${uid}-belly)" stroke="#38302B" stroke-width="1.6"/>

      ${pal.showHood ? `
        <path d="M 74 128 C 94 116, 126 122, 134 146 C 118 162, 92 164, 76 150 Z"
              fill="url(#${uid}-hood)" opacity="${pal.hoodOpacity}"/>
      ` : ''}

      ${renderWingFeatherLayers(pal, uid)}

      <!-- 回转埋进背羽保暖的头与安睡弯月眼 -->
      <g data-part="neck-head">
        <circle cx="112" cy="108" r="24" fill="${pal.showHood ? `url(#${uid}-hood)` : pal.belly}" stroke="#38302B" stroke-width="1.6"/>
        <path d="M 92 98 C 102 82, 126 83, 134 99 C 122 97, 104 97, 92 98 Z" fill="${pal.crown}"/>
        <path d="M 98 104 C 108 97, 120 98, 128 104" fill="none" stroke="${pal.supercilium}" stroke-width="3" stroke-linecap="round"/>
        <!-- 喙尖乖巧埋入背侧肩羽 -->
        <path d="M 129 112 L 154 122 C 158 124, 155 129, 149 127 L 126 118 Z" fill="#1C2025"/>
        <!-- 恬静闭眼弧线 -->
        <path d="M 107 109 Q 114 114 121 109" fill="none" stroke="#1E1A18" stroke-width="2.4" stroke-linecap="round"/>
      </g>

      <!-- 安静呼吸的小呼噜微光点 -->
      <text x="86" y="76" font-family="Georgia, serif" font-style="italic" font-size="13" fill="#5D8499" opacity="0.65">z</text>
      <text x="98" y="64" font-family="Georgia, serif" font-style="italic" font-size="16" fill="#5D8499" opacity="0.45">z</text>
    </g>
  `;
}

/** 5. 正脸特写视图（正面完整展现标志性宽扁勺子喙，用于环志/对话/选角展示） */
function renderPortraitFront(pal: PlumagePalette, uid: string, flagColor: SpoonyFlagColor, flagCode: string | null): string {
  return `
    <!-- 柔和胸肩底座阴影 -->
    <ellipse cx="130" cy="226" rx="58" ry="8" fill="rgba(40, 62, 74, 0.14)"/>

    <!-- 底部露出的双腿与正面脚旗角标 -->
    <g data-part="leg-front">
      <path d="M 112 198 L 110 224 M 148 198 L 150 224" stroke="#1E2328" stroke-width="4.4" stroke-linecap="round"/>
      <path d="M 110 224 L 98 227 M 110 224 L 118 227 M 150 224 L 142 227 M 150 224 L 162 227" stroke="#1E2328" stroke-width="2.6" stroke-linecap="round"/>
      ${renderLegFlag(150, 206, flagColor, flagCode, 0.92)}
    </g>

    <g data-part="body-root">
      <!-- 圆嘟嘟的胸腹与微收双翼肩线 -->
      <path d="M 72 162 C 72 126, 100 108, 130 108 C 160 108, 188 126, 188 162
               C 188 192, 162 206, 130 206 C 98 206, 72 192, 72 162 Z"
            fill="url(#${uid}-belly)" stroke="#38302B" stroke-width="1.6"/>

      <!-- 两侧收拢翼缘 -->
      <path d="M 73 158 C 66 144, 72 122, 88 118 C 84 136, 84 158, 92 178 C 80 174, 75 168, 73 158 Z"
            fill="${pal.covertDark}" stroke="${pal.covertEdge}" stroke-width="1.6"/>
      <path d="M 187 158 C 194 144, 188 122, 172 118 C 176 136, 176 158, 168 178 C 180 174, 185 168, 187 158 Z"
            fill="${pal.covertDark}" stroke="${pal.covertEdge}" stroke-width="1.6"/>

      ${pal.showHood ? `
        <path d="M 88 124 C 102 116, 158 116, 172 124 C 174 144, 156 158, 130 160 C 104 158, 86 144, 88 124 Z"
              fill="url(#${uid}-hood)" opacity="${pal.hoodOpacity}"/>
      ` : ''}
      ${pal.isJuvenile ? `
        <path d="M 88 128 C 106 122, 154 122, 172 128 C 168 148, 150 154, 130 152 C 110 154, 92 148, 88 128 Z"
              fill="${pal.faceHood}" opacity="0.62"/>
      ` : ''}

      <!-- 胸前点状细羽斑 -->
      <g fill="${pal.breastSpeckle}" opacity="0.52">
        <circle cx="102" cy="162" r="2.2"/><circle cx="115" cy="168" r="2.0"/>
        <circle cx="130" cy="170" r="2.1"/><circle cx="145" cy="168" r="2.0"/>
        <circle cx="158" cy="162" r="2.2"/>
      </g>

      <!-- 正面可动头部（微微歪头卖萌 + 双眼自然眨眼 + 宽扁大勺子喙！） -->
      <g data-part="neck-head">
        <ellipse cx="130" cy="96" rx="44" ry="38"
                 fill="${pal.showHood ? `url(#${uid}-hood)` : pal.belly}"
                 stroke="#38302B" stroke-width="1.6"/>
        <!-- 头顶羽冠 -->
        <path d="M 94 82 C 102 56, 158 56, 166 82 C 152 74, 108 74, 94 82 Z" fill="${pal.crown}"/>
        <!-- 对称白眉纹 -->
        <path d="M 94 88 C 102 77, 114 75, 122 80" fill="none" stroke="${pal.supercilium}" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M 166 88 C 158 77, 146 75, 138 80" fill="none" stroke="${pal.supercilium}" stroke-width="3.6" stroke-linecap="round"/>

        <!-- 双眼与同步眨眼 -->
        <g data-part="eye">
          <circle cx="104" cy="96" r="7.2" fill="#151313"/>
          <circle cx="101.8" cy="93.5" r="2.4" fill="#FFFFFF"/>
          <circle cx="106.5" cy="98" r="1.0" fill="#FFFFFF" opacity="0.72"/>
          <ellipse data-part="eyelid" cx="104" cy="92" rx="8" ry="8.2" fill="${pal.showHood ? pal.faceHood : pal.crown}"/>

          <circle cx="156" cy="96" r="7.2" fill="#151313"/>
          <circle cx="153.8" cy="93.5" r="2.4" fill="#FFFFFF"/>
          <circle cx="158.5" cy="98" r="1.0" fill="#FFFFFF" opacity="0.72"/>
          <ellipse data-part="eyelid" cx="156" cy="92" rx="8" ry="8.2" fill="${pal.showHood ? pal.faceHood : pal.crown}"/>
        </g>

        <!-- 全场视觉焦点：正面视角极度清晰的黑色宽铲形勺子喙 -->
        <g data-part="bill-upper">
          <path d="M 123 102 L 137 102 L 140 132
                   C 150 138, 155 152, 148 161
                   C 142 168, 118 168, 112 161
                   C 105 152, 110 138, 120 132 Z"
                fill="url(#${uid}-bill)" stroke="#0A0C0F" stroke-width="1.4" stroke-linejoin="round"/>
          <!-- 鼻孔与中脊高光 -->
          <ellipse cx="127" cy="112" rx="1.4" ry="2.8" fill="#090A0C"/>
          <ellipse cx="133" cy="112" rx="1.4" ry="2.8" fill="#090A0C"/>
          <path d="M 130 107 L 130 144" stroke="#4D5966" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>
          <!-- 铲状扁尖镜面柔光 -->
          <ellipse cx="126" cy="150" rx="10" ry="5.5" transform="rotate(-8 126 150)" fill="#6D7A87" opacity="0.38"/>
        </g>
      </g>
    </g>
  `;
}

/** 渲染独立勺嘴鹬 SVG HTML 字符串（可直接插入任意容器） */
export function renderSpoonyRigHTML(props: SpoonyRigProps = {}): string {
  const view: SpoonyView = props.view ?? 'side_standing';
  const plumage: SpoonyPlumage = props.plumage ?? 'breeding';
  const sex: SpoonySex = props.sex ?? 'female';
  const flagColor: SpoonyFlagColor = props.flagColor ?? null;
  const flagCode: string | null = props.flagCode ?? null;
  const motion: SpoonyMotion = props.motion ?? 'idle';
  const pal = PALETTES[plumage];
  const uid = `sbs${++uidCounter}`;

  // 科学反向性二态：雌鸟略丰满（1.04），雄鸟略轻盈（0.97）
  const dimorphismScale = sex === 'female' ? 1.03 : 0.96;
  const flipTransform = props.flipX ? `translate(260 0) scale(-1 1)` : '';
  const scaleTransform = `translate(130 130) scale(${dimorphismScale}) translate(-130 -130)`;

  let bodySvg = '';
  switch (view) {
    case 'side_standing':
      bodySvg = renderSideStanding(pal, uid, flagColor, flagCode);
      break;
    case 'forage_sweep':
      bodySvg = renderForageSweep(pal, uid, flagColor, flagCode);
      break;
    case 'flight_glide':
      bodySvg = renderFlightGlide(pal, uid, flagColor, flagCode);
      break;
    case 'roost_sleep':
      bodySvg = renderRoostSleep(pal, uid, flagColor, flagCode);
      break;
    case 'portrait_front':
      bodySvg = renderPortraitFront(pal, uid, flagColor, flagCode);
      break;
  }

  const label = escapeXml(
    props.ariaLabel ?? `勺嘴鹬（${view} · ${plumage} · ${sex === 'female' ? '雌鸟' : '雄鸟'}）`,
  );

  return `
    <div class="spoony-rig-wrap" role="img" aria-label="${label}">
      <svg class="spoony-rig-svg view-${view} motion-${motion}" viewBox="0 0 260 248" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${uid}-hood" x1="0%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stop-color="${pal.faceHood}"/>
            <stop offset="100%" stop-color="${pal.faceHoodDeep}"/>
          </linearGradient>
          <linearGradient id="${uid}-belly" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stop-color="${pal.belly}"/>
            <stop offset="72%" stop-color="${pal.belly}"/>
            <stop offset="100%" stop-color="${pal.flankTint}"/>
          </linearGradient>
          <linearGradient id="${uid}-wing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${pal.backBase}"/>
            <stop offset="100%" stop-color="${pal.covertDark}"/>
          </linearGradient>
          <linearGradient id="${uid}-bill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#363E47"/>
            <stop offset="45%" stop-color="#191D22"/>
            <stop offset="100%" stop-color="#0D1013"/>
          </linearGradient>
          <!-- 水彩手绘微毛边滤镜（仅作用于羽片色块，保持眼部高光与脚旗刻字锐利） -->
          <filter id="${uid}-wc" x="-6%" y="-6%" width="112%" height="112%">
            <feTurbulence type="fractalNoise" baseFrequency="0.065" numOctaves="2" seed="7" result="noise"/>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.25" xChannelSelector="R" yChannelSelector="G"/>
          </filter>
        </defs>
        <g transform="${flipTransform} ${scaleTransform}">
          ${bodySvg}
        </g>
        ${props.showAnnotations ? renderAnnotations(view) : ''}
      </svg>
    </div>
  `;
}

/** 工具函数：将语义 pose 映射为默认视图与动作组合（独立辅助映射） */
export function mapPoseToRig(pose?: string): { readonly view: SpoonyView; readonly motion: SpoonyMotion } {
  switch (pose) {
    case 'eat':    return { view: 'forage_sweep', motion: 'sweep' };
    case 'fly':    return { view: 'flight_glide', motion: 'flap' };
    case 'roost':  return { view: 'roost_sleep',  motion: 'idle' };
    case 'dance':  return { view: 'side_standing', motion: 'happy' };
    case 'trapped':return { view: 'portrait_front', motion: 'alert' };
    default:       return { view: 'side_standing', motion: 'idle' };
  }
}
