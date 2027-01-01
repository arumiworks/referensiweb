# Tasks

Each task has a result that can be checked. Take the first one that you can finish. Delete a finished line, the pull request tells the story.

## Ready

1. **Open visuals.** `pnpm visuals` lists them. Makers start at `visuals/AGENTS.md`, the installer uses `install-visual`. Done when the game pictures, covers and models with priority 1 are in `visuals/out/`.
2. **Fill curriculum gaps.** `pnpm curriculum:gaps` lists them per subject. Done when a subject prints no open topic.
3. **Pictures in place of emoji.** Emoji look different on each device. They are in `shared/generators.ts` and in some files of `web/play/tools/` and `web/play/labs/`. Done when a search for emoji finds none there.
4. **Teacher's own questions,** typed on the board and kept on that device only. Done when a class can play them in Kuis kilat and Tarik tambang.
5. **Peta Nusantara:** place the provinces on a map. Needs outlines of all 38 provinces under an open licence, with the source named. Done when `peta-provinsi` has it and every province can be hit with a finger.
6. **Tangram** as a board tool for `bangun-datar`. Done when every shown figure can be laid, which a test proves.

## Waiting for the owner

1. **A real panel.** Open `/studio/panel` on it and send the numbers. Then try Tarik tambang with two teams at the same time, and one 3D model.
2. **Teacher review** of the content. All packs are drafts. `review-ifp` prepares a list for a teacher.

## Blocked

1. Showing the IFPs of a topic in Pusat Modul, through `/api/v1/topic/{code}`. That change belongs in `arumiworks/kbm`.
2. Religion and regional languages: an expert has to check the texts.
