# Progress

## 26 Dec 2026: first version

- 238 IFPs, 399 curriculum topics linked, 21 ways to play (19 games plus labs and tools), 40 labs, 14 board tools.
- Catalogue, detail page, play board, curriculum pages, source coverage, public API, `llms.txt`, MCP endpoint, embed view.
- Tests: content rules, generators, game logic (every puzzle type can be solved), lab formulas, API, one render of every game, lab and tool, and full play-throughs of thirteen games by a test player.

## Known limits

- No teacher has reviewed the content.
- Not yet tried on a real panel.
- Coverage of the reference sites was judged from titles and descriptions. The original games were not played.

## Lessons

- In the crossword and pipe makers, start from a solved board. Random boards are often impossible.
- `shared/modes.ts` must stay free of zod, or the validator ends up in the page.
- A drawing with more than two odd points has no one-stroke path. The test checks every drawing.
