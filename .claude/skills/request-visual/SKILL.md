---
name: request-visual
description: Write a task for an image, video or 3D agent when an IFP needs a visual that code cannot draw well. Use before you leave a gap or settle for a weak drawing.
---
1. Read `visuals/MASTER.md`. Decide first whether the visual teaches. If it only decorates, stop.
2. It needs a place that shows it: see the slots in `visuals/README.md`. No place, no task.
3. Choose who makes it. Diagrams, geometry, orbits, mechanisms: draw them in code (`add-3d-scene`, or SVG in a lab). Living things, places, cloth, instruments, food, people: write a task. Icons come from the icon set of the app.
4. Copy the closest file in `visuals/tasks/`, change the id to `<slot>-<subject>`, and fill in `scene`, `show`, `avoid`, `alt`. A cover is 1920 by 1080, a term 1200 by 1200. Check every fact against two sources. Put everything that can be counted or checked under `show`.
5. `priority` is 1 for a visual that a lesson needs, 2 for one that helps, 3 for later. 0 is only for the pilot, which the owner chooses.
6. `alt` is Indonesian, says what is seen, and does not name the answer. The check refuses an `alt` that holds the term. A clip needs `ask`, one open question in Indonesian.
7. Run `pnpm visuals:index` and read `visuals/briefs/<id>.md` as if you knew nothing else. Is anything missing? Commit the task, the brief and the index together.
