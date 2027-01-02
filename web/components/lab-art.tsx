import type { ReactNode } from 'react'

const f = { fill: '#161616', stroke: 'none' }
/** One small line drawing for each lab and tool, on a 120 by 60 field. */
export const LAB_ART: Record<string, ReactNode> = {
  circuit: (
    <>
      <path d="M30 45V15H90V45H66M54 45H30" />
      <circle cx="60" cy="15" r="7" fill="#fff" />
      <path d="m55 10 10 10m0-10L55 20M54 38v14M66 41v8" />
    </>
  ),
  projectile: (
    <>
      <path d="M15 50Q55-22 100 50" strokeDasharray="3 4" />
      <circle cx="57" cy="14" r="4" {...f} />
      <path d="M10 50H110" />
    </>
  ),
  ph: (
    <>
      <path d="M48 8V44a8 8 0 0 0 24 0V8M44 8H76M48 28H72" />
      <circle cx="60" cy="40" r="2" {...f} />
      <circle cx="66" cy="34" r="1.5" {...f} />
    </>
  ),
  density: (
    <>
      <path d="M30 12V50H90V12M30 24H90" />
      <rect x="42" y="17" width="14" height="14" fill="#fff" />
      <rect x="66" y="36" width="14" height="14" {...f} />
    </>
  ),
  moon: (
    <>
      <circle cx="60" cy="30" r="20" />
      <path d="M60 10a20 20 0 0 1 0 40 26 26 0 0 0 0-40" {...f} />
    </>
  ),
  planets: (
    <>
      <circle cx="60" cy="30" r="6" {...f} />
      <ellipse cx="60" cy="30" rx="26" ry="13" />
      <ellipse cx="60" cy="30" rx="46" ry="23" />
      <circle cx="84" cy="25" r="3" {...f} />
      <circle cx="18" cy="40" r="4" fill="#fff" />
    </>
  ),
  pendulum: (
    <>
      <path d="M40 8H80M60 8 78 42M60 8V46" strokeDasharray="0" />
      <circle cx="78" cy="44" r="6" {...f} />
    </>
  ),
  sound: <path d="M10 30q8-28 16 0t16 0 16 0 16 0 16 0 16 0" />,
  mirror: (
    <>
      <path d="M60 6V54M34 46V20m0-4-4 6h8zM86 46V20m0-4-4 6h8z" />
      <path d="M34 20H86" strokeDasharray="3 3" />
    </>
  ),
  pressure: (
    <>
      <path d="M15 42H105M44 42V20H76V42" />
      <path d="M60 4V16m0 0-4-5m4 5 4-5" />
    </>
  ),
  thermometer: (
    <>
      <path d="M54 38V12a6 6 0 0 1 12 0V38a9 9 0 1 1-12 0z" />
      <path d="M60 44V22" strokeWidth="4" />
    </>
  ),
  dice: (
    <>
      <rect x="28" y="15" width="28" height="28" rx="4" />
      <rect x="64" y="15" width="28" height="28" rx="4" />
      {[
        [42, 29],
        [71, 22],
        [78, 29],
        [85, 36],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2.6" {...f} />
      ))}
    </>
  ),
  stats: (
    <>
      <path d="M20 50H100M32 50V30M46 50V18M60 50V24M74 50V12M88 50V36" strokeWidth="6" strokeLinecap="butt" />
      <path d="M18 26H102" strokeDasharray="4 3" />
    </>
  ),
  pythagoras: (
    <>
      <path d="M44 46H76L44 20zM44 40h6v6" />
      <path d="M44 46V56H76V46M44 20H30V46H44" strokeDasharray="2 2" />
    </>
  ),
  'line-graph': (
    <>
      <path d="M60 6V54M20 30H100" strokeWidth="1" />
      <path d="M28 50 92 10" strokeWidth="2.4" />
    </>
  ),
  transform: (
    <>
      <path d="M24 44H50L24 24z" fill="#fff" />
      <path d="M96 44H70L96 24z" {...f} />
      <path d="M60 8V52" strokeDasharray="3 3" />
    </>
  ),
  area: (
    <>
      <path d="M36 12H84V48H36zM48 12V48M60 12V48M72 12V48M36 24H84M36 36H84" />
    </>
  ),
  cuboid: <path d="M40 24 60 14 80 24V42L60 52 40 42zM40 24 60 34 80 24M60 34V52" />,
  angle: (
    <>
      <path d="M92 48H34L74 10" />
      <path d="M56 48A22 22 0 0 0 50 33" />
    </>
  ),
  'number-line': (
    <>
      <path d="M12 36H108M24 32v8M36 32v8M48 32v8M60 32v8M72 32v8M84 32v8M96 32v8" />
      <path d="M36 30Q54 8 72 30m0 0-6-2m6 2 1-7" />
    </>
  ),
  fraction: (
    <>
      <circle cx="60" cy="30" r="22" />
      <path d="M60 30V8A22 22 0 0 1 82 30z" {...f} />
      <path d="M38 30H82M60 8V52" />
    </>
  ),
  binary: (
    <>
      {[24, 44, 64, 84].map((x, i) => (
        <circle key={x} cx={x + 6} cy="30" r="8" fill={i % 2 ? '#fff' : '#161616'} />
      ))}
    </>
  ),
  logic: (
    <>
      <path d="M48 14H60a16 16 0 0 1 0 32H48zM30 23H48M30 37H48M76 30H92" />
      <circle cx="97" cy="30" r="5" {...f} />
    </>
  ),
  sorting: <path d="M28 50V38M42 50V30M56 50V22M70 50V16M84 50V8" strokeWidth="8" strokeLinecap="butt" />,
  lever: (
    <>
      <path d="M20 38 100 26M60 32 52 50H68z" />
      <rect x="24" y="21" width="14" height="14" {...f} />
      <rect x="86" y="18" width="8" height="8" fill="#fff" />
    </>
  ),
  spring: (
    <>
      <path d="M44 6H76M60 6v5l-7 3 14 5-14 5 14 5-14 5 7 3v4" />
      <rect x="52" y="41" width="16" height="13" {...f} />
    </>
  ),
  force: (
    <>
      <rect x="48" y="20" width="24" height="24" />
      <path d="M16 32H42m0 0-6-5m6 5-6 5M104 32H78m0 0 6-5m-6 5 6 5M20 46H100" />
    </>
  ),
  'color-mix': (
    <>
      <circle cx="50" cy="24" r="15" />
      <circle cx="70" cy="24" r="15" />
      <circle cx="60" cy="40" r="15" />
      <path d="M60 22.500a8 8 0 0 1 4 6 12 12 0 0 1-8 0 8 8 0 0 1 4-6" {...f} />
    </>
  ),
  matter: (
    <>
      {Array.from({ length: 12 }, (_, i) => (
        <circle key={i} cx={22 + (i % 4) * 7} cy={24 + Math.floor(i / 4) * 7} r="2.6" {...f} />
      ))}
      {[
        [60, 40],
        [66, 34],
        [70, 42],
        [56, 33],
        [90, 14],
        [102, 30],
        [88, 44],
        [106, 48],
      ].map(([x, y]) => (
        <circle key={`${x}`} cx={x} cy={y} r="2.6" />
      ))}
    </>
  ),
  'food-web': (
    <>
      <circle cx="20" cy="30" r="7" {...f} />
      <circle cx="60" cy="30" r="7" />
      <circle cx="100" cy="30" r="7" />
      <path d="M30 30H49m0 0-5-4m5 4-5 4M70 30H89m0 0-5-4m5 4-5 4" />
    </>
  ),
  weight: (
    <>
      <path d="M10 50Q60 38 110 50" />
      <circle cx="60" cy="14" r="4" />
      <path d="M60 18V30M60 22l-7 5M60 22l7 5M60 30l-5 8M60 30l5 8" />
    </>
  ),
  'map-scale': (
    <>
      <path d="M24 14 48 8 72 14 96 8V46L72 52 48 46 24 52zM48 8V46M72 14V52" />
    </>
  ),
  cipher: (
    <>
      <circle cx="60" cy="30" r="24" />
      <circle cx="60" cy="30" r="14" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <path key={a} transform={`rotate(${a} 60 30)`} d="M60 6V16" />
      ))}
    </>
  ),
  percent: (
    <>
      <path d="M44 48 76 12" strokeWidth="3" />
      <circle cx="46" cy="18" r="7" strokeWidth="3" />
      <circle cx="74" cy="42" r="7" strokeWidth="3" />
    </>
  ),
  riemann: (
    <>
      <path d="M20 50H100M30 50V42H44V50M44 50V34H58V50M58 50V24H72V50M72 50V14H86V50" />
      <path d="M24 46Q66 40 90 6" strokeWidth="2.4" />
    </>
  ),
  trig: (
    <>
      <circle cx="36" cy="30" r="18" />
      <path d="M36 30 49 17V30zM62 30q8-32 16 0t16 0" />
    </>
  ),
  recipe: (
    <>
      <path d="M30 28H90a30 24 0 0 1-60 0zM52 20q-4-6 2-12M68 20q-4-6 2-12" />
    </>
  ),
  zakat: (
    <>
      <path d="M36 26H84L78 50H42zM36 26q24-22 48 0" />
      <circle cx="60" cy="38" r="5" {...f} />
    </>
  ),
  fractal: (
    <>
      <path d="M60 6 90 54H30z" {...f} />
      <path d="M45 30H75L60 54z" fill="#f4f4f4" stroke="none" />
    </>
  ),
  eclipse: (
    <>
      <circle cx="24" cy="30" r="14" />
      <circle cx="64" cy="30" r="5" {...f} />
      <circle cx="96" cy="30" r="9" />
      <path d="M64 25 88 28M64 35 88 32" strokeDasharray="2 2" />
    </>
  ),
  clock: (
    <>
      <circle cx="60" cy="30" r="22" />
      <path d="M60 30V15M60 30 70 36" strokeWidth="2.6" />
    </>
  ),
  balance: (
    <>
      <path d="M60 10V50M46 50H74M28 18H92M28 18 18 36H38zM92 18 82 36H102z" />
    </>
  ),
  robot: (
    <>
      <rect x="42" y="18" width="36" height="28" rx="4" />
      <circle cx="52" cy="30" r="3" {...f} />
      <circle cx="68" cy="30" r="3" {...f} />
      <path d="M60 18V10M54 39H66" />
    </>
  ),
  shop: (
    <>
      <path d="M32 22H88L84 10H36zM36 22V50H84V22M52 50V34H68V50" />
    </>
  ),
  slide: (
    <>
      <path d="M36 8H84V52H36zM52 8V52M68 8V52M36 23H84M36 38H84" />
      <rect x="68" y="38" width="16" height="14" {...f} />
    </>
  ),
  'one-stroke': (
    <>
      <path d="M42 50V26L60 8 78 26V50zL78 26H42L78 50" />
      <circle cx="42" cy="50" r="3" {...f} />
    </>
  ),
  pipes: <path d="M16 18H48a10 10 0 0 1 10 10V34a10 10 0 0 0 10 10H104" strokeWidth="8" strokeLinecap="butt" />,
  congklak: (
    <>
      <rect x="14" y="12" width="92" height="36" rx="18" />
      {[38, 52, 66, 80].flatMap((x) => [22, 38].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" {...f} />))}
    </>
  ),
  ships: (
    <>
      <path d="M60 4V56M14 30H106" strokeWidth="1" />
      <path d="M66 18H92" strokeWidth="6" />
      <path d="m30 38 8 8m0-8-8 8" />
    </>
  ),
  trace: (
    <>
      <path d="M60 8 42 52M60 8 78 52M49 36H71" strokeWidth="4" />
      <circle cx="60" cy="8" r="3.5" fill="#fff" />
    </>
  ),
  music: (
    <>
      <path d="M48 44V14L76 8V38" strokeWidth="2.4" />
      <ellipse cx="42" cy="45" rx="6" ry="4.500" {...f} />
      <ellipse cx="70" cy="39" rx="6" ry="4.500" {...f} />
    </>
  ),
  wheel: (
    <>
      <circle cx="60" cy="32" r="22" />
      <path d="M60 10V54M38 32H82M44.500 16.500 75.500 47.500M75.500 16.500 44.500 47.500" />
      <path d="M55 3H65L60 12z" {...f} />
    </>
  ),
  'odd-one': (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) =>
        i === 4 ? (
          <rect key={i} x="54" y="34" width="13" height="13" {...f} />
        ) : (
          <circle key={i} cx={40.5 + (i % 3) * 20} cy={17 + Math.floor(i / 3) * 23} r="7" />
        ),
      )}
    </>
  ),
  doodle: (
    <>
      <path d="M22 42q12-32 24-8t22-10 14 18" strokeWidth="2.6" />
      <path d="m84 40 14-22 6 4-14 22-7 4z" fill="#fff" />
    </>
  ),
  chain: (
    <>
      <circle cx="28" cy="30" r="12" />
      <circle cx="60" cy="30" r="12" />
      <circle cx="92" cy="30" r="12" />
      <path d="M40 30h8M72 30h8" />
    </>
  ),
  tangram: (
    <>
      <path d="M28 12H92V48H28z" />
      <path d="M28 12 60 48 92 12M28 48h64" />
      <path d="M60 12v36" />
    </>
  ),
  peta: (
    <>
      <path d="M18 38c8-16 18-18 28-10 8-12 22-14 30-4 10-8 22-4 26 8 6 2 10 10 6 16H22c-6-2-8-6-4-10z" />
      <circle cx="78" cy="22" r="5" {...f} />
    </>
  ),
}
