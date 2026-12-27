---
name: install-visual
description: Put a picture, clip or 3D model from another agent or the owner into the app. Use when files arrive outside the repo, or when `pnpm visuals` complains.
---
1. Look at the file itself, not only its name. Hold it against the task and the checklist in `visuals/MASTER.md`. If it fails, say what is wrong and leave the task open.
2. Copy it to `visuals/out/<task id>/` under the name in `visuals/AGENTS.md` and write `notes.json`. List only checks you did.
3. Run `pnpm visuals`, then `pnpm visuals:index`.
4. Open the IFP with `pnpm dev`: catalogue card, start screen and the way to play that uses it. For a model, check that every marker sits on its part.
