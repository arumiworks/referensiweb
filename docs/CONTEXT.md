# Context

What you need to know before you change something. Decisions are in `DECISIONS.md`, tasks in `TASKS.md`, history in git.

## Goal

Teachers of SD/MI and SMP/MTs in Indonesia open Pusat IFP on the touch panel in the classroom, pick a topic, and the whole class plays and learns within a minute. Each media shows which learning goals of the national curriculum it serves. The site also feeds [Pusat Modul](https://pusat-modul.sigrakapp.workers.dev/peta), so it can be read by other sites and agents (`api.md`).

## Terms

| Term              | Meaning                                                                 |
| ----------------- | ----------------------------------------------------------------------- |
| PID               | The panel: 65 to 86 inch, 16 by 9, touch                                |
| IFP               | Here: one media, one JSON file. Teachers call the panel IFP as well     |
| Way to play, mode | A game that an IFP gets from its content through `modesOf()`            |
| CP, TP, ATP       | Capaian, tujuan and alur tujuan pembelajaran of the national curriculum |
| Band              | `early`, `middle`, `teen`, from the grades of the IFP                   |
| Paper, real       | The two looks of our visuals, see `visuals/MASTER.md`                   |

## Limits

- Content is a draft until a named teacher has checked it. Religion and regional languages need an expert.
- Frontend bundle size, animation weight and hardware cost are not limited. The users are on high-end machines.
- The API is read only. Nothing about a pupil is asked or kept.
- Skipped on purpose: games that read pupils through a camera, stock trading, continuing Qur'an verses, a play counter.

## Pitfalls

- **Two teams touch at once.** A browser makes a `click` only from a tap with one finger. Use `Press` or `usePress` on the board.
- **Teacher questions stay on that device.** `/soal-sendiri` keeps them in `localStorage`. Do not send them to the API, and do not store pupil answers.
- **Do not draw a question inside a state updater.** Strict Mode runs the updater twice, so the class would skip a question. Draw it first, then set state.
- **A missing file under `/media/` or `/assets/` must answer 404.** The site answers every other unknown address with the app itself and status 200.
- **The content tables are rewritten on every deploy.** Never edit rows by hand, never rely on a row number.
- **`wrangler versions upload` needs the real D1 id.** `wrangler.jsonc` holds a placeholder. `scripts/prepare-d1.ts` writes the real id, and it must run before the upload.
- **A successful `wrangler versions deploy` may print no workers.dev address.** Do not fail the job because that line is missing. The live check uses https://pusat-ifp.sigrakapp.workers.dev.
- **Right after the switch, `/assets/` and `/media/` can 404 for a few seconds.** The commit is already live. `scripts/check-live.ts` retries those files for up to a minute. Do not roll back only because the first check saw a 404.
- **Sizes on the board are `em`,** set once on `.play`. A component from shadcn uses `rem` and does not grow with the board.
- **A picture tool is bad at counting.** When a task failed for that reason, its brief says so. Build it in code.
- **BodyParts3D is CC BY 4.0.** A model made from it keeps the attribution on the board. Do not record that file as CC0.
- **Facts about regions are easily wrong.** Name the region and two sources in `notes.json`.
- **Province outlines** on the peta tool come from BPS COD-AB on HDX, CC BY 3.0 IGO. The 2022 Papua splits are dissolved from kabupaten, not drawn by hand.
