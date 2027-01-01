import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { PRO_FILES, pack, proIcons, shapesOf, unpack } from '../scripts/icons-pro.ts'

const svg =
  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">\n<path fill-rule="evenodd" d="M7.00449 12.5C7 11.9977 6 12 5 12Z" fill="#141B34"/>\n<circle cx="12" cy="12" r="3" stroke="#141B34" stroke-width="1.5"/>\n</svg>'

describe('the Pro icons', () => {
  it('has a file for every icon that the app imports', () => {
    const source = readFileSync('web/components/icon.tsx', 'utf8')
    for (const style of ['solid', 'stroke'] as const) {
      const names = source
        .match(new RegExp(`import \\{([^}]+)\\} from '#icons-${style}'`))![1]!
        .split(',')
        .map((n) => n.trim().split(/\s+/)[0]!)
        .filter(Boolean)
      expect(
        names.filter((n) => !PRO_FILES[style][n]),
        style,
      ).toEqual([])
    }
  })
  it('reads a file, and takes the colour of the text around it', () => {
    expect(shapesOf(svg)).toEqual([
      ['path', { fillRule: 'evenodd', d: 'M7 12.5C7 12 6 12 5 12Z', fill: 'currentColor', key: '0' }],
      ['circle', { cx: '12', cy: '12', r: '3', stroke: 'currentColor', strokeWidth: '1.5', key: '1' }],
    ])
  })
  it('comes out of the line as it went in, and keeps the free icon for a name that is missing', () => {
    const icons = { solid: { PlayIcon: shapesOf(svg) }, stroke: {} },
      line = pack(icons)
    expect(unpack(`${line}\n`)).toEqual(icons)
    const load = proIcons(line).load as (id: string) => string | undefined
    expect(load('\0icons-solid')).toContain('export const PlayIcon = [["path"')
    expect(load('\0icons-stroke')).toBe("export * from '@hugeicons/core-free-icons'")
  })
  it('needs no Pro icons', () => expect((proIcons('').load as (id: string) => string)('\0icons-solid')).toMatch(/^export \* from/))
})
