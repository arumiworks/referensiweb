---

name: request-visual
description: Write a task for an image, video or 3D agent when an IFP needs a visual that code cannot draw well. Use before you leave a gap or settle for a weak drawing.
---

1. Read `visuals/MASTER.md`. Decide first whether the visual teaches. If it only decorates, stop.
2. It needs a place that shows it: see the slots in `visuals/README.md`. No place, no task.
3. Choose the slot, and with it the look: `game` and `cover` are paper, `term`, `clip` and `model` are real. A `model` only when turning it teaches something, see `visuals/MASTER.md`, section 3.
4. Choose who makes it. Diagrams, geometry, orbits, mechanisms: draw them in code (`add-3d-scene`, or SVG in a lab). Living things, places, cloth, instruments, food, people: write a task. Icons come from the icon set of the app.
5. Copy the closest file in `visuals/tasks/`, change the id to `<slot>-<subject>`, and fill in `scene`, `show`, `avoid`, `alt`. A game or a cover is 1600 by 1200, a term 1200 by 1200, a model has `parts` in place of `size`. A `game` task has the id `game-` and its key in `GAME_KEYS`, and no `ifp`. Invent the scene yourself, with things pupils in Indonesia know. Never describe a picture of another site. Check every fact against two sources. Put everything that can be counted or checked under `show`.
6. `priority` is 1 for a visual that a lesson needs, 2 for one that helps, 3 for later.
7. `alt` is Indonesian, says what is seen, and does not name the answer. The check refuses an `alt` that holds the term. A clip needs `ask`, one open question in Indonesian.
8. Run `pnpm visuals:index` and read `visuals/briefs/<id>.md` as if you knew nothing else. Is anything missing? Commit the task, the brief and the index together.
9. When a task keeps failing, add what went wrong to `missed`, one line each. The next maker reads it in the brief. Remove `missed` when the visual is delivered.
10. The owner wants a new one in place of a delivered one: add `"redo": true`. Nobody else decides that.
