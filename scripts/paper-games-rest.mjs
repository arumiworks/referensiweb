/**
 * Paper game pictures for the remaining priority-1 tasks, drawn with the helpers in paper-kit.mjs.
 * node scripts/paper-games-rest.mjs <model|order|reveal|secret|snakes|spot|unscramble|wordsearch> <file.webp> [1|2|3]
 */
import { pathToFileURL } from 'node:url'
import { C, confetti, P, picture } from './paper-kit.mjs'

const INK = '#2B1D1A'
const back = (fill) => `<path d="M230 190Q820 60 1390 220 1520 640 1380 1010 800 1130 210 1000 90 560 230 190Z" fill="${fill}" opacity=".58"/>`
const tile = (x, y, s, fill, r = 16) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${r}" fill="${fill}" filter="url(#p)"/>`
const bar = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}"/>`
const stroke = (d, color, w) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" filter="url(#p)"/>`

const letter = (ch, fill = INK) =>
  ({
    B: `<path fill="${fill}" fill-rule="evenodd" d="M18 14h46q28 0 28 26 0 18-16 24 22 6 22 28 0 30-32 30H18V14zm28 22h16q12 0 12 12t-12 12H46V36zm0 42h18q14 0 14 14t-14 14H46V78z"/>`,
    U: `<path fill="${fill}" d="M22 14h28v70q0 26 22 26t22-26V14h28v72q0 48-50 48T22 86V14z"/>`,
    K: `<path fill="${fill}" d="M20 14h28v46l40-46h32L70 62l52 60H88L48 74v48H20V14z"/>`,
  })[ch]

const woodTile = (x, y, s, rot, ch) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})">${P(`M${-s / 2} ${-s / 2}h${s}q10 0 10 10v${s - 20}q0 10-10 10h${-s}q-10 0-10-10v${-(s - 20)}q0-10 10-10z`, '#D9AD6B')}${P(`M${-s / 2 + 12} ${-s / 2 + 12}h${s - 24}v${s - 24}h${-(s - 24)}z`, '#F0D09A')}<g transform="translate(${-s / 2} ${-s / 2}) scale(${s / 140})">${letter(ch)}</g></g>`

const fish = (x, y, s, r) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${P('M-78 0C-70-42-10-56 36-36 78-18 92 0 78 22 50 48-20 52-70 28-86 16-86-12-78 0Z', '#FF7A59')}${P('M-74 0-118-34-104 0-118 34Z', '#E25A3C')}${P('M8-28q28-8 40 10-22 8-40-10z', '#FFD0BF')}${C(42, -8, 8, INK)}</g>`

const glass = (x, y, r, ring) =>
  `<g transform="translate(${x} ${y})"><circle cx="0" cy="0" r="${r}" fill="none" stroke="${ring}" stroke-width="34" filter="url(#p)"/>${P(`M${r * 0.58} ${r * 0.58}l${r * 0.78} ${r * 0.78}q20 20 0 40t-40 0l${-r * 0.78}-${r * 0.78}z`, ring)}</g>`

const peg = (x, y) => P(`M${x - 12} ${y}h24v62h-24z`, '#C4924A') + P(`M${x - 20} ${y + 10}h40v18h-40z`, '#E2B56A')

const dayCard = (kind) => {
  const sky = { rise: '#FFD0BF', high: '#A9D5FF', set: '#FFB199', night: '#6B4FD0' }[kind]
  const scene =
    kind === 'rise'
      ? P('M-100 78h200v52h-200z', '#7AC74F') + C(0, 70, 50, '#FF7A59') + P('M-100 78h200v16h-200z', '#5FAE3B')
      : kind === 'high'
        ? C(0, -18, 56, '#FFC233') + P('M-100 86h200v44h-200z', '#7AC74F')
        : kind === 'set'
          ? P('M-100 78h200v52h-200z', '#E25A3C') + C(0, 78, 50, '#FF7A59') + P('M-100 96h200v34h-200z', '#8A5A3B')
          : C(22, -16, 42, '#FFF7EA') + C(38, -26, 30, '#6B4FD0') + C(-46, -40, 9, '#FFF7EA') + C(-10, -58, 7, '#FFF7EA') + C(52, -54, 8, '#FFF7EA')
  return `${P('M-118 -150h236v300h-236z', '#FFF7EA')}${P('M-102 -134h204v214h-204z', sky)}${scene}`
}

const volcanoScene = (x, y, w, h) =>
  P(`M${x} ${y}h${w}v${h}h${-w}z`, '#A9D5FF') +
  P(`M${x} ${y + h * 0.48}h${w}v${h * 0.52}h${-w}z`, '#7AC74F') +
  P(`M${x} ${y + h * 0.58}h${w}v${h * 0.1}h${-w}z`, '#5FAE3B') +
  P(`M${x} ${y + h * 0.7}h${w}v${h * 0.1}h${-w}z`, '#4E9A2B') +
  P(`M${x} ${y + h * 0.82}h${w}v${h * 0.18}h${-w}z`, '#3E7F22') +
  P(`M${x + w * 0.22} ${y + h * 0.78}L${x + w * 0.5} ${y + h * 0.16}L${x + w * 0.78} ${y + h * 0.78}Z`, '#8A5A3B') +
  P(`M${x + w * 0.4} ${y + h * 0.34}L${x + w * 0.5} ${y + h * 0.16}L${x + w * 0.6} ${y + h * 0.34}Z`, '#FF7A59')

const pip = (x, y, r = 15) => C(x, y, r, INK)

const shift = (n, body) => (n === 1 ? body : `<g transform="translate(${n === 2 ? -16 : 14} ${n === 2 ? 8 : -10})">${body}</g>`)

export const model = (v = 1) =>
  picture(
    '#CFE8FF',
    back('#B7DBF8'),
    shift(
      v,
      P('M610 910h380l-46 96H656z', '#C4924A') +
        P('M690 868h220v52H690z', '#E2B56A') +
        C(800, 560, 300, '#4AA8FF') +
        P('M560 470q70-50 150-8 50-80 140-18 20 90-40 130-100 16-170-28-80 36-80-76z', '#7AC74F') +
        P('M900 640q80-16 120 40-30 70-100 78-54-24-20-118z', '#5FAE3B') +
        P('M800 560L1100 560A300 300 0 0 1 800 860Z', '#8A5A3B') +
        P('M800 560L1070 560A270 270 0 0 1 800 830Z', '#FF7A59') +
        P('M800 560L980 560A180 180 0 0 1 800 740Z', '#FFC233') +
        P('M800 560L896 560A96 96 0 0 1 800 656Z', '#FFF7EA') +
        stroke('M500 700Q430 430 620 250Q820 140 1040 280Q1180 430 1120 700', '#1F8F82', 34) +
        stroke('M500 700Q430 430 620 250Q820 140 1040 280Q1180 430 1120 700', '#7ED4C8', 16) +
        stroke('M980 700 1128 812', '#2BB3A3', 12) +
        C(1148, 828, 26, '#2BB3A3') +
        stroke('M900 760 1048 900', '#8B6CF0', 12) +
        C(1068, 916, 26, '#8B6CF0'),
    ),
    confetti([
      ['#FFC233', 0, 430, 230, 2.2],
      ['#FF7A59', 1, 1180, 250, 2.1, 16],
      ['#2BB3A3', 2, 390, 520, 2.3, -12],
      ['#8B6CF0', 3, 1240, 560, 2.0, 10],
    ]),
  )

export const order = (v = 1) =>
  picture(
    '#E4E0FF',
    back('#D4CDFB'),
    shift(
      v,
      stroke('M200 300Q800 250 1400 300', '#C4924A', 20) +
        `<g transform="translate(400 448)">${dayCard('rise')}</g>` +
        `<g transform="translate(640 436)">${dayCard('high')}</g>` +
        `<g transform="translate(880 436)">${dayCard('set')}</g>` +
        peg(400, 268) +
        peg(640, 258) +
        peg(880, 258) +
        peg(1120, 268) +
        `<g transform="translate(1168 448) rotate(8)">${dayCard('night')}</g>` +
        P('M1248 620q86-8 102 54 2 72-60 90-88 4-104-58 12-62 62-86z', '#E0AC7E') +
        P('M1210 676q32-44 70-18 8 36-20 56-50 8-62-24z', '#E0AC7E'),
    ),
    confetti([
      ['#FFC233', 0, 540, 190, 2.1],
      ['#FF7A59', 1, 760, 170, 2.0, 18],
      ['#2BB3A3', 2, 980, 196, 2.2, -10],
      ['#4AA8FF', 3, 1200, 180, 1.9, 8],
    ]),
  )

const revealTiles = [
  [0, 0, '#6929C4'],
  [1, 0, '#BA4E00'],
  [2, 0, '#007D79'],
  [3, 0, '#D02670'],
  [0, 1, '#BA4E00'],
  [1, 1, '#007D79'],
  [2, 1, '#D02670'],
  [3, 1, '#6929C4'],
  [0, 2, '#007D79'],
  [1, 2, '#D02670'],
  [2, 2, '#6929C4'],
  [3, 2, '#BA4E00'],
]
/** Five gone on the sides and terraces. The peak stays covered until the peeling tile lifts. */
const gone = new Set(['0,0', '3,0', '0,1', '0,2', '3,2'])
const peeling = '1,0'

export const reveal = (v = 1) => {
  const x0 = 360,
    y0 = 250,
    s = 220,
    gap = 8
  const tiles = revealTiles
    .map(([c, r, fill]) => {
      const key = `${c},${r}`,
        x = x0 + c * (s + gap),
        y = y0 + r * (s + gap)
      if (gone.has(key)) return ''
      if (key === peeling) return `<g transform="translate(${x} ${y + s}) rotate(-32)">${tile(0, -s, s, fill, 12)}</g>`
      return tile(x, y, s, fill, 12)
    })
    .join('')
  return picture(
    '#FFE0D4',
    back('#FFD0BF'),
    shift(
      v,
      P(`M${x0 - 28} ${y0 - 28}h${4 * s + 3 * gap + 56}v${3 * s + 2 * gap + 56}h${-(4 * s + 3 * gap + 56)}z`, '#FFF7EA') +
        volcanoScene(x0, y0, 4 * s + 3 * gap, 3 * s + 2 * gap) +
        tiles,
    ),
    confetti([
      ['#FFC233', 0, 300, 200, 2.1],
      ['#4AA8FF', 1, 1280, 220, 2.0, 14],
      ['#2BB3A3', 2, 280, 980, 2.2, -8],
      ['#8B6CF0', 3, 1300, 960, 1.9],
    ]),
  )
}

const cupboardDoor = (x, y, w, h, open, inside) => {
  const leaf = (dx, fill) =>
    P(`M${dx} 0h${w}v${h}h${-w}z`, fill) + P(`M${dx + 16} 16h${w - 32}v${h - 32}h${-(w - 32)}z`, '#B39AE8') + C(dx + w - 34, h / 2, 13, '#FFC233')
  if (!open) return `<g transform="translate(${x} ${y})">${leaf(0, '#C9B6F2')}</g>`
  return (
    `<g transform="translate(${x} ${y})">` +
    P(`M0 0h${w}v${h}h${-w}z`, '#7A5CC8') +
    (inside === 'green' ? tile(36, 150, w - 72, '#7AC74F', 18) : tile(36, 150, w - 72, '#FFC233', 18)) +
    `<g transform="translate(-18 0) scale(.36 1)">${leaf(0, '#D7C6F6')}</g></g>`
  )
}

export const secret = (v = 1) =>
  picture(
    '#FFEFC2',
    back('#FFE4A0'),
    shift(
      v,
      P('M250 300h1100v600H250z', '#E2B56A') +
        P('M280 330h1040v540H280z', '#D9C8F8') +
        cupboardDoor(310, 370, 180, 460, true, 'green') +
        cupboardDoor(520, 370, 180, 460, false) +
        cupboardDoor(730, 370, 180, 460, false) +
        cupboardDoor(940, 370, 180, 460, true, 'yellow') +
        cupboardDoor(1150, 370, 180, 460, false) +
        `<g transform="translate(820 560) rotate(-16)">${C(0, 0, 58, '#C9A227')}${C(0, 0, 28, '#FFEFC2')}${P('M46 -18h168v36H46z', '#C9A227')}${P('M168 18h30v40h-30z', '#A7841A')}${P('M198 18h30v24h-30z', '#A7841A')}</g>`,
    ),
    confetti([
      ['#FFC233', 0, 300, 220, 2.1],
      ['#FF7A59', 1, 1280, 240, 2.0, 16],
      ['#2BB3A3', 2, 280, 980, 2.2, -12],
      ['#8B6CF0', 3, 1300, 960, 1.9, 8],
    ]),
  )

export const snakes = (v = 1) => {
  const tiles = [
    [250, 860],
    [390, 750],
    [530, 640],
    [670, 530],
    [810, 420],
    [950, 310],
    [1090, 200],
    [1230, 90],
  ]
  return picture(
    '#FFE0D4',
    back('#FFD0BF'),
    shift(
      v,
      tiles.map(([x, y], i) => tile(x, y, 108, i % 2 ? '#FFE8C8' : '#FFF7EA', 16)).join('') +
        stroke('M470 980 860 430', '#C4924A', 16) +
        stroke('M560 1000 950 450', '#C4924A', 16) +
        P('M500 920h170v20H500z', '#8A5A3B') +
        P('M560 840h170v20H560z', '#8A5A3B') +
        P('M620 760h170v20H620z', '#8A5A3B') +
        P('M680 680h170v20H680z', '#8A5A3B') +
        P('M740 600h170v20H740z', '#8A5A3B') +
        stroke('M1310 130Q1120 280 980 430 820 600 620 760 430 900 300 920', '#5FAE3B', 44) +
        stroke('M1310 130Q1120 280 980 430 820 600 620 760 430 900 300 920', '#7AC74F', 28) +
        C(1326, 118, 42, '#7AC74F') +
        C(1340, 106, 8, INK) +
        `<path d="M1352 126q14 10 2 20" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>` +
        `<g transform="translate(1040 980) rotate(-16)">
          ${P('M-100 -78h200v156h-200z', '#FFF7EA')}
          ${P('M100 -78l56 -44v156l-56 44z', '#F0E2C8')}
          ${P('M-100 -78l56 -44h200l-56 44z', '#F7EBD4')}
          ${pip(0, 0, 18)}
          ${pip(128, -86, 14)}${pip(142, -48, 14)}
          ${pip(-36, -108, 13)}${pip(0, -122, 13)}${pip(36, -136, 13)}
        </g>`,
    ),
    confetti([
      ['#FFC233', 0, 300, 240, 2.2],
      ['#FF7A59', 1, 420, 200, 2.0, 18],
      ['#4AA8FF', 2, 1380, 260, 2.1, -10],
      ['#8B6CF0', 3, 300, 980, 1.9],
    ]),
  )
}

const spotCard = (x, y, wrong) =>
  `<g transform="translate(${x} ${y})">${P('M-180 -160h360v320h-360z', '#FFF7EA')}${
    wrong
      ? P('M-168 92h336v22h-336z', '#8A5A3B') +
        P('M-70 78q70-86 160-10 10 54-40 78-90 8-120-68z', '#E2B56A') +
        P('M-50 86q50-40 110-8', '#C4924A') +
        fish(8, 48, 0.92, -10)
      : P('M-160 10h320v130h-320z', '#4AA8FF') + P('M-160 48h320v92h-320z', '#2E86E0') + fish(0, 36, 1, -8)
  }</g>`

export const spot = (v = 1) =>
  picture(
    '#D7F0E3',
    back('#C3E6D4'),
    shift(v, spotCard(500, 400, false) + spotCard(920, 400, false) + spotCard(500, 780, false) + spotCard(920, 780, true) + glass(1048, 820, 118, '#FF7A59')),
    confetti([
      ['#FFC233', 0, 300, 220, 2.1],
      ['#4AA8FF', 1, 1280, 240, 2.0, 14],
      ['#2BB3A3', 2, 280, 980, 2.2, -10],
      ['#8B6CF0', 3, 1300, 200, 1.9, 8],
    ]),
  )

export const unscramble = (v = 1) =>
  picture(
    '#FFEFC2',
    back('#FFE4A0'),
    shift(
      v,
      P('M360 860 800 760 1240 860 1180 1000 800 940 420 1000Z', '#FFF7EA') +
        P('M400 868 790 786 790 930 430 980Z', '#F7F1E4') +
        P('M810 786 1200 868 1170 980 810 930Z', '#F4EFE8') +
        stroke('M800 768v168', '#E2D3B0', 12) +
        woodTile(500, 560, 176, -10, 'B') +
        woodTile(700, 528, 176, 7, 'U') +
        woodTile(900, 556, 176, -5, 'K') +
        `<g transform="translate(1148 340) rotate(24)">${woodTile(0, 0, 176, 0, 'U')}</g>`,
    ),
    confetti([
      ['#FFC233', 0, 320, 240, 2.1],
      ['#FF7A59', 1, 1280, 220, 2.0, 16],
      ['#2BB3A3', 2, 300, 980, 2.2, -12],
      ['#4AA8FF', 3, 1300, 960, 1.9],
    ]),
  )

export const wordsearch = (v = 1) => {
  const x0 = 430,
    y0 = 250,
    s = 118,
    gap = 10
  const bright = new Set(['1,1', '2,2', '3,3'])
  let cells = ''
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 5; c++) {
      const x = x0 + c * (s + gap),
        y = y0 + r * (s + gap),
        on = bright.has(`${c},${r}`)
      cells += tile(x, y, s, on ? '#FFC233' : '#FFF7EA', 14) + bar(x + 22, y + 50, s - 44, 18, on ? '#C98412' : '#C8C2B8')
    }
  const gx = x0 + 2.5 * (s + gap),
    gy = y0 + 2.5 * (s + gap)
  return picture(
    '#FFEFC2',
    back('#FFE4A0'),
    shift(
      v,
      P(`M${x0 - 30} ${y0 - 30}h${5 * s + 4 * gap + 60}v${5 * s + 4 * gap + 60}h${-(5 * s + 4 * gap + 60)}z`, '#F4EFE8') +
        cells +
        glass(gx, gy, 150, '#2BB3A3'),
    ),
    confetti([
      ['#FF7A59', 0, 300, 220, 2.1],
      ['#4AA8FF', 1, 1300, 240, 2.0, 16],
      ['#8B6CF0', 2, 280, 980, 2.2, -10],
      ['#FFC233', 3, 1320, 960, 1.9, 8],
    ]),
  )
}

export const made = { model, order, reveal, secret, snakes, spot, unscramble, wordsearch }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [name, to, ver = '1'] = process.argv.slice(2)
  if (!made[name] || !to) throw new Error(`node scripts/paper-games-rest.mjs <${Object.keys(made).join('|')}> <file.webp> [1|2|3]`)
  const sharp = (await import('sharp')).default
  await sharp(Buffer.from(made[name](Number(ver))), { density: 72 })
    .webp({ quality: 90 })
    .toFile(to)
}
