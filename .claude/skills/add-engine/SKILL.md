---
name: add-engine
description: Add or change a way to play, a lab or a board tool in web/play.
---

# Add an engine, lab or tool

Read `docs/ifp-design-system.md` first.

- **A way to play:** add it to `MODES` and `modesOf()` in `shared/modes.ts`, three steps in `web/play/how.ts`, a file in `web/play/engines/`, and a line in `registry.tsx`. It must work for every IFP that gets the mode, so try the longest texts.
- **A lab:** add the name to `LABS`, a component that returns `<Lab>` with two to four missions, a line in `labs/index.tsx`, and a drawing in `web/components/lab-art.tsx`. State the simplifications of the model on the board.
- **A tool:** the same with `TOOLS` and `tools/index.tsx`.

Draw only the board. The shell owns the title, teams, controls and result. Put the rules or formulas in an exported function and test it in `tests/games.test.ts`: show that every puzzle can be solved. `tests/web.test.tsx` opens every engine by itself.

Run `pnpm content:schema` when you add a name, then `pnpm verify`.

Then look at it with `pnpm dev`. `/contact-sheet.html?mode=lab&cols=3&from=0&n=9` shows many boards at once, `mode=all` shows every way to play, and `w=390&h=800&cols=6` shows them on a phone.
