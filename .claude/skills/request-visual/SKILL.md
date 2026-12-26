---
name: request-visual
description: Write a task for an image, video or 3D agent when an IFP needs a visual that code cannot draw well. Use before you leave a gap or settle for a weak drawing.
---
1. Read `visuals/MASTER.md`. Decide first whether the visual teaches. If it only decorates, stop.
2. Choose who makes it. Diagrams, geometry, orbits, mechanisms: draw them in code (`add-3d-scene`, or SVG in a lab). Living things, places, cloth, instruments, food, people: write a task.
3. Copy the closest file in `visuals/tasks/`, change the id to `<slot>-<subject>`, and fill in `scene`, `show`, `avoid`, `alt`. Check every fact against two sources.
4. `alt` is Indonesian and does not name the answer.
5. Run `pnpm visuals:index` and `pnpm visuals:prompt <id>`. Read the prompt as if you knew nothing else. Is anything missing?
