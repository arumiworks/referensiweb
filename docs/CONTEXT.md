# Context

What the owner asked for and decided. Dates are in 2026.

- 25 Dec: rebuild the interactive panel media of eight sites as our own, for SD/MI and SMP/MTs. Media without a curriculum link are taken as well. Link the rest to the national curriculum (CP, TP, ATP), so that a teacher sees what a game is for.
- 25 Dec: stack is Hono, React with full animation, Cloudflare Workers, D1, GitHub CI/CD, pnpm, newest stable versions, light theme only. MIT licence. Agents work in English, the interface is in Indonesian.
- 25 Dec: the site will feed [Pusat Modul](https://pusat-modul.sigrakapp.workers.dev/peta), so agents need a way to read the catalogue. That is `docs/api.md`.
- 25 Dec: every IFP must share one professional layout, based on a study. That is `docs/ifp-design-system.md`.
- 25 Dec: no voice for now.
- 26 Dec: use the Carbon Design System. It replaces the first `DESIGN.md`, shadcn and Hugeicons. The owner also sent a guide for plain Indonesian and one for plain screens; our short versions are the `write-indonesian` and `simplify-screen` skills.
- 26 Dec: green pull requests may be merged and deployed automatically.

## Decisions we made

- **Carbon pieces, own board.** Pages use `@carbon/react`. The play board only takes Carbon's colours, type and icons, because Carbon's controls are sized for a desk and the board is read from the back of a room.
- **Sass stays on version 1** until `@carbon/react` accepts version 2. Carbon's install scripts send usage data to IBM, so `pnpm-workspace.yaml` switches them off.
- **Topic packs, not single games.** The eight sites list 622 titles, many of them the same idea. We make 238 packs and derive the ways to play. `/sumber` on the site shows what covers each title.
- **Backblaze B2 is not used yet.** Every picture is drawn by code, so there is nothing to store. When the first photo or video arrives, copy the pattern of `skrip/kirim-bahan.ts` in arumiworks/kbm.
- **Skipped on purpose:** games that read pupils through a camera (privacy), stock trading, and continuing Qur'an verses (needs an expert to check the text).
- **No play counter.** It would be a public write address that nobody reads.
