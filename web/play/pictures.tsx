import type { CSSProperties, ReactNode } from 'react'

/** Palette of visuals/MASTER.md, plus the warmer second tone of each paper layer. */
const C = {
  coral: '#ff7a59',
  coralDeep: '#e25b3c',
  sunflower: '#ffc233',
  sunflowerDeep: '#e0a51a',
  teal: '#2bb3a3',
  tealDeep: '#1e8f82',
  sky: '#4aa8ff',
  skyDeep: '#2b86d6',
  violet: '#8b6cf0',
  pink: '#ff8fb1',
  leaf: '#7ac74f',
  leafDeep: '#5aa336',
  cream: '#fff7ea',
  ink: '#2b1d1a',
  wood: '#c48a4a',
  woodDeep: '#8a5a3b',
  paper: '#fffdf8',
  blush: '#e0ac7e',
  egg: '#f0d3a0',
  moon: '#e8c56b',
}

function shade(d: string, fill: string) {
  return (
    <>
      <path d={d} fill={fill} transform="translate(1.4 1.8)" opacity="0.28" stroke="none" />
      <path d={d} fill={fill} />
    </>
  )
}

const DRAWINGS = {
  apple: (
    <>
      {shade('M32 18c-12 0-20 10-20 22 0 12 8 18 20 18s20-6 20-18c0-12-8-22-20-22z', C.coral)}
      <path d="M32 18c-4-8-2-12 2-14" fill="none" stroke={C.woodDeep} strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="40" cy="14" rx="7" ry="4" fill={C.leaf} transform="rotate(28 40 14)" />
    </>
  ),
  fish: (
    <>
      {shade('M16 32c8-13 26-15 36-7 4 3 4 11 0 14-10 8-28 6-36-7z', C.sky)}
      <path d="M16 32 5 22v20z" fill={C.skyDeep} />
      <path d="M30 24c3 4 3 12 0 16" fill="none" stroke={C.skyDeep} strokeWidth="2" />
      <circle cx="42" cy="30" r="2.2" fill={C.ink} stroke="none" />
    </>
  ),
  star: <>{shade('M32 8 38 24h17l-14 10 5 17-14-10-14 10 5-17-14-10h17z', C.sunflower)}</>,
  banana: (
    <>
      {shade('M20 14c1 16 8 30 26 36 5 1 9-3 7-7-12-5-18-16-20-30-1-4-6-5-8-2-2 2-4 2-5 3z', C.sunflower)}
      <path d="M20 14c1-4 5-6 8-4" fill="none" stroke={C.woodDeep} strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  chick: (
    <>
      {shade('M32 22c-11 0-17 9-17 18 0 11 7 16 17 16s17-5 17-16c0-9-6-18-17-18z', C.sunflower)}
      <circle cx="32" cy="22" r="10" fill={C.sunflower} />
      <path d="M32 23 41 26.5 32 30z" fill={C.coral} />
      <circle cx="28" cy="20" r="1.8" fill={C.ink} stroke="none" />
      <path d="M26 54v5M38 54v5" stroke={C.coralDeep} strokeWidth="2.6" strokeLinecap="round" />
    </>
  ),
  flower: (
    <>
      {[0, 72, 144, 216, 288].map((d) => (
        <ellipse key={d} cx="32" cy="17" rx="8" ry="12" fill={C.pink} transform={`rotate(${d} 32 32)`} />
      ))}
      <circle cx="32" cy="32" r="8" fill={C.sunflower} />
    </>
  ),
  bicycle: (
    <>
      <circle cx="16" cy="42" r="11" fill="none" stroke={C.tealDeep} strokeWidth="3.4" />
      <circle cx="48" cy="42" r="11" fill="none" stroke={C.tealDeep} strokeWidth="3.4" />
      <path d="M16 42 28 22h12l8 20M28 22 36 42H16M40 22h8" fill="none" stroke={C.teal} strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round" />
    </>
  ),
  ball: (
    <>
      {shade('M32 10a22 22 0 1 1 0 44 22 22 0 1 1 0-44z', C.coral)}
      <path d="M14 24c10 4 26 4 36 0M14 40c10-4 26-4 36 0" fill="none" stroke={C.cream} strokeWidth="3.2" />
      <path d="M32 10c-6 10-6 34 0 44M32 10c6 10 6 34 0 44" fill="none" stroke={C.sky} strokeWidth="3.2" />
    </>
  ),
  mango: (
    <>
      {shade('M46 14c8 8 8 24-2 34-8 8-20 8-26 0-8-10-4-24 6-32 8-6 16-8 22-2z', C.sunflower)}
      <ellipse cx="48" cy="16" rx="7" ry="3" fill={C.leaf} transform="rotate(-36 48 16)" />
    </>
  ),
  butterfly: (
    <>
      <ellipse cx="20" cy="24" rx="14" ry="12" fill={C.violet} />
      <ellipse cx="44" cy="24" rx="14" ry="12" fill={C.violet} />
      <ellipse cx="22" cy="42" rx="11" ry="10" fill={C.pink} />
      <ellipse cx="42" cy="42" rx="11" ry="10" fill={C.pink} />
      <ellipse cx="32" cy="34" rx="3.4" ry="16" fill={C.ink} stroke="none" />
      <circle cx="20" cy="24" r="3" fill={C.sunflower} stroke="none" />
      <circle cx="44" cy="24" r="3" fill={C.sunflower} stroke="none" />
    </>
  ),
  dog: (
    <>
      {shade('M18 30c0-10 8-16 16-16 10 0 16 6 16 14 6 2 10 8 8 14-8 8-28 10-38 2-4-4-4-10-2-14z', C.wood)}
      <ellipse cx="16" cy="24" rx="7" ry="10" fill={C.woodDeep} />
      <ellipse cx="46" cy="22" rx="6" ry="9" fill={C.woodDeep} />
      <circle cx="28" cy="28" r="2" fill={C.ink} stroke="none" />
      <circle cx="38" cy="28" r="2" fill={C.ink} stroke="none" />
      <ellipse cx="42" cy="36" rx="2.4" ry="1.8" fill={C.ink} stroke="none" />
    </>
  ),
  cat: (
    <>
      {shade('M18 32c0-10 8-16 16-16s16 6 16 16c4 8 0 16-16 18S14 42 18 32z', C.coral)}
      <path d="M20 22 16 8l12 10M44 22 50 8 38 18" fill={C.coralDeep} />
      <circle cx="26" cy="30" r="2" fill={C.ink} stroke="none" />
      <circle cx="38" cy="30" r="2" fill={C.ink} stroke="none" />
      <path d="M48 40c8 2 10 10 4 14" fill="none" stroke={C.coralDeep} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  tomato: (
    <>
      {shade('M32 20c-12 0-20 10-20 20 0 12 8 18 20 18s20-6 20-18c0-10-8-20-20-20z', C.coral)}
      <path d="M32 20 26 11h12zM21 18l7 6M43 18l-7 6" fill={C.leaf} />
    </>
  ),
  sun: (
    <>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
        <rect key={d} x="29" y="4" width="6" height="12" rx="3" fill={C.sunflowerDeep} transform={`rotate(${d} 32 32)`} />
      ))}
      {shade('M32 16a16 16 0 1 1 0 32 16 16 0 1 1 0-32z', C.sunflower)}
    </>
  ),
  moon: (
    <>
      <circle cx="30" cy="32" r="20" fill={C.sunflower} />
      <circle cx="40" cy="28" r="16" fill={C.cream} stroke="none" />
      <circle cx="22" cy="26" r="2.6" fill={C.sunflowerDeep} stroke="none" />
      <circle cx="18" cy="38" r="2" fill={C.sunflowerDeep} stroke="none" />
    </>
  ),
  turtle: (
    <>
      {shade('M16 34c0-12 8-20 16-20s16 8 16 20-8 16-16 16-16-4-16-16z', C.leaf)}
      <path d="M32 16v32M18 28h28M20 40h24" stroke={C.leafDeep} strokeWidth="1.8" />
      <circle cx="50" cy="30" r="7" fill={C.leafDeep} />
      <circle cx="52" cy="28" r="1.5" fill={C.ink} stroke="none" />
    </>
  ),
  crocodile: (
    <>
      {shade('M6 36c10-12 24-14 36-10 8 2 14 6 18 10-8 2-12 1-16-1-6 8-20 12-32 6-6-2-8-4-6-5z', C.leafDeep)}
      <path d="M42 28c10-3 18 1 20 8-8 2-14 1-20-2" fill={C.leaf} />
      <circle cx="52" cy="30" r="1.7" fill={C.ink} stroke="none" />
      <path d="M16 44v7M28 46v7" stroke={C.leaf} strokeWidth="2.6" strokeLinecap="round" />
    </>
  ),
  car: (
    <>
      {shade('M8 36h48l-5-13H22L14 36z', C.sky)}
      <path d="M22 23h20l5 11H16z" fill={C.skyDeep} />
      <circle cx="20" cy="42" r="6" fill={C.ink} />
      <circle cx="46" cy="42" r="6" fill={C.ink} />
    </>
  ),
  taxi: (
    <>
      {shade('M8 36h48l-5-13H22L14 36z', C.sunflower)}
      <path d="M22 23h20l5 11H16z" fill={C.sunflowerDeep} />
      <rect x="27" y="15" width="12" height="7" rx="1.5" fill={C.coral} />
      <circle cx="20" cy="42" r="6" fill={C.ink} />
      <circle cx="46" cy="42" r="6" fill={C.ink} />
    </>
  ),
  bee: (
    <>
      <ellipse cx="20" cy="20" rx="11" ry="7" fill={C.sky} />
      <ellipse cx="44" cy="20" rx="11" ry="7" fill={C.sky} />
      {shade('M32 22c-11 0-17 8-17 16s6 14 17 14 17-6 17-14-6-16-17-16z', C.sunflower)}
      <path d="M17 34h30M19 42h26" stroke={C.ink} strokeWidth="3.4" />
      <circle cx="40" cy="30" r="1.8" fill={C.ink} stroke="none" />
    </>
  ),
  ladybug: (
    <>
      {shade('M32 16c-12 0-20 10-20 20 0 12 8 18 20 18s20-6 20-18c0-10-8-20-20-20z', C.coral)}
      <path d="M32 16v38" stroke={C.ink} strokeWidth="2" />
      <circle cx="32" cy="18" r="7" fill={C.ink} />
      <circle cx="22" cy="32" r="3" fill={C.ink} stroke="none" />
      <circle cx="42" cy="32" r="3" fill={C.ink} stroke="none" />
    </>
  ),
  orange: (
    <>
      {shade('M32 16a18 18 0 1 1 0 36 18 18 0 1 1 0-36z', '#f0a03a')}
      <ellipse cx="40" cy="16" rx="6" ry="3.2" fill={C.leaf} transform="rotate(24 40 16)" />
    </>
  ),
  duck: (
    <>
      {shade('M14 36c0-10 8-16 18-16 12 0 18 8 18 16 0 10-8 16-18 16S14 46 14 36z', C.sunflower)}
      <circle cx="42" cy="24" r="10" fill={C.sunflower} />
      <path d="M50 24h11l-5 5H50z" fill={C.coral} />
      <circle cx="44" cy="22" r="1.8" fill={C.ink} stroke="none" />
    </>
  ),
  rooster: (
    <>
      {shade('M16 38c0-10 8-16 16-16 10 0 16 6 16 14 6 0 10 4 8 10-8 8-26 10-36 2-4-4-6-6-4-10z', C.coral)}
      <circle cx="40" cy="24" r="9" fill={C.coral} />
      <path d="M34 14c2-7 9-8 11-3M40 12c4-6 10-4 10 1" fill={C.coralDeep} />
      <path d="M48 26h9l-5 5h-4z" fill={C.sunflower} />
      <path d="M14 42c-7 3-8 10-3 13 6-2 10-7 12-11" fill={C.violet} />
    </>
  ),
  'face-happy': (
    <>
      {shade('M32 10a22 22 0 1 1 0 44 22 22 0 1 1 0-44z', C.sunflower)}
      <circle cx="24" cy="28" r="2.6" fill={C.ink} stroke="none" />
      <circle cx="40" cy="28" r="2.6" fill={C.ink} stroke="none" />
      <path d="M22 38q10 10 20 0" fill="none" stroke={C.ink} strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  'face-surprised': (
    <>
      {shade('M32 10a22 22 0 1 1 0 44 22 22 0 1 1 0-44z', C.sunflower)}
      <circle cx="24" cy="26" r="3.2" fill={C.ink} stroke="none" />
      <circle cx="40" cy="26" r="3.2" fill={C.ink} stroke="none" />
      <ellipse cx="32" cy="40" rx="5" ry="6.5" fill={C.ink} stroke="none" />
    </>
  ),
  sunflower: (
    <>
      {Array.from({ length: 12 }, (_, i) => (
        <ellipse key={i} cx="32" cy="14" rx="5" ry="11" fill={C.sunflower} transform={`rotate(${i * 30} 32 32)`} />
      ))}
      <circle cx="32" cy="32" r="11" fill={C.woodDeep} />
    </>
  ),
  daisy: (
    <>
      {Array.from({ length: 10 }, (_, i) => (
        <ellipse key={i} cx="32" cy="16" rx="5" ry="12" fill="#f7dce6" transform={`rotate(${i * 36} 32 32)`} />
      ))}
      <circle cx="32" cy="32" r="8" fill={C.sunflower} />
    </>
  ),
  pencil: (
    <>
      {shade('M14 46 42 18l8 8-28 28H14z', C.sky)}
      <path d="M42 18 50 10l8 8-8 8z" fill={C.pink} />
      <path d="M14 46h8v8h-8z" fill={C.wood} />
      <path d="M14 54 10 58l8-2z" fill={C.ink} />
    </>
  ),
  notebook: (
    <>
      {shade('M16 10h30a4 4 0 0 1 4 4v40H20a4 4 0 0 1-4-4z', C.teal)}
      <path d="M22 10v44" stroke={C.cream} strokeWidth="3" />
      <path d="M28 22h16M28 30h16M28 38h12" stroke={C.cream} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  bread: (
    <>
      {shade('M12 30c0-12 10-18 20-18s20 6 20 18v16H12z', C.wood)}
      <path d="M12 30c4-8 12-12 20-12s16 4 20 12" fill={C.sunflower} />
    </>
  ),
  egg: <>{shade('M32 10c-10 0-16 14-16 26 0 12 7 18 16 18s16-6 16-18c0-12-6-26-16-26z', C.egg)}</>,
  milk: (
    <>
      {shade('M18 18h28v36H18z', C.sky)}
      <path d="M18 18 32 8l14 10" fill={C.skyDeep} />
      <rect x="23" y="30" width="18" height="12" rx="2" fill={C.cream} stroke="none" />
    </>
  ),
  soap: (
    <>
      {shade('M12 26h40a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6H12a6 6 0 0 1-6-6V32a6 6 0 0 1 6-6z', C.teal)}
      <circle cx="48" cy="20" r="5" fill={C.sky} />
      <circle cx="54" cy="14" r="3.2" fill={C.sky} />
    </>
  ),
  riceplant: (
    <>
      <path d="M24 56c2-16 4-28 8-40" fill="none" stroke={C.leafDeep} strokeWidth="2.6" />
      <path d="M32 56V14" fill="none" stroke={C.leafDeep} strokeWidth="2.8" />
      <path d="M40 56c-2-16-4-28-8-40" fill="none" stroke={C.leafDeep} strokeWidth="2.6" />
      <path d="M32 28c-16 2-22 10-20 16 10-2 16-8 20-16z" fill={C.leaf} />
      <path d="M32 34c16 2 22 10 20 16-10-2-16-8-20-16z" fill={C.leafDeep} />
      <path d="M28 22c-6 8-4 16 2 18" fill="none" stroke={C.sunflowerDeep} strokeWidth="2.2" />
      <path d="M36 20c6 8 4 16-2 18" fill="none" stroke={C.sunflowerDeep} strokeWidth="2.2" />
      {[
        [22, 30],
        [20, 36],
        [24, 38],
        [42, 28],
        [44, 34],
        [40, 36],
        [30, 18],
        [34, 16],
        [32, 22],
      ].map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="2.2" ry="3.6" fill={C.sunflower} transform={`rotate(20 ${x} ${y})`} />
      ))}
    </>
  ),
  grasshopper: (
    <>
      {shade('M14 34c6-8 18-12 28-8 6 2 8 8 6 12-8 6-24 6-32 0-3-2-4-3-2-4z', C.leaf)}
      <circle cx="44" cy="26" r="7" fill={C.leafDeep} />
      <circle cx="46" cy="24" r="1.6" fill={C.ink} stroke="none" />
      <path d="M20 40 8 54M28 42 20 56M38 40l16 10" stroke={C.leafDeep} strokeWidth="2.8" strokeLinecap="round" />
      <path d="M40 20c6-10 14-12 18-6" fill="none" stroke={C.leafDeep} strokeWidth="2.2" />
    </>
  ),
  frog: (
    <>
      {shade('M14 36c0-10 8-16 18-16s18 6 18 16-8 16-18 16-18-6-18-16z', C.leaf)}
      <circle cx="22" cy="22" r="8" fill={C.leaf} />
      <circle cx="42" cy="22" r="8" fill={C.leaf} />
      <circle cx="22" cy="22" r="3.2" fill={C.cream} stroke="none" />
      <circle cx="42" cy="22" r="3.2" fill={C.cream} stroke="none" />
      <circle cx="23" cy="22" r="1.7" fill={C.ink} stroke="none" />
      <circle cx="43" cy="22" r="1.7" fill={C.ink} stroke="none" />
    </>
  ),
  snake: (
    <>
      <path d="M10 46c6-4 8-14 16-16 8-2 10 8 16 8 8 0 10-12 18-10" fill="none" stroke={C.leafDeep} strokeWidth="9" strokeLinecap="round" />
      <path d="M10 46c6-4 8-14 16-16 8-2 10 8 16 8 8 0 10-12 18-10" fill="none" stroke={C.leaf} strokeWidth="5.5" strokeLinecap="round" />
      <circle cx="50" cy="28" r="6.5" fill={C.leaf} />
      <circle cx="52" cy="26" r="1.6" fill={C.ink} stroke="none" />
    </>
  ),
  flour: (
    <>
      {shade('M18 24h28l5 30H13z', '#e8c99a')}
      <path d="M18 24c3-8 9-12 14-12s11 4 14 12" fill={C.woodDeep} />
      <path d="M24 36h16M22 44h20" stroke={C.woodDeep} strokeWidth="2.2" />
    </>
  ),
  sugar: (
    <>
      {[
        [16, 28],
        [28, 24],
        [40, 28],
        [22, 40],
        [34, 40],
      ].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="12" height="12" rx="2" fill="#d4b56a" />
      ))}
    </>
  ),
  rice: (
    <>
      {shade('M10 28c2 16 10 26 22 26s20-10 22-26z', C.teal)}
      <ellipse cx="32" cy="28" rx="22" ry="9" fill={C.paper} />
      <ellipse cx="32" cy="26" rx="16" ry="6" fill={C.egg} stroke="none" />
      {[
        [24, 25],
        [32, 23],
        [40, 25],
        [28, 28],
        [36, 28],
      ].map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="3.2" ry="1.7" fill={C.sunflower} stroke="none" />
      ))}
    </>
  ),
} as const satisfies Record<string, ReactNode>

export type PictureName = keyof typeof DRAWINGS
export const PICTURE_NAMES = Object.keys(DRAWINGS) as PictureName[]

export function Picture({ name, className, style }: { name: PictureName; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden="true">
      <g stroke={C.cream} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" paintOrder="stroke">
        {DRAWINGS[name]}
      </g>
    </svg>
  )
}
