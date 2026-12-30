# Progress

## 26 Dec 2026: first version

- 238 IFPs, 399 curriculum topics linked, 21 ways to play (19 games plus labs and tools), 40 labs, 14 board tools.
- Catalogue, detail page, play board, curriculum pages, source coverage, public API, `llms.txt`, MCP endpoint, embed view.
- Tests: content rules, generators, game logic (every puzzle type can be solved), lab formulas, API, one render of every game, lab and tool, and full play-throughs of thirteen games by a test player.

## 26 Dec 2026: Carbon

- Every page rebuilt with `@carbon/react`, and the play board recoloured with Carbon tokens. No change to content, API or game rules.

## 26 Dec 2026: visuals

- `visuals/`: master design, tasks with complete prompts, a checker, and automatic placement of deliveries.
- Two new ways to play: Jelajah 3D (ten three.js scenes, or a delivered GLB) and Tayangan (a delivered clip).
- Age bands on the board, and a fixed cast for the four teams.

## 28 Dec 2026: Matematika SD complete

- Four new packs for the last open Matematika topics: measuring with clips and hand spans (kelas 1), counting to 50 (kelas 2), cm, m, g and kg (kelas 3), numbers to 1.000.000 (kelas 5). Now 242 IFPs and 403 topics. Every Matematika topic of SD/MI and SMP/MTs has a game.
- Four question makers with pictures drawn in code: units laid end to end, ribbons, tens and ones, marbles to estimate, a ruler and a kitchen scale.
- Picture questions on a team board: on a wide screen the picture stands beside the answers, or the answers take one row. Before, the clock in Tarik tambang shrank to about 45 pixels on a 1920 by 1080 board.

## 31 Dec 2026: a way in for visuals

- Makers and the installer are now two roles. Raw results wait in `visuals/inbox/`, `pnpm visuals:install` cuts, converts and checks them, and `pnpm visuals:sheet` shows them the way the app cuts them.
- One short brief per task instead of one page of 151 KB. The queue holds no status, so two deliveries no longer collide in the same line.
- Covers are 16 by 9. The card gets its own small file. Four pilot tasks come first and wait for the owner's approval.
- Tried from end to end with drawn test pictures and a test clip, which were removed again. Nothing has been delivered yet.

## Known limits

- No teacher has reviewed the content.
- Not yet tried on a real panel.
- The boards of 28 December were not seen in a browser before the pull request, because the agent had none that could open `pnpm dev`. The pictures were rendered and looked at one by one. Look at Tarik tambang and Balap karung of `panjang-dan-berat` and `membaca-jam` first.
- Coverage of the reference sites was judged from titles and descriptions. The original games were not played.

## Lessons

- In the crossword and pipe makers, start from a solved board. Random boards are often impossible.
- Carbon does not publish its button colours as variables, so `styles.css` gives them a fallback.
- `shared/modes.ts` must stay free of zod, or the validator ends up in the page.
- A drawing with more than two odd points has no one-stroke path. The test checks every drawing.
- A new picture kind goes in `Figure` in `shared/generators.ts` and in `web/play/figure.tsx`. Test that the picture and the right answer agree, and that its `aria-label` does not name the answer.
