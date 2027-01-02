import type { Mode } from '../../shared/modes.ts'
import { gameKeyOf, MODES } from '../../shared/modes.ts'
import { GAME_ART } from '../lib/game-art.ts'
import { GameIcon } from './icon.tsx'
import { LAB_ART } from './lab-art.tsx'

/** Ground and ink of each kind of game. The same values as `tints` in visuals/style.json and section 4 of visuals/MASTER.md. */
export const TINTS = {
  jelajah: ['#cfe8ff', '#1b58bf'],
  soal: ['#ffe0d4', '#a83c25'],
  istilah: ['#d7f0e3', '#12705f'],
  kata: ['#ffefc2', '#855a00'],
  susun: ['#e4e0ff', '#5b3fc4'],
} as const
/** The picture of one game, whole. Until it is delivered: its icon, or the drawing of the laboratory or tool, as a cream sticker on the same ground. */
export function GamePicture({
  mode,
  ifp,
  large,
  className = '',
}: {
  mode: Mode
  ifp: { lab?: string | undefined; tool?: string | undefined }
  large?: boolean
  className?: string
}) {
  const art = GAME_ART[gameKeyOf(mode, ifp)],
    [ground, ink] = TINTS[MODES[mode].kind],
    own = mode === 'lab' ? LAB_ART[ifp.lab!] : mode === 'tool' ? LAB_ART[ifp.tool!] : undefined
  return (
    <div className={`grid place-items-center overflow-hidden ${className}`} style={{ background: ground }}>
      {art ? (
        <img src={large ? art.url : art.thumb} alt="" className="size-full object-contain" />
      ) : (
        <div className="grid aspect-square h-[62%] place-items-center rounded-full bg-[#fff7ea] shadow-[0_0.35em_0_rgb(74_42_26/.16)]" style={{ color: ink }}>
          {own ? (
            <svg
              viewBox="0 0 120 60"
              className="w-[78%]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {own}
            </svg>
          ) : (
            <GameIcon mode={mode} className="size-[56%]" />
          )}
        </div>
      )}
    </div>
  )
}
