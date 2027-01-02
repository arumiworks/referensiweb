/**
 * Paper game pictures for the five open priority-1 tasks.
 * node scripts/paper-games.mjs <escape|grid|ladder|match|memory> <file.webp>
 */
import { pathToFileURL } from 'node:url'
import { C, confetti, E, kid, P, picture } from './paper-kit.mjs'

const TEAM = ['#6929C4', '#BA4E00', '#007D79', '#D02670']
const TEAM_DARK = ['#51209B', '#8F3C00', '#005E5B', '#A31C57']

const blob = (fill) => `<path d="M180 240Q800 50 1420 240 1550 620 1390 940 800 1100 210 940 50 620 180 240Z" fill="${fill}" opacity=".55"/>`

const mark = (kind, x, y, fill) => {
  if (kind === 0) return C(x, y, 20, fill)
  if (kind === 1) return `<rect x="${x - 18}" y="${y - 18}" width="36" height="36" rx="4" fill="${fill}" filter="url(#p)"/>`
  if (kind === 2) return P(`M${x} ${y - 22} ${x + 22} ${y + 16} H${x - 22}Z`, fill)
  return P(`M${x} ${y - 24} ${x + 24} ${y} ${x} ${y + 24} ${x - 24} ${y}Z`, fill)
}

const lock = (x, y, kind, open) => {
  const c = TEAM[kind],
    d = TEAM_DARK[kind]
  const shackle = open
    ? `<path d="M${x - 32} ${y - 6} V${y - 72} Q${x - 32} ${y - 112} ${x + 10} ${y - 116} Q${x + 54} ${y - 110} ${x + 48} ${y - 64}" fill="none" stroke="${d}" stroke-width="20" stroke-linecap="round" filter="url(#p)"/>` +
      `<path d="M${x - 32} ${y - 6} V${y - 72} Q${x - 32} ${y - 112} ${x + 10} ${y - 116} Q${x + 54} ${y - 110} ${x + 48} ${y - 64}" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round"/>`
    : `<path d="M${x - 32} ${y - 6} V${y - 66} Q${x} ${y - 112} ${x + 32} ${y - 66} V${y - 6}" fill="none" stroke="${d}" stroke-width="20" stroke-linecap="round" filter="url(#p)"/>` +
      `<path d="M${x - 32} ${y - 6} V${y - 66} Q${x} ${y - 112} ${x + 32} ${y - 66} V${y - 6}" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round"/>`
  return (
    shackle +
    `<rect x="${x - 54}" y="${y - 14}" width="108" height="100" rx="16" fill="${d}" filter="url(#p)"/>` +
    `<rect x="${x - 46}" y="${y - 6}" width="92" height="84" rx="12" fill="${c}"/>` +
    `<rect x="${x - 46}" y="${y - 6}" width="92" height="24" rx="10" fill="#fff" opacity=".16"/>` +
    mark(kind, x, y + 36, '#FFF7EA')
  )
}

export const barn = picture(
  '#FFE0D4',
  blob('#FFD0BF'),
  P('M400 1000 H478 V800 H400Z', '#8A5A32') +
    P('M1122 1000 H1200 V800 H1122Z', '#8A5A32') +
    P('M330 400 H1270 V860 H330Z', '#C48A4A') +
    P('M330 400 H1270 V468 H330Z', '#8A5A32') +
    P('M270 400 L800 168 L1330 400 Z', '#8F4A28') +
    P('M318 400 L800 200 L1282 400 Z', '#C46A3A') +
    P('M430 500 H790 V840 H430Z', '#E0B56A') +
    P('M818 500 H1178 V840 H818Z', '#E0B56A') +
    P('M790 500 H826 V840 H790Z', '#FFC233') +
    P('M800 508 H818 V832 H800Z', '#FFE08A') +
    P('M454 536 H770 V804 H454Z', '#C48A4A') +
    P('M838 536 H1154 V804 H838Z', '#C48A4A') +
    lock(560, 640, 0, true) +
    lock(740, 640, 1, false) +
    lock(920, 640, 2, false) +
    lock(1100, 640, 3, false),
  confetti([
    ['#FFC233', 0, 420, 230, 2.2],
    ['#8B6CF0', 1, 1200, 250, 2.1, 16],
    ['#2BB3A3', 2, 1260, 400, 2.3, -12],
    ['#FF7A59', 3, 360, 380, 2.0, 10],
  ]),
)

const tile = (x, y, s) =>
  `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="18" fill="#E8C98A" filter="url(#p)"/>` +
  `<rect x="${x + 10}" y="${y + 10}" width="${s - 20}" height="${s - 20}" rx="12" fill="#F3D7A0"/>`

const violet = (x, y, r = 50) => C(x, y, r, '#51209B') + C(x, y - 4, r - 10, '#6929C4') + C(x - 12, y - 14, 11, '#8B6CF0')
const orangeSq = (x, y, s = 82) =>
  `<rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" rx="10" fill="#8F3C00" filter="url(#p)"/>` +
  `<rect x="${x - s / 2 + 8}" y="${y - s / 2 + 8}" width="${s - 16}" height="${s - 16}" rx="8" fill="#BA4E00"/>`

const mitten = (x, y, rot) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})">` +
  `<path d="M36 150 Q70 70 28 8" fill="none" stroke="#A86B43" stroke-width="58" stroke-linecap="round" filter="url(#p)"/>` +
  `<path d="M36 150 Q70 70 28 8" fill="none" stroke="#C98A5B" stroke-width="42" stroke-linecap="round"/>` +
  C(0, 0, 62, '#A86B43') +
  C(-4, -6, 54, '#C98A5B') +
  C(52, -34, 24, '#C98A5B') +
  `</g>`

export const grid = picture(
  '#FFE0D4',
  blob('#FFD0BF'),
  `<g transform="translate(800 640) rotate(-10) translate(-800 -640)">` +
    P('M430 270 H1170 V1010 H430Z', '#A9783F') +
    [0, 1, 2].flatMap((row) => [0, 1, 2].map((col) => tile(470 + col * 230, 310 + row * 230, 200))).join('') +
    violet(570, 410) +
    violet(800, 640) +
    orangeSq(1030, 410) +
    orangeSq(570, 870) +
    violet(1030, 870) +
    `</g>` +
    mitten(1128, 868, -22),
  confetti([
    ['#FFC233', 0, 350, 240, 2.2],
    ['#8B6CF0', 1, 1250, 220, 2.1, 18],
    ['#2BB3A3', 2, 1290, 390, 2.2, -10],
    ['#FF7A59', 3, 330, 420, 1.9, 8],
  ]),
)

const STEP = ['#8B6CF0', '#FF7A59', '#2BB3A3', '#FFC233', '#4AA8FF', '#7AC74F', '#FF8FB1']
const STEP_DARK = ['#6A4BC4', '#D45A3C', '#1E8A7C', '#D49A18', '#2A7ED0', '#5A9A32', '#D46A8C']

const stair = (i, x, y, w) =>
  P(`M${x} ${y} H${x + w} V${y + 92} H${x}Z`, STEP_DARK[i]) +
  P(`M${x} ${y} H${x + w} V${y + 26} H${x}Z`, STEP[i]) +
  `<rect x="${x + 8}" y="${y + 4}" width="${w - 16}" height="12" rx="4" fill="#fff" opacity=".18"/>`

const climb = (k) =>
  `<g stroke-linecap="round" fill="none" filter="url(#p)"><path d="M-70-250Q-118-200-124-140" stroke="${k[0]}" stroke-width="40"/><path d="M-70-250Q-90-226-100-204" stroke="${k[2]}" stroke-width="50"/></g>` +
  C(-126, -122, 27, k[0]) +
  `<g stroke-linecap="round" fill="none" filter="url(#p)"><path d="M70-250Q120-220 138-168" stroke="${k[0]}" stroke-width="40"/><path d="M70-250Q92-230 104-210" stroke="${k[2]}" stroke-width="50"/></g>` +
  C(142, -156, 27, k[0])

export const ladder = picture(
  '#FFE0D4',
  blob('#FFD0BF'),
  P(
    'M210 1072 L210 980 L340 980 L340 868 L470 868 L470 756 L560 756 L560 644 L860 644 L860 532 L990 532 L990 420 L1120 420 L1120 308 L1400 308 L1400 400 L1120 400 L1120 512 L990 512 L990 624 L860 624 L860 736 L560 736 L560 848 L470 848 L470 960 L340 960 L340 1072 Z',
    '#8A5A32',
  ) +
    stair(0, 210, 980, 280) +
    stair(1, 340, 868, 280) +
    stair(2, 470, 756, 280) +
    stair(3, 560, 644, 400) +
    stair(4, 860, 532, 280) +
    stair(5, 990, 420, 280) +
    stair(6, 1120, 308, 280) +
    `<path d="M910 644 V492" stroke="#8A5A3B" stroke-width="12" stroke-linecap="round" filter="url(#p)"/>` +
    P('M918 492 L1004 524 L918 556 Z', '#E5484D') +
    kid('togar', 700, 644, 0.78, -14, false, climb, -28) +
    P('M1188 188 Q1166 188 1166 214 V246 Q1166 272 1194 272 H1326 Q1354 272 1354 246 V214 Q1354 188 1332 188 Z', '#D49A18') +
    P('M1202 198 Q1188 198 1188 216 V242 Q1188 260 1206 260 H1314 Q1332 260 1332 242 V216 Q1332 198 1318 198 Z', '#FFC233') +
    `<path d="M1166 214 Q1124 214 1124 242 Q1124 270 1166 264" fill="none" stroke="#D49A18" stroke-width="14" stroke-linecap="round" filter="url(#p)"/>` +
    `<path d="M1354 214 Q1396 214 1396 242 Q1396 270 1354 264" fill="none" stroke="#D49A18" stroke-width="14" stroke-linecap="round" filter="url(#p)"/>` +
    P('M1236 272 H1284 V290 H1236Z', '#D49A18') +
    P('M1216 290 H1304 V308 H1216Z', '#C48A12'),
  confetti([
    ['#FFC233', 0, 400, 260, 2.2],
    ['#8B6CF0', 1, 480, 180, 2.1, 14],
    ['#2BB3A3', 2, 340, 340, 2.2, -12],
    ['#4AA8FF', 3, 430, 140, 1.9],
  ]),
)

const hen = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})">` +
  E(-8, 18, 78, 58, '#A85A32') +
  E(-4, 10, 70, 52, '#C46A3A') +
  E(18, 8, 28, 22, '#A85A32') +
  C(62, -42, 34, '#C46A3A') +
  P('M48 -78 Q62 -118 86 -80 Q74 -64 52 -68Z', '#E5484D') +
  P('M42 -70 Q50 -96 64 -72Z', '#C62F3B') +
  P('M90 -44 L124 -36 L90 -26 Z', '#FFC233') +
  C(72, -50, 6, '#2B1D1A') +
  P('M-78 8 Q-128 -18 -112 28 Q-92 42 -70 22Z', '#8F4A28') +
  P('M-70 28 Q-118 48 -96 70 Q-78 62 -62 40Z', '#A85A32') +
  P('M-20 62 L-28 92 L-8 92 L-4 64Z', '#E0B56A') +
  P('M16 64 L12 94 L32 94 L28 64Z', '#E0B56A') +
  `</g>`

const chick = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})">` +
  E(0, 16, 52, 44, '#E0B020') +
  C(0, 8, 46, '#FFC233') +
  C(30, -28, 28, '#FFC233') +
  P('M52 -30 L80 -22 L52 -14 Z', '#FF7A59') +
  C(38, -34, 5, '#2B1D1A') +
  E(8, 10, 18, 14, '#E0B020') +
  P('M-10 52 L-16 78 L2 78 L4 54Z', '#E0B56A') +
  P('M16 54 L14 80 L32 80 L28 54Z', '#E0B56A') +
  `</g>`

const leftPiece = 'M270 330 H700 V430 A70 70 0 0 1 700 570 V870 H270 Q236 870 236 836 V364 Q236 330 270 330Z'
const rightPiece = 'M860 330 H1330 Q1364 330 1364 364 V836 Q1364 870 1330 870 H860 V570 A70 70 0 0 0 860 430 Z'

export const match = picture(
  '#D7F0E3',
  blob('#C5E6D4'),
  `<g transform="translate(28 -8) rotate(-5 500 600)">` +
    P(leftPiece, '#D9B57A') +
    P('M292 352 H688 V848 H292Z', '#FFF7EA') +
    hen(500, 620, 1.28) +
    `</g>` +
    `<g transform="translate(-28 8) rotate(5 1100 600)">` +
    P(rightPiece, '#D9B57A') +
    P('M912 352 H1342 V848 H912Z', '#FFF7EA') +
    chick(1120, 640, 1.42) +
    `</g>`,
  confetti([
    ['#FFC233', 0, 800, 230, 2.2],
    ['#FF7A59', 1, 740, 170, 2.0, 16],
    ['#2BB3A3', 2, 870, 180, 2.2, -10],
    ['#8B6CF0', 3, 810, 120, 1.9],
  ]),
)

const hibiscus = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})">` +
  [0, 72, 144, 216, 288].map((a) => `<g transform="rotate(${a})">${E(0, -36, 20, 38, '#C43A36')}${E(2, -36, 13, 28, '#E25A52')}</g>`).join('') +
  C(0, 0, 15, '#FFC233') +
  P('M0 -2 Q8 -28 4 -46', '#E0B020') +
  `<path d="M0-2 Q10-30 2-48" fill="none" stroke="#E0B020" stroke-width="6" stroke-linecap="round"/>` +
  C(2, -50, 6, '#FFC233') +
  `</g>`

const cardBack = (x, y, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})">` +
  `<rect x="-108" y="-148" width="216" height="296" rx="22" fill="#1E8A7C" filter="url(#p)"/>` +
  `<rect x="-94" y="-134" width="188" height="268" rx="16" fill="#2BB3A3"/>` +
  P('M0-44 44 0 0 44-44 0Z', '#FFF7EA') +
  `</g>`

const cardFace = (x, y, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})">` +
  `<rect x="-108" y="-148" width="216" height="296" rx="22" fill="#E8D2A8" filter="url(#p)"/>` +
  `<rect x="-94" y="-134" width="188" height="268" rx="16" fill="#FFF7EA"/>` +
  hibiscus(0, 10, 1.12) +
  `</g>`

export const memory = picture(
  '#D7F0E3',
  blob('#C5E6D4'),
  cardBack(420, 450, -3) + cardBack(1180, 450, 3) + cardBack(420, 830, -2) + cardBack(1180, 830, 2) + cardFace(748, 368, -16) + cardFace(852, 792, 16),
  confetti([
    ['#FFC233', 0, 800, 150, 2.1],
    ['#FF7A59', 1, 680, 120, 2.0, 14],
    ['#8B6CF0', 2, 920, 120, 2.1, -12],
    ['#4AA8FF', 3, 800, 78, 1.8],
  ]),
)

const made = { escape: barn, grid, ladder, match, memory }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [name, to] = process.argv.slice(2)
  if (!made[name] || !to) throw new Error(`node scripts/paper-games.mjs <${Object.keys(made).join('|')}> <file.webp>`)
  const sharp = (await import('sharp')).default
  await sharp(Buffer.from(made[name]), { density: 72 }).webp({ quality: 90 }).toFile(to)
}
