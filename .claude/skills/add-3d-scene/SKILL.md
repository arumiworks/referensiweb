---
name: add-3d-scene
description: Build or change a 3D scene in three.js for the way to play called Jelajah 3D. Use for mechanisms, solids, space, cells and other things with exact geometry.
---
1. Read `visuals/MASTER.md`, sections 1, 2, 5 and 6.
2. Add name, alt, backdrop, parts and note to `shared/models.ts`. Notes are Indonesian, one short sentence each.
3. Write the scene with the helpers in `web/play/models/kit.ts` and add it to `BUILD`. Return `at` with one object per part and mark meshes with `userData.part`, so a tap on the object works. Move things only from `update(t)`.
4. Add the name to `models` in the IFP files that teach it.
5. Run the tests. They check that every part has a marker. Then look at `/studio/<name>` and at the board on the preview, wide and narrow. Turn it once around. Do markers cover each other?
