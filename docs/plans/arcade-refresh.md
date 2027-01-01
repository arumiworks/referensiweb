# Arcade refresh

Goal: the paper look, 16 by 9 play boards, shadcn and Hugeicons, five new games, and the visual queue from the owner package of 2 January 2027.

Branch: `visual/arcade-refresh-7d9a`, from `main` after pull request 7 merged.

## Phases

| Phase | State |
|---|---|
| 0 Get ready | Done. Baseline `pnpm verify` passed on `516fb34` |
| 1 Visuals, touch, documents | Done. `pnpm visuals` reports 38 delivered and 132 open |
| 2 Deploy and local work | Done. Media 404, commit on meta, check-live, one `pnpm dev` |
| 3 Base of the new look | Next |
| 4 Play board | Open |
| 5 Five new games, Pilah for two teams | Open |
| 6 Pages | Open |
| 7 Clean up | Open |
| 8 Check and report | Open |

## Not true yet

- Screens still run on Carbon until phase 7. `DESIGN.md` describes the goal.
- `@cloudflare/vite-plugin` 2 no longer reads `wrangler.jsonc` and would change `pnpm build` and `wrangler deploy`, so `pnpm dev` starts Vite and `wrangler dev` together.
- Game pictures other than `game-tug` and `game-sort` are still open.
- The 12 old covers stay on the site until the paper versions are installed.
- Anatomy GLBs from BodyParts3D are not installed yet.
