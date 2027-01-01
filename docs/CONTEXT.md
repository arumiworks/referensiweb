# Context

What the owner asked for and decided. Dates are in 2026.

- 25 Dec: rebuild the interactive panel media of eight sites as our own, for SD/MI and SMP/MTs. Media without a curriculum link are taken as well. Link the rest to the national curriculum (CP, TP, ATP), so that a teacher sees what a game is for.
- 25 Dec: stack is Hono, React with full animation, Cloudflare Workers, D1, GitHub CI/CD, pnpm, newest stable versions, light theme only. MIT licence. Agents work in English, the interface is in Indonesian.
- 25 Dec: the site will feed [Pusat Modul](https://pusat-modul.sigrakapp.workers.dev/peta), so agents need a way to read the catalogue. That is `docs/api.md`.
- 25 Dec: every IFP must share one professional layout, based on a study. That is `docs/ifp-design-system.md`.
- 25 Dec: no voice for now.
- 26 Dec: use the Carbon Design System. It replaces the first `DESIGN.md`, shadcn and Hugeicons. The owner also sent a guide for plain Indonesian and one for plain screens; our short versions are the `write-indonesian` and `simplify-screen` skills.
- 26 Dec: green pull requests may be merged and deployed automatically.
- 26 Dec: visuals must fit the age of the pupils and look current and beautiful, not only follow the curriculum. Other agents may make pictures and video that go straight into the IFPs, and heavy 3D libraries are allowed. One master design for illustration, animation and characters is mandatory for every agent: `visuals/MASTER.md`.
- 27 Dec: no preview site. The preview Worker, its database and the workflow were deleted. Do not bring them back.
- 31 Dec: the interface goes to shadcn/ui with Hugeicons. This replaces the Carbon decision of 26 December. It is made for the 16 by 9 screen of a classroom panel (PID) and for touch. A phone layout is no longer a goal. The screens still run on Carbon until that work is done, so `DESIGN.md` and `docs/ifp-design-system.md` describe the present state, not the direction.
- 31 Dec: extra visuals have their own folder, `visuals/`. Some agents make them from written briefs, another agent installs them, and the pictures are kept in this repo.
- 31 Dec: visuals are semi-realistic 3D, with real proportions and real materials, still readable from the back of a classroom. This replaces the clay and cut-paper look in `visuals/MASTER.md`. It applies to every task, including the youngest band, and to Bima, Zahra, Togar and Nona. `ref-cast` uses the cream backdrop `#FFF3D6`. Togar has a straight fringe. Bayam is green spinach for sayur bening. A pura meru has seven roof tiers. Congklak starts with seven shells in each small hole. Tifa is from Maluku. The owner later kept the `term-tifa` scene as written: region stays Maluku, and the scene text is not changed.

## Decisions we made

- **Carbon pieces, own board.** Pages use `@carbon/react`. The play board only takes Carbon's colours, type and icons, because Carbon's controls are sized for a desk and the board is read from the back of a room.
- **Sass stays on version 1** until `@carbon/react` accepts version 2. Carbon's install scripts send usage data to IBM, so `pnpm-workspace.yaml` switches them off.
- **Topic packs, not single games.** The eight sites list 622 titles, many of them the same idea. We make 238 packs and derive the ways to play. `/sumber` on the site shows what covers each title.
- **Backblaze B2 is not used yet.** Delivered visuals live in `visuals/out/` and ship with the app as static files. Move them to B2 when the folder passes about 200 MB, with the pattern of `skrip/kirim-bahan.ts` in arumiworks/kbm.
- **Age decides the look.** Three bands come from the grades (`shared/age.ts`): cream and characters for the youngest, pale blue for kelas 3 to 6, calm grey for SMP.
- **Own team cast, shared story characters.** Bima, Zahra, Togar and Nona stand for the four teams. Ning and Bu Sri are the same people as in the Pusat Modul comics.
- **Skipped on purpose:** games that read pupils through a camera (privacy), stock trading, and continuing Qur'an verses (needs an expert to check the text).
- **No play counter.** It would be a public write address that nobody reads.
