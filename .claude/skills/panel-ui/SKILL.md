---

name: panel-ui
description: Build or change a screen or a board for the 16 by 9 touch panel with shadcn, shadcn studio Pro and Hugeicons. Use for every change to web/.
---

# Build for the panel

1. Read `DESIGN.md`. Its numbers are for 1920 by 1080, and its tokens are the only colours, fonts and corners.
2. **A page:** use the pieces in `web/components/blocks/` and `web/components/ui/`. Something is missing? Take the part from shadcn/ui, or a shadcn studio Pro file that the owner gives. Take the layout, not the demo: set our tokens, sizes and Indonesian words, and delete hover effects, tooltips, badges and sample text. Never keep a piece that no screen uses, the Pro licence does not allow a collection.
3. **A board:** nothing from shadcn. `Press` from `web/play/press.tsx`, sizes in `em`, scenes as SVG in the paper look.
4. **An icon:** import it in `web/components/icon.tsx`, with a name that `@hugeicons/core-free-icons` has, and add its file to `PRO_FILES` in `scripts/icons-pro.ts`. No other file imports Hugeicons.
5. **Hugeicons Pro** comes from one line of text, in `.hugeicons-pro.txt` or the secret `HUGEICONS_PRO`. Never commit or print it: their licence keeps Pro files out of a project with an open licence. Without it, or for an icon that it does not have, the app shows the free icon by itself. Do not ask for a key and do not stop. Write in the pull request which new icon is missing. The owner makes the line again with `node scripts/icons-pro.ts <hugeicons-pro.zip>`.
6. Look at it with `pnpm dev` at 1920 by 1080: the longest text, the most teams, no delivered picture, motion paused. Press two answers of two teams at the same time.
7. Go through the list at the end of `DESIGN.md`.
