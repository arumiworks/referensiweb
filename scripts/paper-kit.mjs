/**
 * Draws pictures in the paper look of visuals/MASTER.md, in code. Use it for a new picture where a count, an order or the same cast matters.
 * node scripts/paper-kit.mjs <tug|sort|cast|boss|boxes|cards|clip|crossword|quiz|balloon|race|lane|climb> <file.webp>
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

const CAST = {
  bima: ['#A86B43', '#6929C4', '#51209B'],
  zahra: ['#E0AC7E', '#BA4E00', '#8F3C00'],
  togar: ['#C98A5B', '#007D79', '#005E5B'],
  nona: ['#7D4A30', '#D02670', '#A31C57'],
}
const blob = (d, fill) => `<path d="${d}" fill="${fill}" opacity=".55"/>`
const hold = (k) =>
  arm(k, 'M-58-248Q-128-330-70-470', 'M-58-248Q-96-300-92-360') +
  arm(k, 'M58-248Q128-330 70-470', 'M58-248Q96-300 92-360') +
  C(-70, -488, 26, k[0]) +
  C(70, -488, 26, k[0])
/** Same child as `kid`, seen from behind, feet at 0,0. */
const kidBack = (who, x, y, s, arms) => {
  const k = { ...CAST[who], long: who === 'zahra' }
  const hair =
    who === 'bima'
      ? `<g fill="${INK}" filter="url(#p)">${[
          [-70, -452, 34],
          [-38, -490, 38],
          [6, -504, 40],
          [48, -488, 36],
          [76, -450, 32],
        ]
          .map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}"/>`)
          .join('')}${C(0, -430, 78, INK)}</g>`
      : who === 'togar'
        ? P('M-92-360Q-100-510 0-514 100-510 92-360 70-400 0-404-70-400-92-360Z', INK)
        : who === 'nona'
          ? P('M-88-370Q-88-504 0-504 88-504 88-370 50-430 0-430-50-430-88-370Z', INK)
          : ''
  const back = who === 'nona' ? C(-92, -478, 50, INK) + C(92, -478, 50, INK) : ''
  const hijab =
    who === 'zahra'
      ? P('M0-528C-96-528-128-456-124-378-122-328-136-300-148-278-70-242 70-242 148-278 136-300 122-328 124-378 128-456 96-528 0-528Z', '#A9D5FF')
      : ''
  const mark = {
    bima: '<circle cx="0" cy="-226" r="27" fill="#fff"/>',
    zahra: '<rect x="-24" y="-232" width="48" height="48" rx="4" fill="#fff"/>',
    togar: '<path d="M0-256 30-202H-30z" fill="#fff"/>',
    nona: '<path d="M0-258 32-226 0-194-32-226z" fill="#fff"/>',
  }[who]
  return `<g transform="translate(${x} ${y}) scale(${s})">${back}
  ${P('M-58-130 -64-20-22-20-8-110 8-110 22-20 64-20 58-130Z', '#45414A')}${P('M-82-26h62q6 0 6 8v12q0 6-6 6h-68q-8 0-8-8 0-14 14-18z', '#F4EFE8')}${P('M20-26h62q14 4 14 18 0 8-8 8H20q-6 0-6-6v-12q0-8 6-8z', '#F4EFE8')}
  ${P('M-70-290Q0-318 70-290L88-110Q0-88-88-110Z', k[1])}
  ${C(0, -396, 92, k[0])}${hair}${hijab}
  ${arms(k)}${mark}</g>`
}
const lantern = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${P('M-7-92h14v36h-14z', '#C98A4A')}${P('M-26-62h52q8 0 8 10v8h-68v-8q0-10 8-10z', '#E8A317')}${E(0, 8, 46, 58, '#FFC233')}${E(0, 8, 28, 38, '#FFE08A')}${P('M-22 62h44q6 0 6 8v8h-56v-8q0-8 6-8z', '#E8A317')}</g>`
const peel = (d, fill, inner) => `${P(d, fill)}${P(inner, '#A9C8FF')}`
const leafHorn = (x, y, r) =>
  `<g transform="translate(${x} ${y}) rotate(${r})">${P('M0 28C-28 10-26-36 0-52 26-36 28 10 0 28Z', '#7AC74F')}${P('M0 16C-14 6-12-22 0-32 12-22 14 6 0 16Z', '#5FAE3B')}</g>`

export const boss = picture(
  '#FFE0D4',
  blob('M170 250Q800 40 1430 250 1560 620 1400 930 800 1090 200 930 40 600 170 250Z', '#FFD0BF'),
  `${E(760, 400, 400, 350, '#6B4FD4')}${E(760, 420, 348, 308, '#8B6CF0')}${E(760, 470, 250, 214, '#4AA8FF')}${E(760, 500, 188, 152, '#7EB6FF')}
  ${peel('M860 540Q1040 500 1220 470 1260 560 1180 620 1020 640 880 600Q900 560 860 540Z', '#8B6CF0', 'M900 560Q1060 530 1200 510 1220 570 1160 600 1040 610 920 590Z')}
  ${peel('M880 610Q1080 600 1260 590 1280 690 1180 740 1020 750 900 700Q920 650 880 610Z', '#6B4FD4', 'M920 640Q1080 630 1220 620 1230 690 1160 720 1040 720 940 680Z')}
  ${peel('M840 680Q1040 720 1240 780 1220 880 1100 900 940 880 860 800Q880 730 840 680Z', '#4AA8FF', 'M880 720Q1040 760 1180 800 1160 860 1080 870 960 850 900 790Z')}
  ${leafHorn(660, 90, -28)}${leafHorn(720, 58, -8)}${leafHorn(800, 58, 8)}${leafHorn(860, 90, 28)}
  ${C(670, 370, 58, '#FFF7EA')}${C(850, 370, 58, '#FFF7EA')}${C(682, 378, 26, INK)}${C(862, 378, 26, INK)}
  ${E(760, 470, 28, 34, '#2B1D1A')}${E(760, 478, 16, 18, '#FF8FB1')}
  <g fill="#FF7A59" opacity=".45"><circle cx="600" cy="440" r="22"/><circle cx="920" cy="440" r="22"/></g>
  ${kidBack('bima', 430, 1080, 0.56, hold)}${lantern(430, 790, 0.7)}
  ${kidBack('zahra', 680, 1080, 0.56, hold)}${lantern(680, 790, 0.7)}
  ${kidBack('togar', 930, 1080, 0.56, hold)}${lantern(930, 790, 0.7)}
  ${kidBack('nona', 1180, 1080, 0.56, hold)}${lantern(1180, 790, 0.7)}`,
  confetti([
    ['#FFC233', 0, 500, 200, 2.2],
    ['#FF7A59', 1, 400, 280, 2.1, 18],
    ['#2BB3A3', 2, 1320, 220, 2.3, -12],
    ['#8B6CF0', 3, 1380, 330, 2.1, 10],
  ]),
)

const weave = (x, y, w, h) =>
  `<g stroke="#3E7F22" stroke-width="8" fill="none" opacity=".55">${[0, 1, 2, 3, 4]
    .map((i) => `<path d="M${x + 18} ${y + 28 + i * ((h - 50) / 4)}h${w - 36}"/>`)
    .join('')}${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${x + 28 + i * ((w - 56) / 5)} ${y + 18}v${h - 36}"/>`).join('')}</g>`
const pandan = (x, y, ribbon, open) => {
  const w = 300,
    h = 250
  return `<g transform="translate(${x} ${y})">${P(`M0 40h${w}v${h}q0 28-28 28H28q-28 0-28-28z`, '#5FAE3B')}${
    open
      ? `${P(`M22 52h${w - 44}v96H22z`, '#2F6A1C')}${P(`M16 130h${w - 32}v${h - 110}q0 16-16 16H32q-16 0-16-16z`, '#7AC74F')}${weave(0, 120, w, h - 80)}`
      : `${P(`M16 56h${w - 32}v${h - 36}q0 16-16 16H32q-16 0-16-16z`, '#7AC74F')}${weave(0, 40, w, h)}${P(`M-10 0h${w + 20}v70q0 18-18 18H8q-18 0-18-18z`, '#4E9A2B')}${P(`M8 10h${w - 16}v42H8z`, '#7AC74F')}`
  }${P(`M${w / 2 - 18} ${open ? 148 : 8}h36v${open ? 70 : 86}h-36z`, ribbon)}${C(w / 2, open ? 148 : 18, 22, ribbon)}</g>`
}
const star = (x, y, s, r = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${P('M0-92 22-28 90-28 36 12 56 78 0 40-56 78-36 12-90-28-22-28Z', '#FFC233')}${P('M0-58 14-18 56-18 22 8 34 48 0 26-34 48-22 8-56-18-14-18Z', '#FFE08A')}</g>`
const lid = (x, y, r) =>
  `<g transform="translate(${x} ${y}) rotate(${r})">${P('M-160-36h320q18 0 18 18v54q0 18-18 18h-320q-18 0-18-18v-54q0-18 18-18z', '#4E9A2B')}${P('M-142-22h284v40h-284z', '#7AC74F')}${P('M-18-48h36v70h-36z', '#FFC233')}${C(0, -48, 22, '#FFC233')}</g>`

export const boxes = picture(
  '#FFE0D4',
  blob('M200 220Q820 50 1420 230 1540 620 1390 980 800 1120 210 980 50 600 200 220Z', '#FFD0BF'),
  `${pandan(340, 250, '#FF7A59', false)}${pandan(860, 250, '#4AA8FF', false)}${pandan(340, 640, '#FFC233', true)}${pandan(860, 640, '#2BB3A3', false)}`,
  `<g filter="url(#cut)">${lid(500, 430, -28)}${star(490, 600, 1.25, -8)}</g>` +
    confetti([
      ['#FFC233', 0, 760, 180, 2.2],
      ['#FF7A59', 1, 700, 250, 2.1, 16],
      ['#2BB3A3', 2, 860, 210, 2.3, -10],
      ['#4AA8FF', 3, 640, 140, 2],
    ]),
)

const card = (x, y, r, fill, inner, shape) =>
  `<g transform="translate(${x} ${y}) rotate(${r})">${P('M-150-210h300q18 0 18 18v384q0 18-18 18h-300q-18 0-18-18v-384q0-18 18-18z', fill)}${P('M-128-188h256v360h-256z', inner)}
    ${shape === 0 ? C(0, -10, 62, '#FFF7EA') : shape === 1 ? '<rect x="-58" y="-68" width="116" height="116" rx="10" fill="#FFF7EA" filter="url(#p)"/>' : P('M0-80 78 52H-78Z', '#FFF7EA')}</g>`
const bird = (x, y, s, r) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${E(0, 0, 70, 46, '#FFC233')}${E(18, -8, 36, 28, '#FFE08A')}${P('M-20-10Q-90-70-40-8Q-80 20-10 8Z', '#E8A317')}${P('M60 0 108 10 60 22Z', '#FF7A59')}${C(28, -16, 8, INK)}${P('M-60 10Q-110 40-70 28Q-90 8-50 16Z', '#E8A317')}</g>`

export const cards = picture(
  '#CFE8FF',
  blob('M190 210Q800 40 1410 220 1540 620 1400 980 800 1120 200 980 40 600 190 210Z', '#B7DCFF'),
  `${card(500, 640, -32, '#6929C4', '#7A3AD4', 0)}${card(700, 600, -12, '#007D79', '#1A918C', 1)}${card(900, 610, 10, '#D02670', '#E04A86', 2)}
  <g transform="translate(1080 670) rotate(26)">${P('M-150-210h150q18 0 18 18v384q0 18-18 18h-150q-18 0-18-18v-384q0-18 18-18z', '#BA4E00')}${P('M-128-188h106v360h-106z', '#D46820')}${P('M-10-200h150q40 20 28 70l-18 300q-8 40-40 48H-10z', '#FFF7EA')}${P('M12-176h108v340H12z', '#FFF3D6')}${P('M70-200q90 10 86 100-70-8-86-100z', '#E8D7B0')}</g>`,
  `<g filter="url(#cut)">${bird(1080, 430, 1.35, -24)}</g>` +
    confetti([
      ['#FFC233', 0, 430, 200, 2.2],
      ['#4AA8FF', 1, 360, 290, 2.1, 18],
      ['#2BB3A3', 2, 1320, 540, 2.3, -12],
      ['#8B6CF0', 3, 300, 430, 2],
    ]),
)

const bamboo = (x, y, w, h, vertical) =>
  vertical
    ? `${P(`M${x} ${y}h${w}v${h}h-${w}z`, '#C9A15A')}${[0, 1, 2, 3, 4].map((i) => P(`M${x - 6} ${y + 40 + i * ((h - 50) / 4)}h${w + 12}v16h-${w + 12}z`, '#A9783F')).join('')}`
    : `${P(`M${x} ${y}h${w}v${h}h-${w}z`, '#C9A15A')}${[0, 1, 2, 3, 4, 5].map((i) => P(`M${x + 50 + i * ((w - 70) / 5)} ${y - 6}h16v${h + 12}h-16z`, '#A9783F')).join('')}`
const headBack = (x, y, hair) =>
  `<g transform="translate(${x} ${y})">${P('M-70 40Q-78-20-40-36h80q38 16 30 56-40 24-70 24T-70 40Z', '#C98A5B')}${C(0, -70, 78, '#C98A5B')}${hair}</g>`

export const clip = picture(
  '#CFE8FF',
  blob('M180 200Q800 30 1420 210 1550 620 1400 990 800 1130 200 990 40 600 180 200Z', '#B7DCFF'),
  `${grass(900)}
  ${bamboo(430, 800, 54, 200, true)}${bamboo(1116, 800, 54, 200, true)}
  ${bamboo(340, 190, 920, 54, false)}${bamboo(340, 760, 920, 54, false)}${bamboo(340, 190, 54, 624, true)}${bamboo(1206, 190, 54, 624, true)}
  ${P('M400 250h800v500H400z', '#FFF7EA')}
  ${P('M430 280h740v440H430z', '#EAF6FF')}
  ${E(800, 640, 86, 32, '#8A5A3B')}${E(800, 618, 28, 20, '#E8C9A0')}${P('M788 618h24v-160h-24z', '#5FAE3B')}${P('M800 500C726 458 680 500 670 552 734 536 778 518 800 500Z', '#7AC74F')}${P('M800 500C874 458 920 500 930 552 866 536 822 518 800 500Z', '#5FAE3B')}
  ${headBack(520, 1040, P('M-78-70Q-80-150 0-156 80-150 78-70 40-110 0-112-40-110-78-70Z', INK))}
  ${headBack(800, 1060, P('M0-168C-70-168-96-120-94-70-70-40 70-40 94-70 96-120 70-168 0-168Z', '#A9D5FF'))}
  ${headBack(1080, 1040, C(-70, -140, 42, INK) + C(70, -140, 42, INK) + P('M-78-70Q-80-150 0-156 80-150 78-70 40-110 0-112-40-110-78-70Z', INK))}`,
  confetti([
    ['#FFC233', 0, 1320, 180, 2.2],
    ['#FF7A59', 1, 270, 200, 2.1, 16],
    ['#2BB3A3', 2, 1360, 290, 2.3, -10],
    ['#8B6CF0', 3, 240, 310, 2],
  ]),
)

const tile = (x, y, fill) =>
  `${P(`M${x} ${y}h148q12 0 12 12v148q0 12-12 12H${x}q-12 0-12-12V${y + 12}q0-12 12-12z`, fill)}${P(`M${x + 12} ${y + 12}h124v124h-124z`, fill === '#FF7A59' ? '#FF9A80' : '#FFFDF6')}`
const pencil = (x, y, r) =>
  `<g transform="translate(${x} ${y}) rotate(${r})">${P('M-32-340h64v360h-64z', '#FFC233')}${P('M-32-340h64v42h-64z', '#E8A317')}${P('M-32 20 0 108 32 20Z', '#E8C9A0')}${P('M-12 74 0 108 12 74Z', '#2B1D1A')}${P('M-20-292h12v300h-12z', '#FFE08A')}</g>`

export const crossword = picture(
  '#FFEFC2',
  blob('M200 210Q820 40 1420 220 1540 620 1390 990 800 1130 210 990 50 600 200 210Z', '#FFE29A'),
  `${tile(280, 548, '#FFF7EA')}${tile(456, 548, '#FFF7EA')}${tile(632, 548, '#FFF7EA')}${tile(808, 548, '#FF7A59')}${tile(984, 548, '#FFF7EA')}
  ${tile(808, 196, '#FFF7EA')}${tile(808, 372, '#FFF7EA')}${tile(808, 724, '#FFF7EA')}
  ${pencil(896, 628, 6)}`,
  confetti([
    ['#FFC233', 0, 360, 200, 2.2],
    ['#FF7A59', 1, 450, 290, 2.1, 18],
    ['#2BB3A3', 2, 1280, 250, 2.3, -12],
    ['#4AA8FF', 3, 1220, 170, 2],
  ]),
)

const TINT = '#FFE0D4',
  WASH = '#FFD0BF',
  wash = `<path d="M170 250Q800 40 1430 250 1560 620 1400 930 800 1090 200 930 40 600 170 250Z" fill="${WASH}" opacity=".55"/>`,
  R = (x, y, w, h, rx, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" filter="url(#p)"/>`,
  bits = (list) => confetti(list)

const strip = (x, y, rot, fill, light) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})">${R(-300, -64, 600, 128, 42, fill)}${R(-268, -48, 220, 28, 14, light)}</g>`

const schoolBell = `<g transform="translate(792 292) rotate(28)">
  ${C(0, -228, 28, '#C9A24A')}
  ${P('M-14-206 H14 V-168 H-14 Z', '#B8892E')}
  ${P('M-40-168 Q-168-130 -176-8 Q-180 78 -118 104 H118 Q180 78 176-8 Q168-130 40-168 Z', '#E0C36A')}
  ${P('M-40-168 Q-96-140 -112-40 Q-70-78 -16-86 Q-28-140 -40-168 Z', '#F0D98A')}
  ${P('M-140 86 H140 Q162 86 162 108 Q162 132 132 132 H-132 Q-162 132-162 108 Q-162 86-140 86 Z', '#B8892E')}
  ${C(8, 164, 30, '#8A6A28')}
  ${P('M-4 132 H20 V164 H-4 Z', '#8A6A28')}
</g>`

export const quiz = picture(
  TINT,
  wash,
  strip(680, 940, -9, '#FF7A59', '#FFB199') +
    strip(710, 800, -3, '#4AA8FF', '#9AD0FF') +
    strip(740, 660, 4, '#7AC74F', '#B6E08A') +
    strip(1088, 548, 16, '#FFC233', '#FFE08A') +
    schoolBell,
  bits([
    ['#FFC233', 0, 500, 270, 2.2],
    ['#4AA8FF', 1, 1200, 230, 2.1, 16],
    ['#2BB3A3', 2, 420, 420, 2.3, -12],
    ['#8B6CF0', 3, 1260, 420, 2.0, 10],
  ]),
)

const balloon = (x, y, fill, light, cardY) =>
  `${E(x, y, 128, 158, fill)}${P(`M${x - 70} ${y - 40} Q${x - 40} ${y - 110} ${x + 10} ${y - 96} Q${x - 30} ${y - 50} ${x - 70} ${y - 40} Z`, light)}<path d="M${x} ${y + 156} Q${x + 12} ${y + 230} ${x} ${cardY - 40}" fill="none" stroke="#8A5A3B" stroke-width="8" stroke-linecap="round"/>${R(x - 50, cardY - 40, 100, 76, 12, '#FFF7EA')}`

const roof = (x, y, w) =>
  `${P(`M${x} ${y} L${x + w / 2} ${y - 86} L${x + w} ${y} Z`, '#C45A3A')}${P(`M${x + 18} ${y - 18} L${x + w / 2} ${y - 72} L${x + w - 18} ${y - 18} Z`, '#D97852')}<path d="M${x + 52} ${y - 28} H${x + w - 52} M${x + 78} ${y - 50} H${x + w - 78}" fill="none" stroke="#A8482E" stroke-width="6" stroke-linecap="round"/>${P(`M${x + 12} ${y} H${x + w - 12} V${y + 58} H${x + 12}Z`, '#E8C9A0')}${R(x + w / 2 - 18, y + 18, 36, 40, 5, '#8A5A3B')}`

const pop = (x, y) =>
  [0, 60, 120, 180, 240, 300]
    .map((a) => `<g transform="translate(${x} ${y}) rotate(${a})">${E(0, -86, 50, 86, '#4AA8FF')}${E(-8, -96, 22, 40, '#9AD0FF')}</g>`)
    .join('') +
  C(x, y, 40, '#D7EEFF') +
  `<path d="M${x + 6} ${y + 28} Q${x + 28} ${y + 100} ${x + 10} ${y + 168}" fill="none" stroke="#8A5A3B" stroke-width="8" stroke-linecap="round"/>` +
  `<g transform="translate(${x + 36} ${y + 206}) rotate(22)">${R(-50, -38, 100, 76, 12, '#FFF7EA')}</g>`

export const balloonPic = picture(
  TINT,
  wash,
  roof(230, 990, 290) +
    roof(520, 1002, 310) +
    roof(830, 988, 300) +
    roof(1130, 1004, 280) +
    balloon(430, 420, '#FF7A59', '#FFB199', 770) +
    pop(800, 340) +
    balloon(1170, 440, '#7AC74F', '#B6E08A', 790),
  bits([
    ['#FFC233', 0, 620, 210, 2.1],
    ['#FF7A59', 1, 990, 190, 2.0, 18],
    ['#2BB3A3', 2, 560, 290, 2.2, -10],
    ['#8B6CF0', 3, 1050, 270, 1.9, 8],
  ]),
)

const sackKid = (who, x, y, s, lean) => {
  const skin = { togar: '#C98A5B', nona: '#7D4A30' }[who],
    shirt = { togar: '#007D79', nona: '#D02670' }[who],
    dark = { togar: '#005E5B', nona: '#A31C57' }[who]
  const hair =
    who === 'togar'
      ? P('M-92-400Q-100-510 0-514 100-510 92-400L66-436-66-436Z', INK)
      : P('M-88-410Q-88-504 0-504 88-504 88-410 50-452 0-452-50-452-88-410Z', INK) + C(-92, -478, 50, INK) + C(92, -478, 50, INK)
  const mark = who === 'togar' ? '<path d="M0-256 30-202H-30z" fill="#fff"/>' : '<path d="M0-258 32-226 0-194-32-226z" fill="#fff"/>'
  const glasses =
    who === 'togar'
      ? `<g fill="none" stroke="${INK}" stroke-width="6"><circle cx="-24" cy="-396" r="24"/><circle cx="40" cy="-396" r="24"/><path d="M0-396h16"/></g>`
      : ''
  return `<g transform="translate(${x} ${y}) rotate(${lean}) scale(${s})">
    ${P('M-118 18 Q-150 -40 -108 -250 Q0 -292 118 -268 Q156 -50 128 22 Q10 58 -118 18Z', '#D9AD6B')}
    ${P('M-96 0 Q8 34 108 2 Q86 -34 4 -20 Q-78 -36 -96 0Z', '#C49658')}
    ${P('M-70-300Q0-328 70-300L84-176Q0-154-84-176Z', shirt)}
    <path d="M-70-256Q-128-228-100-184" fill="none" stroke="${skin}" stroke-width="40" stroke-linecap="round" filter="url(#p)"/>
    <path d="M70-256Q128-228 100-184" fill="none" stroke="${skin}" stroke-width="40" stroke-linecap="round" filter="url(#p)"/>
    ${C(-104, -176, 26, skin)}${C(104, -176, 26, skin)}
    ${C(0, -406, 92, skin)}${hair}
    <g fill="${INK}"><circle cx="-24" cy="-406" r="9"/><circle cx="40" cy="-406" r="9"/></g>
    <path d="M-14-372q22 20 42 0" stroke="${INK}" stroke-width="8" stroke-linecap="round" fill="none"/>
    <g fill="#FF7A59" opacity=".45"><circle cx="-44" cy="-380" r="13"/><circle cx="58" cy="-380" r="13"/></g>
    ${glasses}${mark}
    <path d="M-70-256Q-100-238-112-220" fill="none" stroke="${dark}" stroke-width="50" stroke-linecap="round" filter="url(#p)"/>
    <path d="M70-256Q100-238 112-220" fill="none" stroke="${dark}" stroke-width="50" stroke-linecap="round" filter="url(#p)"/>
  </g>`
}

const pennant = (x, y, fill) => P(`M${x} ${y} L${x + 54} ${y + 22} L${x} ${y + 44} Z`, fill)

export const race = picture(
  TINT,
  wash,
  P('M170 500 H1430 V1048 Q800 1090 170 1048 Z', '#7AC74F') +
    P('M170 500 H1430 V530 H170 Z', '#5FAE3B') +
    P('M170 768 H1430 V808 H170 Z', '#5FAE3B') +
    P('M170 1018 H1430 V1048 H170 Z', '#5FAE3B') +
    E(640, 752, 118, 20, '#5FAE3B') +
    E(1020, 1000, 118, 20, '#5FAE3B') +
    sackKid('togar', 620, 668, 1.02, -14) +
    sackKid('nona', 1000, 916, 1.02, -14) +
    `<path d="M980 236 H1400" fill="none" stroke="#8A5A3B" stroke-width="8" stroke-linecap="round"/>` +
    pennant(1000, 236, '#FF7A59') +
    pennant(1084, 244, '#FFC233') +
    pennant(1168, 236, '#4AA8FF') +
    pennant(1252, 244, '#7AC74F') +
    pennant(1336, 236, '#8B6CF0'),
  bits([
    ['#FFC233', 0, 360, 250, 2.2],
    ['#4AA8FF', 1, 300, 330, 2.0, 14],
    ['#2BB3A3', 2, 250, 400, 2.1, -8],
    ['#FF7A59', 3, 390, 180, 1.9, 6],
  ]),
)

const gate = (x, y, edge) =>
  `${R(x - 16, y, 30, 236, 8, '#C4A06A')}${R(x + 156, y, 30, 236, 8, '#C4A06A')}${R(x - 28, y - 20, 226, 30, 10, '#B5834A')}${R(x + 22, y + 30, 126, 90, 12, edge)}${R(x + 36, y + 44, 98, 62, 8, '#FFF7EA')}`

const becak = (x, y, turn) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})">
    ${C(-128, 132, 70, '#3A3640')}${C(128, 132, 70, '#3A3640')}
    ${C(-128, 132, 34, '#F4EFE8')}${C(128, 132, 34, '#F4EFE8')}
    ${P('M-128 118 H128 V146 H-128 Z', '#8A5A3B')}
    ${C(0, -252, 30, '#3A3640')}${C(0, -252, 14, '#F4EFE8')}
    ${P('M-118-188 Q0-236 118-188 L128-78 H-128 Z', '#E07A3A')}
    ${P('M-96-176 Q0-214 96-176 L100-96 H-100 Z', '#F0B070')}
    ${R(-112, -92, 224, 148, 26, '#FF7A59')}
    ${R(-84, -70, 168, 78, 16, '#FFF7EA')}
    ${P('M-8-92 H8 V-188 H-8 Z', '#8A5A3B')}
    ${P('M-58 18 Q0-22 58 18 L66 92 H-66 Z', '#007D79')}
    ${C(0, -8, 40, '#C98A5B')}
    ${P('M-38-28 Q0-62 38-28 L42 2 H-42 Z', INK)}
    ${P('M-78 8 H-48', '#8A5A3B')}${P('M48 8 H78', '#8A5A3B')}
    ${P('M-86-78 H86', '#8A5A3B')}
  </g>`

export const lane = picture(
  TINT,
  wash,
  P('M200 1060 L500 450 H1100 L1400 1060 Z', '#8F8A99') +
    `<path d="M430 1060 L640 450" fill="none" stroke="#FFF7EA" stroke-width="12" stroke-dasharray="30 24"/>
     <path d="M800 1060 L800 450" fill="none" stroke="#FFF7EA" stroke-width="12" stroke-dasharray="30 24"/>
     <path d="M1170 1060 L960 450" fill="none" stroke="#FFF7EA" stroke-width="12" stroke-dasharray="30 24"/>` +
    gate(488, 292, '#FF7A59') +
    gate(716, 284, '#4AA8FF') +
    gate(944, 292, '#7AC74F') +
    becak(900, 860, 18),
  bits([
    ['#FFC233', 0, 340, 270, 2.1],
    ['#4AA8FF', 1, 1260, 250, 2.0, 12],
    ['#2BB3A3', 2, 290, 370, 2.2, -14],
    ['#8B6CF0', 3, 1300, 370, 1.9, 8],
  ]),
)

const prize = (x, y, kind) => {
  const wrap = R(x - 52, y, 104, 96, 14, '#FFF7EA')
  const inner =
    kind === 'kite'
      ? `${P(`M${x} ${y + 16} L${x + 30} ${y + 48} L${x} ${y + 80} L${x - 30} ${y + 48} Z`, '#FF7A59')}<path d="M${x} ${y + 80} Q${x + 10} ${y + 96} ${x} ${y + 108}" fill="none" stroke="#FF7A59" stroke-width="6"/>`
      : kind === 'ball'
        ? `${C(x, y + 50, 28, '#4AA8FF')}${E(x - 8, y + 40, 10, 8, '#9AD0FF')}`
        : kind === 'book'
          ? `${R(x - 28, y + 22, 56, 54, 6, '#7AC74F')}${R(x - 28, y + 22, 12, 54, 3, '#4E9A2B')}`
          : `${R(x - 26, y + 34, 52, 44, 10, '#FFC233')}${P(`M${x - 14} ${y + 34} Q${x} ${y + 14} ${x + 14} ${y + 34}`, '#D49A12')}`
  return `<path d="M${x} ${y - 36} V${y}" fill="none" stroke="#8A5A3B" stroke-width="7"/>${wrap}${inner}`
}

const climber = (x, y) =>
  `<g transform="translate(${x} ${y})">
    ${P('M-20 70 Q-150 96 -142 176 Q-86 206 -28 148 Q-8 108 -20 70 Z', '#45414A')}
    ${P('M24 78 Q156 112 146 190 Q88 216 22 154 Q8 112 24 78 Z', '#45414A')}
    ${C(-142, 184, 26, '#F4EFE8')}${C(148, 198, 26, '#F4EFE8')}
    ${P('M-78-188Q0-220 78-188L96 18Q0 42-96 18Z', '#D02670')}
    <path d="M-62-150Q-168-40 -70 70" fill="none" stroke="#7D4A30" stroke-width="42" stroke-linecap="round" filter="url(#p)"/>
    <path d="M62-158Q168-268 108-392" fill="none" stroke="#7D4A30" stroke-width="42" stroke-linecap="round" filter="url(#p)"/>
    ${C(-78, 78, 28, '#7D4A30')}${C(112, -404, 28, '#7D4A30')}
    ${C(-18, -286, 90, '#7D4A30')}
    ${P('M-100-300Q-100-392 -18-392 64-392 64-300 28-342-18-342-64-342-100-300Z', INK)}
    ${C(-104, -362, 50, INK)}${C(68, -362, 50, INK)}
    <g fill="${INK}"><circle cx="-42" cy="-286" r="8"/><circle cx="16" cy="-286" r="8"/></g>
    <path d="M-32-256q20 18 40 0" stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <g fill="#FF7A59" opacity=".45"><circle cx="-60" cy="-264" r="12"/><circle cx="32" cy="-264" r="12"/></g>
    <path d="M0-128 26-102 0-76-26-102z" fill="#fff"/>
  </g>`

export const climb = picture(
  TINT,
  wash,
  P('M742 1100 Q718 680 752 250 Q800 214 848 250 Q882 680 858 1100 Z', '#8A5A3B') +
    P('M768 1100 Q754 680 778 270 Q800 248 822 270 Q846 680 832 1100 Z', '#A9783F') +
    `<ellipse cx="800" cy="196" rx="210" ry="44" fill="none" stroke="#C4A06A" stroke-width="26" filter="url(#p)"/>` +
    prize(500, 268, 'kite') +
    prize(640, 286, 'ball') +
    prize(960, 286, 'book') +
    prize(1100, 268, 'bag') +
    climber(800, 640),
  bits([
    ['#FFC233', 0, 500, 250, 2.2],
    ['#4AA8FF', 1, 1100, 230, 2.0, 16],
    ['#2BB3A3', 2, 460, 350, 2.1, -10],
    ['#8B6CF0', 3, 1140, 350, 1.9, 8],
  ]),
)

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const made = { tug, sort, cast, boss, boxes, cards, clip, crossword, quiz, balloon: balloonPic, race, lane, climb },
    [name, to] = process.argv.slice(2)
  if (!made[name] || !to) throw new Error(`node scripts/paper-kit.mjs <${Object.keys(made).join('|')}> <file.webp>`)
  const sharp = (await import('sharp')).default
  await sharp(Buffer.from(made[name]), { density: 72 }).webp({ quality: 90 }).toFile(to)
}
