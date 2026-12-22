import spoonbill from '../../ui-kit/svg/birds/black_faced_spoonbill.svg';

// 同一组画稿用于场景拾取点和故事卡。道具沿同一条滩面基线对齐。
const sketches: Record<string, string> = {
  salt: `<path d="M4 43L35 24 88 34 58 55Z" fill="var(--coast-brine)"/>
    <path d="M17 37L34 9 51 40Q40 46 17 37Z" fill="var(--surface-hi)"/>
    <path d="M43 42L60 17 78 44Q59 51 43 42Z" fill="var(--surface)"/>
    <path d="M33 11L37 33 48 39M60 20L62 39 75 43" stroke="var(--surface-edge)" fill="none"/>`,
  orange: `<path d="M28 55V6H71L65 20 71 35H28Z" fill="var(--coast-bib)"/>
    <path d="M38 25L43 14 48 25M40 21H46M53 14H60M56 15V25" fill="none"/>`,
  boat: `<path d="M5 36Q42 46 87 32L72 52H24Z" fill="var(--coast-hat)"/>
    <path d="M22 38V23H54V38Z" fill="var(--coast-sand)"/>
    <path d="M15 24L25 14H51L60 24Z" fill="var(--accent)"/>
    <path d="M30 28H45V35H30Z" fill="var(--coast-coat)"/>
    <circle cx="68" cy="29" r="7" fill="var(--coast-skin)"/>
    <path d="M57 26L68 16 80 26Z" fill="var(--coast-gold)"/>`,
  sunset: `<circle cx="47" cy="30" r="21" fill="var(--coast-bib)"/>
    <path d="M8 35Q29 30 53 37T88 34L73 52H23Z" fill="var(--coast-water)"/>
    <path d="M30 39H63M38 45H55M47 49H52" stroke="var(--coast-gold)"/>`,
  shell: `<path d="M34 50C-8 32 31 0 47 14C67 4 96 35 56 50Z" fill="var(--worm)"/>
    <path d="M36 46L25 30M41 45L36 20M46 45V17M51 45L58 21M55 46L69 30" stroke="var(--p-paper-hi)" stroke-width="4"/>
    <path d="M34 53L40 46 53 46 59 53Z" fill="var(--sun)"/>`,
  falcon: `<path d="M3 9Q24 8 40 24Q43 14 53 22L58 27 52 28Q68 17 89 21L62 31 49 37 52 50 32 47 40 35 23 29Z" fill="var(--st1-c)"/>
    <path d="M22 21L39 29 47 27 59 28 45 36Z" fill="var(--wing-light)" stroke="none"/>`,
  footprints: `<g fill="var(--nest-deep)" transform="rotate(24 46 30)"><path d="M26 21Q35 13 42 24L38 38H27ZM27 43H39V51H27Z"/>
    <path d="M49 8Q59 1 65 11L62 26H50ZM50 31H62V39H50Z"/></g>`,
  island: `<path d="M6 47Q18 34 34 36Q52 26 84 46Q50 57 6 47Z" fill="var(--t-moss-hi)"/>
    <path d="M17 39L13 26 24 36 29 20 31 38M51 36V9" fill="var(--t-moss)"/>
    <path d="M51 9H78L84 16 78 22H51Z" fill="var(--t-gold-hi)"/>`,
  flag: `<path d="M31 52V7M33 11C51 3 55 22 74 12L70 36C54 41 48 25 33 34Z" fill="var(--p-paper-hi)"/>
    <path d="M44 16V27M50 17L44 22 50 28M56 19V30M56 24H62M62 20V31"/>`,
  grass: `<path d="M20 50Q20 36 8 18Q29 29 32 42L28 5Q43 15 44 45Q50 14 70 9Q55 31 55 47L81 24 65 52Z" fill="var(--grass-deep)"/>
    <path d="M36 50L17 30M51 50L58 23" stroke="var(--sun)"/>`,
  feather: `<path d="M29 44Q23 14 72 5L69 23 59 27 65 28Q54 49 29 44Z" fill="var(--p-paper)"/>
    <path d="M18 54L60 19M37 38L41 25M45 32L55 31"/>`,
  net: `<path d="M12 53V7M78 53V7M13 13Q41 28 78 13V46Q43 57 13 46Z" fill="var(--coast-grain)"/>
    <path d="M13 23L43 51 78 21M13 38L24 48 55 20 78 43M12 45L36 20 65 48 78 38M24 18L56 50 78 29M12 33L28 18" stroke-width="1.4"/>`,
  tower: `<path d="M28 55V22H45V6H66V55Z" fill="var(--st1-c)"/><path d="M51 13H60M51 22H60M51 31H60M34 30H39M34 39H39" stroke="var(--t-sand-hi)" stroke-width="5"/>`,
  box: `<path d="M15 20L43 8 76 19 46 31Z" fill="var(--p-ink-500)"/><path d="M15 20L46 30 76 19V45L46 56 15 47Z" fill="var(--t-sand-lo)"/>
    <path d="M46 30V55M15 20L4 29 33 40 46 30 58 39 86 28 76 19" fill="var(--t-sand-hi)"/>
    <path d="M23 41h1m8 2h1m25 2h1m8-3h1" stroke-width="4"/>`,
};

export function coastalArt(prop?: string): string {
  if (prop === 'spoonbill') return `<img class="coast-spoon" alt="黑脸琵鹭" src="${spoonbill}">`;
  if (!prop || !sketches[prop]) return '';
  return `<svg width="94" height="68" viewBox="0 0 92 62" aria-hidden="true">
    <ellipse cx="46" cy="53" rx="34" ry="5" fill="var(--coast-grain)"/>
    <g stroke="var(--sb-ink)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none">${sketches[prop]}</g>
  </svg>`;
}
