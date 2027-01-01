# Arcade refresh

Goal: the paper look, 16 by 9 play boards, shadcn and Hugeicons, five new games, and the visual queue from the owner package of 2 January 2027.

Branch: `visual/arcade-refresh-7d9a`, from `main` after pull request 7 merged.

## Phases

| Phase | State |
|---|---|
| 0 Get ready | Done. Baseline `pnpm verify` passed on `516fb34` |
| 1 Visuals, touch, documents | Done. `pnpm visuals` reports 38 delivered and 132 open |
| 2 Deploy and local work | Done. Media 404, commit on meta, check-live, one `pnpm dev` |
| 3 Base of the new look | Done. Hugeicons, page pieces, tokens, Baloo 2 and Nunito. Carbon still on the screens |
| 4 Play board | In progress. Press, 16 by 9 frame, paper buttons, team bars, cast, confetti, `/studio/panel`. Paper scenes are in for every existing way to play. Labs and tools sit on a cream sheet with a slider knob of 64 px. Still to look at: longest question, four teams, and a clip once one is delivered |
| 5 Five new games, Pilah for two teams | Open |
| 6 Pages | Open |
| 7 Clean up | Open |
| 8 Check and report | Open |

## Next

Look at the remaining boards at 1920 by 1080, then add the five new games and Pilah for two teams.

## Not true yet

- Screens still run on Carbon until phase 7. `DESIGN.md` describes the goal.
- `@cloudflare/vite-plugin` 2 no longer reads `wrangler.jsonc` and would change `pnpm build` and `wrangler deploy`, so `pnpm dev` starts Vite and `wrangler dev` together.
- Game pictures other than `game-tug` and `game-sort` are still open.
- The 12 old covers stay on the site until the paper versions are installed.
- Anatomy GLBs from BodyParts3D are not installed yet. The notes check accepts only MIT or CC0-1.0, and BodyParts3D is CC BY 4.0.
- The owner asked for no hardware limit, so the 3D stage keeps the full pixel ratio. It still shows the still when the graphics context is lost, and it draws a new frame only when something moved.
- `#icons-solid` is served as a virtual module whose address has no `#`, because a `#` in the address never reaches the server.
