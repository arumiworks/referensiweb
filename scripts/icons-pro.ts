import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { brotliCompressSync, brotliDecompressSync } from 'node:zlib'
import type { Plugin } from 'vite'

/**
 * Hugeicons Pro without a package or a key. Their licence lets the finished app show Pro icons, and keeps the icon files themselves out of a project
 * with an open licence like ours. So the few icons that the app uses travel as one line of text: in the file `.hugeicons-pro.txt`, which git ignores,
 * and as the secret HUGEICONS_PRO for the deploy. Without that line the app is built with the free icons of the same names.
 *
 * Make the line from the download: node scripts/icons-pro.ts <hugeicons-pro.zip>
 */
type Style = 'solid' | 'stroke'
type Shape = [tag: string, attributes: Record<string, string>]
export type ProIcons = Record<Style, Record<string, Shape[]>>
const LINE = '.hugeicons-pro.txt'

/** The name in web/components/icon.tsx, and its file in the download, under Rounded/Solid or Rounded/Stroke. */
export const PRO_FILES: Record<Style, Record<string, string>> = {
  solid: {
    ArrowLeft01Icon: 'Arrows (Round)/arrow-left-01-round',
    ArrowRight01Icon: 'Arrows (Round)/arrow-right-01-round',
    ArrowTurnBackwardIcon: 'Arrows (Round)/arrow-turn-backward-round',
    ArrowTurnForwardIcon: 'Arrows (Round)/arrow-turn-forward-round',
    ArrowUp01Icon: 'Arrows (Round)/arrow-up-01-round',
    BrainIcon: 'Education/brain',
    Cancel01Icon: 'Mathematics/multiplication-sign',
    Cards01Icon: 'Game & Sports/cards-01',
    Cards02Icon: 'Game & Sports/cards-02',
    CubeIcon: 'Mathematics/cube',
    DiceIcon: 'Game & Sports/dice',
    EraserIcon: 'Edit Formatting/eraser',
    Flag02Icon: 'Location Map/flag-02',
    GiftIcon: 'Education/gift',
    GridIcon: 'Edit Formatting/grid',
    HelpSquareIcon: 'Alert Notification/help-square',
    HotAirBalloonIcon: 'Transportation/hot-air-balloon',
    Image01Icon: 'Image Camera Video/image-01',
    Link01Icon: 'Link Unlink/link-01',
    LockKeyIcon: 'Security/lock-key',
    MaximizeScreenIcon: 'Edit Formatting/maximize-screen',
    MinimizeScreenIcon: 'Edit Formatting/minimize-screen',
    PauseIcon: 'Media/pause',
    PlayCircleIcon: 'Image Camera Video/play-circle',
    PlayIcon: 'Media/play',
    PuzzleIcon: 'Game & Sports/puzzle',
    RankingIcon: 'Award Reward/ranking',
    RefreshIcon: 'Edit Formatting/refresh',
    Road01Icon: 'Location Map/road-01',
    RunningShoesIcon: 'Gym Fitness/running-shoes',
    SearchAreaIcon: 'Search/search-area',
    SearchFocusIcon: 'Search/search-focus',
    ShoppingBasket01Icon: 'E-Commerce/shopping-basket-01',
    SortingOneNineIcon: 'Filter Sorting/sorting-1-9',
    SquareUnlock01Icon: 'Security/square-unlock-01',
    TestTube01Icon: 'Education/test-tube-01',
    TextSquareIcon: 'Edit Formatting/text-square',
    Tick02Icon: 'Check Validation/tick-02',
    TicTacToeIcon: 'Game & Sports/tic-tac-toe',
    WorkoutBattleRopesIcon: 'Gym Fitness/workout-battle-ropes',
  },
  stroke: {
    AlertCircleIcon: 'Alert Notification/alert-circle',
    ArrowLeft02Icon: 'Arrows (Round)/arrow-left-02-round',
    ArrowRight02Icon: 'Arrows (Round)/arrow-right-02-round',
    BookOpen01Icon: 'Education/book-open-01',
    Books01Icon: 'Education/books-01',
    Cancel01Icon: 'Mathematics/multiplication-sign',
    LinkSquare02Icon: 'Link Unlink/link-square-02',
    Menu01Icon: 'More Menu/menu-01',
    MoreHorizontalIcon: 'More Menu/more-horizontal',
    Mortarboard01Icon: 'Education/mortarboard-01',
    Search02Icon: 'Search/search-02',
  },
}

const camel = (s: string) => s.replace(/-(\w)/g, (_, c: string) => c.toUpperCase())
/** Two digits are a fortieth of a pixel at the largest size we draw, and take a third off the line. */
const short = (path: string) => path.replace(/\d+\.\d{3,}(?!\.)/g, (n) => String(Number(Number(n).toFixed(2))))
/** The shapes of one file. The dark ink of the download becomes the colour of the text around the icon. */
export function shapesOf(svg: string): Shape[] {
  const inside = svg.replace(/^[\s\S]*?<svg[^>]*>/, '')
  return [...inside.matchAll(/<(path|circle|ellipse|rect|line|polyline|polygon)\b([^>]*?)\/?>/g)].map(([, tag, rest], key) => [
    tag!,
    Object.fromEntries([
      ...[...rest!.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [
        camel(name!),
        /^#141b34$/i.test(value!) ? 'currentColor' : name === 'd' ? short(value!) : value!,
      ]),
      ['key', String(key)],
    ]),
  ])
}
export const pack = (icons: ProIcons) => brotliCompressSync(JSON.stringify(icons)).toString('base64')
export const unpack = (line: string) => JSON.parse(brotliDecompressSync(Buffer.from(line.trim(), 'base64')).toString()) as ProIcons

/** Gives `#icons-solid` and `#icons-stroke`: the Pro icons of the line, else the Pro package when it is installed, and the free set for every name that is left. */
export function proIcons(line = process.env.HUGEICONS_PRO || (existsSync(LINE) ? readFileSync(LINE, 'utf8') : '')): Plugin {
  const icons = line.trim() ? unpack(line) : undefined
  const sourceOf = (style: Style) => {
    const pack = `@hugeicons-pro/core-${style}-rounded`
    if (!icons && existsSync(`node_modules/${pack}`)) return `export * from '${pack}'`
    return [
      "export * from '@hugeicons/core-free-icons'",
      ...Object.entries(icons?.[style] ?? {}).map(([name, shapes]) => `export const ${name} = ${JSON.stringify(shapes)}`),
    ].join('\n')
  }
  return {
    name: 'icons-pro',
    // The resolved id must not contain #, or the browser treats the rest as a URL fragment and the module never loads.
    resolveId: (id) => (/^#icons-(solid|stroke)$/.test(id) ? `\0icons-${id.slice(7)}` : undefined),
    load: (id) => (id.startsWith('\0icons-') ? sourceOf(id.slice(7) as Style) : undefined),
    buildStart() {
      this.info(
        icons
          ? `Hugeicons Pro, ${Object.values(icons).reduce((n, set) => n + Object.keys(set).length, 0)} icons`
          : 'No HUGEICONS_PRO, free icons unless the Pro package is installed',
      )
    },
  }
}

if (import.meta.main) {
  const zip = process.argv[2]
  if (!zip) throw new Error('Say where the download is: node scripts/icons-pro.ts <hugeicons-pro.zip>')
  const icons: ProIcons = { solid: {}, stroke: {} }
  for (const [style, folder] of [
    ['solid', 'Solid'],
    ['stroke', 'Stroke'],
  ] as const)
    for (const [name, file] of Object.entries(PRO_FILES[style])) {
      // `unzip` reads [ and * as patterns, and no name here has them.
      const shapes = shapesOf(execFileSync('unzip', ['-p', zip, `Rounded/${folder}/${file}.svg`], { encoding: 'utf8' }))
      if (!shapes.length) throw new Error(`Empty: ${folder}/${file}`)
      icons[style][name] = shapes
    }
  const line = pack(icons)
  // GitHub takes at most 48 KB for one secret.
  if (line.length > 48_000) throw new Error(`The line has ${line.length} letters, a secret holds 48 000. Take out icons that the app no longer uses`)
  writeFileSync(LINE, line)
  console.log(
    `${LINE}: ${Object.keys(icons.solid).length} solid and ${Object.keys(icons.stroke).length} stroke icons, ${line.length} letters. Put the same text in the secret HUGEICONS_PRO.`,
  )
}
