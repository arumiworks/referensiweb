# Architecture

```
content/      The source of truth: ifp/, curriculum/, sources/
shared/       Types and rules used by the pages, the API and the scripts
scripts/      Checks, SQL builder, deploy helpers
migrations/   D1 tables
api/          Hono Worker: /api/v1, /llms.txt, /mcp
web/          React pages, and web/play for everything on the board
tests/        Vitest: content and games (Node), api (workerd), web (jsdom)
```

**Content to screen.** A deploy turns `content/` into SQL (`scripts/sql.ts`) and rewrites the D1 tables. The Worker only reads. Never edit rows by hand, the next deploy replaces them.

**Modes.** `modesOf()` in `shared/modes.ts` decides the ways to play from the content. Questions come from `shared/questions.ts`, which mixes written questions, terms, groups and the makers in `shared/generators.ts`.

**Play board.** `web/play/shell.tsx` owns the goal, team choice, status line, result and controls. An engine gets `{ ifp, teams, setStatus, finish }` and draws only the board. Labs share `labs/lab.tsx` (missions) and `ui.tsx` (sliders, choices).

**Routes.** `/`, `/ifp/:id`, `/main/:id/:mode` (`?sematan=1` for iframes, `?mulai=1` skips the start screen), `/soal-sendiri`, `/soal-sendiri/quiz`, `/soal-sendiri/tug`, `/kurikulum`, `/kurikulum/:id`, `/sumber`, `/studio/panel`. A missing file under `/media/` or `/assets/` answers 404. The play page stays 16 by 9. Teacher questions live in the browser of that device, never in D1.

**Local work.** `pnpm dev` runs the pages, the API and local D1 together. The pages are on http://127.0.0.1:5173.
