/**
 * Draws pictures in the paper look of visuals/MASTER.md, in code. Use it for a new picture where a count, an order or the same cast matters.
 * node scripts/paper-kit.mjs <tug|sort|cast> <file.webp>
 * A new picture: build it from `P`, `C`, `E` and `kid`, and wrap it with `picture(tint, back, body, over)`.
 */
import { pathToFileURL } from 'node:url'
export const DEFS = `<defs>
<filter id="cut" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
 <feMorphology in="SourceAlpha" operator="dilate" radius="20" result="d"/><feGaussianBlur in="d" stdDeviation="5" result="b"/>
 <feComponentTransfer in="b" result="edge"><feFuncA type="linear" slope="12" intercept="-5"/></feComponentTransfer>
 <feFlood flood-color="#FFF7EA"/><feComposite in2="edge" operator="in" result="cream"/>
 <feGaussianBlur in="edge" stdDeviation="13" result="s"/><feOffset in="s" dx="12" dy="20" result="so"/><feFlood flood-color="#7A4A2A" flood-opacity=".30"/><feComposite in2="so" operator="in" result="sh"/>
 <feMerge><feMergeNode in="sh"/><feMergeNode in="cream"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="p" x="-60%" y="-60%" width="240%" height="260%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="4"/><feOffset dx="4" dy="7" result="o"/><feFlood flood-color="#4A2A1A" flood-opacity=".28"/><feComposite in2="o" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .22  0 0 0 0 .12  0 0 0 .55 -.24"/></filter></defs>`
/** One confetti piece: colour, shape 0 to 3 (circle, square, triangle, diamond), place, size, turn. */
const SH = (c, k, x, y, s, r = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="${c}" filter="url(#p)">${['<circle r="12"/>', '<rect x="-11" y="-11" width="22" height="22" rx="2"/>', '<path d="M0-13 13 11H-13z"/>', '<path d="M0-14 14 0 0 14-14 0z"/>'][k]}</g>`
export const confetti = (list) => list.map((a) => SH(...a)).join('')
/** One paper layer with its shadow: a path, a circle, an ellipse. */
export const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" filter="url(#p)" ${extra}/>`
export const C = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" filter="url(#p)"/>`
export const E = (x, y, rx, ry, fill, t = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" filter="url(#p)" ${t}/>`
/** `back` lies on the ground, `body` gets the cream edge as one group, `over` lies loose on top. 1600 by 1200. */
export const picture = (tint, back, body, over = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1200" width="1600" height="1200">${DEFS}<rect width="1600" height="1200" fill="${tint}"/>${back}<g transform="translate(88 66) scale(.89)"><g filter="url(#cut)">${body}</g>${over}</g><rect width="1600" height="1200" filter="url(#grain)" opacity=".5"/></svg>`

// A child about three heads tall, drawn around its feet at 0,0, looking to the right. lean turns it, arms hold something in front.
const INK = '#2B1D1A'
export const kid = (who, x, y, s, lean, flip, arms, look = 0) => {
  const k = {
    bima: ['#A86B43', '#6929C4', '#51209B'],
    zahra: ['#E0AC7E', '#BA4E00', '#8F3C00'],
    togar: ['#C98A5B', '#007D79', '#005E5B'],
    nona: ['#7D4A30', '#D02670', '#A31C57'],
  }[who]
  k.long = who === 'zahra'
  const head =
    who === 'bima'
      ? `<g fill="${INK}" filter="url(#p)">${[
          [-70, -452, 34],
          [-38, -490, 38],
          [6, -504, 40],
          [48, -488, 36],
          [76, -450, 32],
        ]
          .map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}"/>`)
          .join('')}</g>`
      : who === 'togar'
        ? P('M-92-400Q-100-510 0-514 100-510 92-400L66-436-66-436Z', INK)
        : who === 'nona'
          ? P('M-88-410Q-88-504 0-504 88-504 88-410 50-452 0-452-50-452-88-410Z', INK)
          : ''
  const back = who === 'nona' ? C(-92, -478, 50, INK) + C(92, -478, 50, INK) : ''
  const hijab =
    who === 'zahra'
      ? `<path fill-rule="evenodd" filter="url(#p)" fill="#A9D5FF" d="M0-520C-82-520-112-462-110-392-108-340-118-310-134-290-60-256 60-256 134-290 118-310 108-340 110-392 112-462 82-520 0-520ZM0-470C48-470 76-440 76-398S46-322 0-322-76-356-76-398-48-470 0-470Z"/>`
      : ''
  const mark = {
    bima: '<circle cx="0" cy="-226" r="27" fill="#fff"/>',
    zahra: '<rect x="-24" y="-232" width="48" height="48" rx="4" fill="#fff"/>',
    togar: '<path d="M0-256 30-202H-30z" fill="#fff"/>',
    nona: '<path d="M0-258 32-226 0-194-32-226z" fill="#fff"/>',
  }[who]
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${lean})">${back}
  ${P('M-58-130 -64-20-22-20-8-110 8-110 22-20 64-20 58-130Z', '#45414A')}${P('M-82-26h62q6 0 6 8v12q0 6-6 6h-68q-8 0-8-8 0-14 14-18z', '#F4EFE8')}${P('M20-26h62q14 4 14 18 0 8-8 8H20q-6 0-6-6v-12q0-8 6-8z', '#F4EFE8')}
  ${P('M-70-290Q0-318 70-290L88-110Q0-88-88-110Z', k[1])}
  ${C(0, -396, 92, k[0])}${head}${hijab}
  <g fill="${INK}"><circle cx="-24" cy="${-396 + look}" r="9"/><circle cx="40" cy="${-396 + look}" r="9"/></g><path d="M-14-362q22 20 42 0" stroke="${INK}" stroke-width="8" stroke-linecap="round" fill="none"/><g fill="#FF7A59" opacity=".45"><circle cx="-44" cy="-370" r="13"/><circle cx="58" cy="-370" r="13"/></g>
  ${who === 'togar' ? `<g fill="none" stroke="${INK}" stroke-width="6"><circle cx="-24" cy="${-396 + look}" r="24"/><circle cx="40" cy="${-396 + look}" r="24"/><path d="M0${-396 + look}h16"/></g>` : ''}
  ${arms(k)}${mark}</g>`
}
// An arm along a path. Short sleeves end after `short`, long ones cover the whole arm.
const arm = (k, d, short) =>
  `<g stroke-linecap="round" fill="none" filter="url(#p)"><path d="${d}" stroke="${k.long ? k[2] : k[0]}" stroke-width="40"/>${k.long ? '' : `<path d="${short}" stroke="${k[2]}" stroke-width="50"/>`}</g>`
export const pull = (k) =>
  arm(k, 'M62-250Q116-200 196-112', 'M62-250Q84-230 104-208') +
  C(206, -102, 27, k[0]) +
  arm(k, 'M-66-248Q-36-130 126-122', 'M-66-248Q-58-216-42-192') +
  C(144, -118, 28, k[0])
export const stand = (k) =>
  arm(k, 'M-70-250Q-112-190-118-130', 'M-70-250Q-88-226-98-204') +
  arm(k, 'M70-250Q112-190 118-130', 'M70-250Q88-226 98-204') +
  C(-120, -112, 27, k[0]) +
  C(120, -112, 27, k[0])

const grass = (y) =>
  P(`M150 ${y}q40-46 78-8 30-52 70-4 46-40 84 4 300-26 560-8 40-44 74-2 30-50 72 0 44-44 92 6 60-20 96 22 30 60-60 78-560 50-1060 0-90-20-66-88z`, '#7AC74F') +
  P(`M210 ${y + 44}q560-40 1190 4 20 44-60 52-520 34-1050 0-90-12-80-56z`, '#5FAE3B')
export const tug = picture(
  '#FFE0D4',
  `<path d="M170 250Q800 40 1430 250 1560 620 1400 930 800 1090 200 930 40 600 170 250Z" fill="#FFD0BF" opacity=".55"/>`,
  grass(890) +
    kid('bima', 455, 930, 1.28, -17, false, pull) +
    kid('zahra', 1145, 930, 1.28, -17, true, pull) +
    `<g filter="url(#p)"><path d="M196 800Q330 744 470 738H1130Q1270 744 1404 800" fill="none" stroke="#A9783F" stroke-width="40" stroke-linecap="round"/><path d="M196 796Q330 740 470 734H1130Q1270 740 1404 796" fill="none" stroke="#D9AD6B" stroke-width="22" stroke-linecap="round" stroke-dasharray="44 16"/></g>` +
    [455, 1145]
      .map(
        (x, i) =>
          `<g transform="translate(${x} 930) scale(${i ? -1.28 : 1.28} 1.28) rotate(-17)">${C(206, -102, 27, i ? '#E0AC7E' : '#A86B43')}${C(144, -118, 28, i ? '#E0AC7E' : '#A86B43')}</g>`,
      )
      .join('') +
    P('M700 720h66l8 150-44-30-40 32z', '#E5484D') +
    `<rect x="690" y="700" width="88" height="66" rx="14" fill="#C62F3B" filter="url(#p)"/>`,
  confetti([
    ['#FFC233', 0, 740, 590, 2.3],
    ['#4AA8FF', 1, 640, 520, 2.3, 18],
    ['#2BB3A3', 2, 842, 512, 2.5, -14],
    ['#8B6CF0', 3, 744, 430, 2.2, 8],
  ]),
)

const basket = (x, c, d, load) =>
  `<g transform="translate(${x} 0)">${load}${P('M-190 690H190L150 960Q0 1000-150 960Z', '#D9AD6B')}<g stroke="#B5834A" stroke-width="10" fill="none">${[0, 1, 2, 3].map((i) => `<path d="M${-178 + i * 9} ${748 + i * 56}Q0 ${782 + i * 58} ${178 - i * 9} ${748 + i * 56}"/>`).join('')}${[-130, -80, -28, 28, 80, 130].map((i) => `<path d="M${i} 700 ${i * 0.8} 972"/>`).join('')}</g><rect x="-206" y="664" width="412" height="62" rx="31" fill="${c}" filter="url(#p)"/><rect x="-206" y="664" width="412" height="26" rx="13" fill="${d}" opacity=".35"/></g>`
const shell = (x, y, s, r, a = '#FF8FB1', b = '#FFD3DF') =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${P('M0 60C-30 60-40 40-86 4-98-44-50-92 0-92S98-44 86 4C40 40 30 60 0 60Z', a)}<g stroke="${b}" stroke-width="9" stroke-linecap="round" fill="none"><path d="M0 46V-70M-14 44Q-44-8-48-56M14 44Q44-8 48-56M-26 40Q-66 8-76-18M26 40Q66 8 76-18"/></g><rect x="-26" y="44" width="52" height="24" rx="10" fill="${a}"/></g>`
const leafy = (x, y, s, r, c, d) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${P('M0 110C-90 50-80-70 0-130 80-70 90 50 0 110Z', c)}<path d="M0 130V-90M0 40-40 0M0 40 40 0M0-10-34-46M0-10 34-46" stroke="${d}" stroke-width="9" stroke-linecap="round" fill="none"/></g>`
export const sort = picture(
  '#E4E0FF',
  `<path d="M230 190Q820 60 1390 220 1520 640 1380 1010 800 1130 210 1000 90 560 230 190Z" fill="#D4CDFB" opacity=".6"/>`,
  basket(370, '#FF7A59', '#B5432A', shell(-80, 620, 0.95, -18) + shell(70, 600, 1.05, 14, '#FFB199', '#FFE0D4')) +
    basket(
      800,
      '#4AA8FF',
      '#1F63D6',
      leafy(-84, 560, 0.95, -24, '#7AC74F', '#4E9A2B') + leafy(70, 540, 1.05, 20, '#2BB3A3', '#178374') + leafy(-6, 520, 0.9, 0, '#9ADB6F', '#5FAE3B'),
    ) +
    basket(1230, '#7AC74F', '#3E7F22', E(-80, 628, 92, 70, '#8F8A99') + E(76, 620, 104, 78, '#B7B2BF') + E(4, 572, 78, 58, '#A09BAA')),
  `<g filter="url(#cut)">${shell(430, 300, 1.25, -24)}</g>` +
    confetti([
      ['#FFC233', 0, 620, 190, 2.2],
      ['#FF7A59', 1, 590, 320, 2.1, 20],
      ['#2BB3A3', 2, 712, 268, 2.3, 10],
      ['#4AA8FF', 3, 560, 110, 1.9],
    ]),
)
/** The character sheet, 2 by 1. */
export const cast = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2400 1200" width="2400" height="1200">${DEFS}<rect width="2400" height="1200" fill="#FFF3D6"/>${['bima', 'zahra', 'togar', 'nona'].map((w, i) => `<g filter="url(#cut)">${kid(w, 345 + i * 570, 1050, 1.72, 0, false, stand)}</g>`).join('')}<rect width="2400" height="1200" filter="url(#grain)" opacity=".5"/></svg>`

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const made = { tug, sort, cast },
    [name, to] = process.argv.slice(2)
  if (!made[name] || !to) throw new Error(`node scripts/paper-kit.mjs <${Object.keys(made).join('|')}> <file.webp>`)
  const sharp = (await import('sharp')).default
  await sharp(Buffer.from(made[name]), { density: 72 }).webp({ quality: 90 }).toFile(to)
}
