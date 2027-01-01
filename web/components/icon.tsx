import type { IconSvgElement } from '@hugeicons/react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowTurnBackwardIcon,
  ArrowTurnForwardIcon,
  ArrowUp01Icon,
  BrainIcon,
  Cancel01Icon,
  Cards01Icon,
  Cards02Icon,
  CubeIcon,
  DiceIcon,
  EraserIcon,
  Flag02Icon,
  GiftIcon,
  GridIcon,
  HelpSquareIcon,
  HotAirBalloonIcon,
  Image01Icon,
  Link01Icon,
  LockKeyIcon,
  MaximizeScreenIcon,
  MinimizeScreenIcon,
  PauseIcon,
  PlayCircleIcon,
  PlayIcon,
  PuzzleIcon,
  RankingIcon,
  RefreshIcon,
  Road01Icon,
  RunningShoesIcon,
  SearchAreaIcon,
  SearchFocusIcon,
  ShoppingBasket01Icon,
  SortingOneNineIcon,
  SquareUnlock01Icon,
  TestTube01Icon,
  TextSquareIcon,
  Tick02Icon,
  TicTacToeIcon,
  WorkoutBattleRopesIcon,
} from '#icons-solid'
import {
  AlertCircleIcon,
  ArrowLeft02Icon,
  ArrowRight02Icon,
  BookOpen01Icon,
  Books01Icon,
  Cancel01Icon as CloseIcon,
  LinkSquare02Icon,
  Menu01Icon,
  MoreHorizontalIcon,
  Mortarboard01Icon,
  Search02Icon,
} from '#icons-stroke'
import type { Mode } from '../../shared/modes.ts'

/**
 * The only file that imports Hugeicons. `#icons-solid` and `#icons-stroke` come from `proIcons()` in scripts/icons-pro.ts: the Pro icons when they are there, else the free ones.
 * A new icon needs a name that the free set has, and its file in PRO_FILES.
 */
export const ICONS = {
  // On the board and on main buttons: solid.
  back: ArrowLeft01Icon,
  next: ArrowRight01Icon,
  again: RefreshIcon,
  pause: PauseIcon,
  play: PlayIcon,
  full: MaximizeScreenIcon,
  small: MinimizeScreenIcon,
  right: Tick02Icon,
  wrong: Cancel01Icon,
  erase: EraserIcon,
  forward: ArrowUp01Icon,
  turnLeft: ArrowTurnBackwardIcon,
  turnRight: ArrowTurnForwardIcon,
  // On pages: lines.
  return: ArrowLeft02Icon,
  open: ArrowRight02Icon,
  search: Search02Icon,
  menu: Menu01Icon,
  more: MoreHorizontalIcon,
  close: CloseIcon,
  notice: AlertCircleIcon,
  outside: LinkSquare02Icon,
  guide: BookOpen01Icon,
  curriculum: Mortarboard01Icon,
  sources: Books01Icon,
} satisfies Record<string, IconSvgElement>
/** Stands for a game until its picture is delivered. */
export const GAME_ICONS: Record<Mode, IconSvgElement> = {
  lab: TestTube01Icon,
  tool: PuzzleIcon,
  model: CubeIcon,
  clip: PlayCircleIcon,
  cards: Cards01Icon,
  quiz: HelpSquareIcon,
  tug: WorkoutBattleRopesIcon,
  race: RunningShoesIcon,
  climb: Flag02Icon,
  balloon: HotAirBalloonIcon,
  lane: Road01Icon,
  snakes: DiceIcon,
  boxes: GiftIcon,
  ladder: RankingIcon,
  grid: TicTacToeIcon,
  memory: Cards02Icon,
  match: Link01Icon,
  unscramble: TextSquareIcon,
  wordsearch: SearchAreaIcon,
  crossword: GridIcon,
  secret: LockKeyIcon,
  sort: ShoppingBasket01Icon,
  order: SortingOneNineIcon,
  boss: BrainIcon,
  reveal: Image01Icon,
  spot: SearchFocusIcon,
  escape: SquareUnlock01Icon,
}
/** Lines are at least 2 wide, to be seen from the back of the class. A solid icon has no lines, and a width would make it fat. */
const draw = (icon: IconSvgElement, size: number | string, className?: string) => {
  const lines = icon.every(([, shape]) => 'stroke' in shape) ? Math.max(2, ...icon.map(([, shape]) => Number(shape.strokeWidth ?? 0))) : undefined
  return <HugeiconsIcon icon={icon} size={size} {...(lines ? { strokeWidth: lines } : {})} className={className} aria-hidden="true" />
}
export const Icon = ({ name, size = 40, className }: { name: keyof typeof ICONS; size?: number | string; className?: string }) =>
  draw(ICONS[name], size, className)
export const GameIcon = ({ mode, size = '100%', className }: { mode: Mode; size?: number | string; className?: string }) =>
  draw(GAME_ICONS[mode], size, className)
