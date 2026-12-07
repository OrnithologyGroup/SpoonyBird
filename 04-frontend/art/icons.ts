/**
 * 04-frontend/art/icons.ts
 * 【独立定制手绘水彩游戏图标库】彻底替代原生 Emoji 与扁平科技图标（零后端依赖）。
 *
 * 视觉工艺（遵循 v0-5_aesthetics.md §4 与 ui-kit/tokens.css v1.0）：
 * - 统一 32×32 画幅，暖墨沾水笔轮廓（#3B322A，1.55px 圆角端头）；
 * - 矿物水彩偏色晕涂（色块微偏移 0.8px 营造手工印章温度），配纸白高光点；
 * - 严禁纯黑与机械几何细线。
 */

export type GameIconName =
  | 'fat'
  | 'health'
  | 'food'
  | 'nav'
  | 'flock'
  | 'trust'
  | 'curiosity'
  | 'map_seal'
  | 'journal_seal'
  | 'forage_ripple'
  | 'banding_flag'
  | 'camp_tent'
  | 'wind_depart'
  | 'tutor_chen'
  | 'insight'
  | 'citation'
  | 'pixel_mode'
  | 'storybook_mode'
  | 'tide_low'
  | 'tide_high'
  | 'silver_feather'
  | 'badge_medal'
  | 'threat_fog'
  | 'lock_wax'
  | 'check_ink'
  | 'close_ink'
  | 'atlas_bird'
  | 'cabin_nest'
  | 'settings_compass';

const INK = '#3B322A';

const ICON_PATHS: Readonly<Record<GameIconName, string>> = {
  // 琥珀色体脂能量油滴
  fat: `
    <path d="M16.8 5.2 C21.8 12.2 24.4 16.5 24.4 20.6 C24.4 25.2 20.8 28.2 16.4 28.2 C12 28.2 8.4 25.2 8.4 20.6 C8.4 16.5 11.4 12.2 16.8 5.2 Z" fill="#F0C46B" opacity="0.92"/>
    <path d="M16 4.4 C20.8 11.4 23.6 15.8 23.6 19.9 C23.6 24.5 20.2 27.5 16 27.5 C11.8 27.5 8.4 24.5 8.4 19.9 C8.4 15.8 11.2 11.4 16 4.4 Z" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M12.4 20.5 C12.4 23.2 14.3 24.7 16.8 24.7" fill="none" stroke="#FFFDF6" stroke-width="1.9" stroke-linecap="round"/>
    <circle cx="13.2" cy="16.4" r="1.3" fill="#FFFDF6"/>
  `,

  // 柔软锈红覆羽（健康状态）
  health: `
    <path d="M25.8 6.5 C18.5 7.4 12 12.5 9.2 19.8 C14.5 22.8 21.5 19.6 25.8 6.5 Z" fill="#D97455" opacity="0.9"/>
    <path d="M25.2 5.8 C17.6 6.8 11.4 11.9 8.8 19.5 C14.6 22.2 21.4 18.8 25.2 5.8 Z" fill="none" stroke="${INK}" stroke-width="1.55" stroke-linejoin="round"/>
    <path d="M6.4 26.2 C10.8 20.8 16.5 14.6 24.5 6.8" fill="none" stroke="${INK}" stroke-width="1.55" stroke-linecap="round"/>
    <path d="M14.2 15.8 L11.5 14.2 M18.6 12.6 L16.2 10.6 M16.4 17.6 L19.4 18.2" stroke="#FFFDF6" stroke-width="1.2" stroke-linecap="round" opacity="0.85"/>
  `,

  // 潮间带小蛤蜊 + 沙蚕（真实食性！）
  food: `
    <path d="M7.8 22.4 C6.8 14.6 11.4 9.2 16.8 9.2 C22.2 9.2 26.2 14.6 25.2 22.4 C21.8 24.8 11.2 24.8 7.8 22.4 Z" fill="#EBCB92"/>
    <path d="M7.2 21.8 C6.2 14 10.8 8.6 16.2 8.6 C21.6 8.6 25.6 14 24.6 21.8 C21.2 24.2 10.6 24.2 7.2 21.8 Z" fill="none" stroke="${INK}" stroke-width="1.55" stroke-linejoin="round"/>
    <path d="M16.2 9.2 L16.2 23.2 M12.2 10.5 L14 23 M20.2 10.5 L18.4 23" stroke="${INK}" stroke-width="1.15" stroke-linecap="round" opacity="0.65"/>
    <path d="M10.5 25.8 C13.5 27.6 18.5 27.6 21.8 25.8" fill="none" stroke="#D06C46" stroke-width="2.1" stroke-linecap="round"/>
  `,

  // 古铜星象候鸟罗盘（导航）
  nav: `
    <circle cx="16.6" cy="16.6" r="10.6" fill="#DCEBF2"/>
    <circle cx="16" cy="16" r="10.6" fill="none" stroke="${INK}" stroke-width="1.55"/>
    <polygon points="16,7.5 19.2,16 16,14.2 12.8,16" fill="#C75D38" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
    <polygon points="16,24.5 19.2,16 16,17.8 12.8,16" fill="#FAF5E8" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
    <circle cx="16" cy="16" r="1.8" fill="${INK}"/>
  `,

  // 鸟群三羽剪影
  flock: `
    <path d="M6 17 C9 12.5 13 12.5 15.5 16.5 C18 12.5 22 12.5 25 17" fill="none" stroke="#2C677A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M10.5 10.5 C12.5 7.8 15 7.8 16.5 10.2 C18 7.8 20.5 7.8 22.5 10.5" fill="none" stroke="${INK}" stroke-width="1.55" stroke-linecap="round"/>
    <path d="M11 23 C13 20.5 15.2 20.5 16.6 22.8 C18 20.5 20.2 20.5 22.2 23" fill="none" stroke="#C75D38" stroke-width="1.55" stroke-linecap="round"/>
  `,

  // 信任暖手羽印
  trust: `
    <path d="M16.5 26 C10.5 22 6.8 18 6.8 13.4 C6.8 9.8 9.6 7.4 12.8 7.4 C14.8 7.4 16 8.6 16.6 10 C17.2 8.6 18.4 7.4 20.4 7.4 C23.6 7.4 26.2 9.8 26.2 13.4 C26.2 18 22.5 22 16.5 26 Z" fill="#E89A7E" opacity="0.85"/>
    <path d="M16 25.4 C10 21.4 6.2 17.4 6.2 12.8 C6.2 9.2 9 6.8 12.2 6.8 C14.2 6.8 15.4 8 16 9.4 C16.6 8 17.8 6.8 19.8 6.8 C23 6.8 25.8 9.2 25.8 12.8 C25.8 17.4 22 21.4 16 25.4 Z" fill="none" stroke="${INK}" stroke-width="1.55" stroke-linejoin="round"/>
  `,

  // 探索放大镜星标
  curiosity: `
    <circle cx="14.6" cy="14.6" r="7.6" fill="#E4EFE8"/>
    <circle cx="14" cy="14" r="7.6" fill="none" stroke="${INK}" stroke-width="1.6"/>
    <path d="M19.8 19.8 L26.2 26.2" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M14 10 L15 13 L18 14 L15 15 L14 18 L13 15 L10 14 L13 13 Z" fill="#D9A94E"/>
  `,

  // 右上印章 ①：卷边羊皮纸迁飞海图 + 罗盘
  map_seal: `
    <path d="M6.5 8.5 L12.5 6.8 L19.8 9.2 L25.8 7.2 L25.8 23.6 L19.8 25.6 L12.5 23.2 L6.5 24.8 Z" fill="#F6E8CC"/>
    <path d="M6 8 L12 6.2 L19.4 8.6 L25.4 6.6 L25.4 23 L19.4 25 L12 22.6 L6 24.4 Z" fill="none" stroke="${INK}" stroke-width="1.55" stroke-linejoin="round"/>
    <path d="M12 6.5 L12 22.5 M19.4 8.8 L19.4 24.8" stroke="${INK}" stroke-width="1.15" opacity="0.55"/>
    <path d="M9.5 19.5 Q 15 13 22 12" fill="none" stroke="#C75D38" stroke-width="1.8" stroke-dasharray="2.5 2" stroke-linecap="round"/>
    <circle cx="22.2" cy="11.8" r="2.2" fill="#C75D38"/>
  `,

  // 右上印章 ②：麻绳装订野外观察手账本（夹着一根小勺红羽）
  journal_seal: `
    <rect x="8.2" y="6.6" width="16.8" height="20.2" rx="2.8" fill="#E6D2AF"/>
    <rect x="7.4" y="5.8" width="16.8" height="20.2" rx="2.8" fill="none" stroke="${INK}" stroke-width="1.6"/>
    <path d="M11.2 6 L11.2 26" stroke="${INK}" stroke-width="1.35"/>
    <path d="M14.5 11.5 H20.8 M14.5 15.2 H20.8 M14.5 18.9 H18.5" stroke="${INK}" stroke-width="1.25" stroke-linecap="round" opacity="0.72"/>
    <!-- 露出的锈红羽毛书签 -->
    <path d="M19.5 6.2 C21.5 2.4 25 2.2 25.8 5.2 C24.6 7 22.2 7.4 19.5 6.2 Z" fill="#C75D38" stroke="${INK}" stroke-width="1.2"/>
  `,

  // 浅水涟漪扫食
  forage_ripple: `
    <ellipse cx="16.4" cy="21.4" rx="10.8" ry="4.4" fill="#B5DCE8" opacity="0.75"/>
    <ellipse cx="16" cy="21" rx="10.8" ry="4.4" fill="none" stroke="#2C677A" stroke-width="1.5"/>
    <ellipse cx="16" cy="21" rx="5.6" ry="2.2" fill="none" stroke="#FFFDF6" stroke-width="1.4"/>
    <path d="M21 6.2 L16.2 18.8 C14.5 20.6 17.5 22.2 18.6 19.8 L24 7.5 Z" fill="${INK}"/>
  `,

  // 倾斜 15° EAAFP 亮绿脚旗
  banding_flag: `
    <path d="M11 6.5 L11 26.5" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M10.5 10.5 L24.5 9.2 C25.6 9.1 26.4 10 26.4 11.1 L26.4 18.2 C26.4 19.3 25.6 20.1 24.5 20 L10.5 18.8 Z" fill="#70DF4E" stroke="#2D7819" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M14.5 14.5 H22" stroke="#16360D" stroke-width="1.7" stroke-linecap="round"/>
  `,

  // Headstarting 极地防风白布围笼
  camp_tent: `
    <path d="M5.5 24.5 L10 12 L22 12 L26.5 24.5 Z" fill="#F8FBFD"/>
    <path d="M10 12 L16 6.8 L22 12" fill="#DCEBF2"/>
    <path d="M5.5 24.5 L10 12 L16 6.8 L22 12 L26.5 24.5 Z" fill="none" stroke="${INK}" stroke-width="1.55" stroke-linejoin="round"/>
    <path d="M13.5 24.5 L13.5 17.5 C13.5 16 18.5 16 18.5 17.5 L18.5 24.5" fill="#7FA4B5" stroke="${INK}" stroke-width="1.35"/>
  `,

  // 顺风起飞青金风纹与飞鸟
  wind_depart: `
    <path d="M5 13 C11 10 17 10 23 13 C25.5 14.2 27 12.2 25.4 10.4" fill="none" stroke="#2C677A" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M7 20 C13 18 19 18 25 21" fill="none" stroke="#D9A94E" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M13 10.2 C15.2 7.2 18.2 7.2 20 9.6" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
  `,

  // 导师老塍圆眼镜徽标
  tutor_chen: `
    <circle cx="11.5" cy="17" r="5" fill="#FBF5E6" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="21.5" cy="17" r="5" fill="#FBF5E6" stroke="${INK}" stroke-width="1.6"/>
    <path d="M16.5 17 H16.6 M5.5 16.5 L6.8 16.8 M26.5 16.5 L25.2 16.8" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M11 8.5 Q16.5 5 22 8.5" fill="none" stroke="#C75D38" stroke-width="2.4" stroke-linecap="round"/>
  `,

  // 鎏金鸟类学知识直觉八角星
  insight: `
    <path d="M16.6 5 L19.2 13.4 L27.6 16 L19.2 18.6 L16.6 27 L14 18.6 L5.6 16 L14 13.4 Z" fill="#F0C667"/>
    <path d="M16 4.4 L18.6 12.8 L27 15.4 L18.6 18 L16 26.4 L13.4 18 L5 15.4 L13.4 12.8 Z" fill="none" stroke="${INK}" stroke-width="1.45" stroke-linejoin="round"/>
    <circle cx="16" cy="15.4" r="2.2" fill="#FFFDF6"/>
  `,

  // 学术脚注标本卡
  citation: `
    <rect x="7" y="6.5" width="18" height="19.5" rx="2.5" fill="#F5EEDB" stroke="${INK}" stroke-width="1.55"/>
    <path d="M11 11.5 H21 M11 15.5 H21 M11 19.5 H17" stroke="${INK}" stroke-width="1.35" stroke-linecap="round"/>
    <circle cx="21.5" cy="21" r="4.2" fill="#DCEBF2" stroke="${INK}" stroke-width="1.4"/>
    <path d="M24.6 24.2 L27.2 26.8" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
  `,

  // Style D 像素小挑战徽标（16-bit 迷你像素块）
  pixel_mode: `
    <rect x="6" y="9" width="20" height="14" rx="2" fill="#2A3044" stroke="${INK}" stroke-width="1.5"/>
    <rect x="10" y="13" width="3" height="6" fill="#F2CA52"/>
    <rect x="8.5" y="14.5" width="6" height="3" fill="#F2CA52"/>
    <rect x="19" y="13.5" width="2.8" height="2.8" fill="#78E663"/>
    <rect x="21.5" y="16.5" width="2.8" height="2.8" fill="#E87A5C"/>
  `,

  // Style E 绘本画笔与树叶
  storybook_mode: `
    <path d="M7.5 23.5 C8.5 13 15 7.5 25 7.2 C24.2 17 18.2 23.8 7.5 23.5 Z" fill="#9BB585" stroke="${INK}" stroke-width="1.55" stroke-linejoin="round"/>
    <path d="M7.8 23.2 C13.5 18 18.5 13.2 24.2 7.8" fill="none" stroke="${INK}" stroke-width="1.35" stroke-linecap="round"/>
  `,

  // 退潮弯月浅滩
  tide_low: `
    <path d="M19 6.5 C14.5 7.2 12 11 12.8 15.2 C13.5 18.6 16.5 20.8 20.5 20.4 C16.2 22.8 10.6 20.4 9.5 15.2 C8.5 10.2 12.6 5.6 19 6.5 Z" fill="#F0C877" stroke="${INK}" stroke-width="1.45" stroke-linejoin="round"/>
    <path d="M6 25.5 Q11 23.5 16 25.5 T26 25.5" fill="none" stroke="#2C677A" stroke-width="1.8" stroke-linecap="round"/>
  `,

  // 涨潮满月浪纹
  tide_high: `
    <circle cx="16.4" cy="12" r="5.6" fill="#F8E2B2" stroke="${INK}" stroke-width="1.45"/>
    <path d="M5 22 Q10.5 18.8 16 22 T27 22" fill="none" stroke="#2C677A" stroke-width="1.9" stroke-linecap="round"/>
    <path d="M7 26.5 Q11.5 24.2 16 26.5 T25 26.5" fill="none" stroke="#6FA8B4" stroke-width="1.6" stroke-linecap="round"/>
  `,

  // 压花银色纪念羽毛（离别结局专属）
  silver_feather: `
    <path d="M24.8 6 C17.5 7.2 11.4 13.5 9.2 21.8 C15 23.6 21.6 19 24.8 6 Z" fill="#DCE5EC" stroke="#5E7382" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M6.8 26.5 C11 21 16.6 14.8 24.2 6.8" fill="none" stroke="#5E7382" stroke-width="1.45" stroke-linecap="round"/>
    <path d="M14 16.2 L12.2 14.5 M18.2 12.8 L16.6 11" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round"/>
  `,

  // 铜釉湿地探索徽章
  badge_medal: `
    <circle cx="16.4" cy="14.4" r="8.2" fill="#EBCB92"/>
    <circle cx="16" cy="14" r="8.2" fill="none" stroke="${INK}" stroke-width="1.55"/>
    <circle cx="16" cy="14" r="5.2" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="2 2"/>
    <path d="M12.5 21.5 L10.5 27.5 L16 25 L21.5 27.5 L19.5 21.5" fill="#C75D38" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
  `,

  // 浓雾偏航警示云
  threat_fog: `
    <path d="M8 18.5 C5.8 18.5 4.8 16.5 6 14.6 C7 13 8.8 12.8 10 13.2 C11.2 9.8 15 8.5 18.5 10.2 C20.8 11.4 21.5 13.4 21.5 13.4 C24.2 13.4 26.2 15.2 26 17.5 C25.8 19.6 23.8 20.2 22 20.2 H9.5" fill="#CFDCE3" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M8 24 H23 M11 27 H20" stroke="#7A8F9C" stroke-width="1.6" stroke-linecap="round"/>
  `,

  // 温润米褐火漆封蜡印（替代金属挂锁）
  lock_wax: `
    <path d="M16 7 C20 6.5 23.8 9.2 24.4 13.5 C25 17.8 22.8 22.4 18.5 24 C14.2 25.6 9.4 23.6 7.8 19.2 C6.2 14.8 8.2 9.4 12.2 7.8 C13.5 7.2 14.8 7.1 16 7 Z" fill="#C98D74" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="16" cy="15.8" r="5.4" fill="none" stroke="#FBF5E6" stroke-width="1.2" opacity="0.85"/>
    <path d="M14 15.8 L16 13.6 L18 15.8 L16 18 Z" fill="#FBF5E6"/>
  `,

  // 暖墨对勾
  check_ink: `
    <path d="M7.5 16.8 L13.4 22.5 L24.8 9.5" fill="none" stroke="#3F7E5C" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  `,

  // 暖墨关闭叉
  close_ink: `
    <path d="M9.5 9.5 L22.5 22.5 M22.5 9.5 L9.5 22.5" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
  `,

  // 图鉴鸟剪影小标
  atlas_bird: `
    <path d="M8 21 C10 14 15 10 22 10.5 C20 14 21 19 16 22 C13 23.5 9.5 23 8 21 Z" fill="#7BA6B4" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M22 11 L26.5 12" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="19.5" cy="12.5" r="1.2" fill="${INK}"/>
  `,

  // 小屋鸟巢小标
  cabin_nest: `
    <path d="M6.5 17 C6.5 22.8 11 25.8 16 25.8 C21 25.8 25.5 22.8 25.5 17 Z" fill="#D5B889" stroke="${INK}" stroke-width="1.55" stroke-linejoin="round"/>
    <ellipse cx="13.2" cy="15.2" rx="2.6" ry="3.2" fill="#F7F0DE" stroke="${INK}" stroke-width="1.3"/>
    <ellipse cx="18.6" cy="15.2" rx="2.6" ry="3.2" fill="#E8DFC8" stroke="${INK}" stroke-width="1.3"/>
  `,

  // 齿轮/工坊黄铜卡尺小标
  settings_compass: `
    <circle cx="16" cy="16" r="4.2" fill="#EBCB92" stroke="${INK}" stroke-width="1.55"/>
    <path d="M16 6.5 V10 M16 22 V25.5 M6.5 16 H10 M22 16 H25.5 M9.3 9.3 L11.8 11.8 M20.2 20.2 L22.7 22.7 M22.7 9.3 L20.2 11.8 M11.8 20.2 L9.3 22.7"
          stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
  `,
};

/** 渲染定制手绘水彩 SVG 图标（零 Emoji、零外部字体图标依赖） */
export function renderIcon(name: GameIconName, size = 20, className = ''): string {
  const body = ICON_PATHS[name];
  return `<svg class="game-ico ${className}" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true" focusable="false">${body}</svg>`;
}
