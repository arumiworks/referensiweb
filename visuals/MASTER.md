# Master design for pictures, animation, characters and 3D

Mandatory. Every picture, clip, 3D model and drawn figure in Pusat IFP follows this file, whoever makes it: an image agent, a video agent, a 3D agent, or a coding agent that draws SVG and three.js. `style.json` holds the same rules in the words that go into prompts. Change both together, and only when the owner asks for a new direction. The screens follow the same family, see [DESIGN.md](../DESIGN.md).

Three questions decide whether a visual may ship, in this order:

1. **Is it true?** Counts, shapes, order and proportions match the subject.
2. **Does it teach, or show what to do?** A lesson picture makes its point without words. A game picture shows what you do in the game. A picture that only decorates is left out.
3. **Does it fit the age?** A child of 6 and a teenager of 14 never get the same picture.

## 1. Two looks, each with its own job

|                | **Paper** (kertas tempel)                                                                                  | **Real**                                                   |
| -------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| What it is     | A collage of cut coloured paper with a cream paper edge                                                    | Semi-realistic 3D with real proportions and real materials |
| What it is for | The signs and the world of the app: game pictures, covers, the cast, the scenes of the board, empty states | The thing itself, when its real appearance is the lesson   |
| Slots          | `game`, `cover`, drawings on the board                                                                     | `term`, `clip`, `model`, scenes in `web/play/models/`      |
| Test           | "What can I do here?"                                                                                      | "What does it look like, and how is it built?"             |

**One picture has one look.** Never put a 3D object in a paper scene or a paper figure in a real one. The slot decides the look, nobody chooses it per task.

**How they meet on a screen.** The screen is the paper world. A real picture, clip or model always lies in a frame of its own (cream edge, round corners), like a photo or a display case on the page. The frame comes from the app, never from the picture.

The first 12 covers were made in the real look. The owner wants them again in the paper look, so their tasks say `"redo": true`. Until a new one is in place, the old one shows in the frame. Never take the old one as an example for the new one.

## 2. The paper look

| Rule           | Value                                                                                                                                                                      |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shape language | Chunky, rounded, a little larger than life. Two to four paper layers for each object. Scissor edges, clean, never torn                                                     |
| Outline        | No ink line. Shape comes from colour. Around the whole group runs **one even edge of cream paper** (#FFF7EA), about 2 percent of the picture wide                          |
| Shading        | Two or three flat tones of one colour. No gradient, no gloss. Each layer drops a short soft warm shadow to the lower right                                                 |
| Texture        | A very fine paper grain over everything                                                                                                                                    |
| Light          | From the upper left, always                                                                                                                                                |
| Composition    | One hero object at 55 to 65 percent, two to five helpers. 10 percent empty at every edge of a game picture, 6 percent of a cover                                           |
| The moment     | One action, caught in the middle of the move                                                                                                                               |
| Our sign       | The action is marked by three to six **confetti pieces in our four shapes**: circle, square, triangle, diamond. They are the shapes of the four teams. Nothing else floats |
| Backdrop       | One pale colour with one big, barely visible paper shape. For a game the colour says what kind of game it is, see section 4                                                |
| Text           | None. Words are grey bars on cream paper. A letter or digit only where the task asks for it, as a game piece                                                               |
| Readable       | Still clear at 200 pixels wide and without colour                                                                                                                          |

What keeps it ours: cut paper in layers with a cream edge, the four shapes, our cast, and things pupils in Indonesia know: rattan baskets, pedicabs, congklak, martabak, rice barns, tiled roofs, hibiscus. We do not draw dragons, castles, rockets or burgers because other games do.

The mood came from a page of classroom game pictures that the owner likes. We took ideas from it: one clear action, a cut-out group on a pale ground, simple figures. **Its pictures, characters, logo, words and font files are not copied, traced, recoloured or used as input.** When a result looks like a known picture, make another scene.

## 3. The real look

Semi-realistic 3D: real proportions, real materials (skin, cloth, wood, leaf, stone, water, metal), readable from the back row. Large soft light from the upper left, slightly warm (#FFF4E2), weak cool fill from the back right, soft contact shadow. Camera 10 to 25 degrees above, long lens, straight from the side when sizes are compared. One subject at about 70 percent. No clay, no toy plastic, no chrome shine, no glow except on things that glow.

**Where real 3D belongs.** Use a `model` when a pupil gains something by turning it: inner parts (ear, kidney, tooth), things too big or too far for the class (Borobudur, a hydroelectric station), things the school does not have (a kettledrum, a Stegodon). Do not use it for a diagram, a flat thing, or a thing every pupil has in the schoolbag.

## 4. Colour

| Name      | Value   | Use                                    |
| --------- | ------- | -------------------------------------- |
| coral     | #FF7A59 | Warm accent                            |
| sunflower | #FFC233 | Light, sun, highlight                  |
| teal      | #2BB3A3 | Calm accent                            |
| sky       | #4AA8FF | Sky, water                             |
| violet    | #8B6CF0 | Night, inner parts                     |
| pink      | #FF8FB1 | Petals, tissue                         |
| leaf      | #7AC74F | Plants                                 |
| cream     | #FFF7EA | Paper edge, light cloth                |
| ink       | #2B1D1A | Hair, darkest detail. Never pure black |

Three or four of these in one picture. Real things keep their real colour. Warm darker tones of the same colour for the second paper layer.

**Backdrop of a game picture, by kind** (`kind` in `shared/modes.ts`, `tints` in `style.json`):

| Kind                              | Backdrop | Dark partner, for icons and words on it |
| --------------------------------- | -------- | --------------------------------------- |
| Menjelajah (`jelajah`)            | #CFE8FF  | #1B58BF                                 |
| Menjawab soal (`soal`)            | #FFE0D4  | #A83C25                                 |
| Mengenal istilah (`istilah`)      | #D7F0E3  | #12705F                                 |
| Bermain kata (`kata`)             | #FFEFC2  | #855A00                                 |
| Memilah dan mengurutkan (`susun`) | #E4E0FF  | #5B3FC4                                 |

- Fixed meanings in every visual: oxygen-rich blood red #D94B45, oxygen-poor blood blue #4A7BD0, water sky, heat coral, cold sky, soil #8A5A3B.
- The app uses blue for buttons, green for right and red for wrong. A picture never shows a tick, a cross or a button.
- Team colours belong to the teams: violet #6929C4, orange #BA4E00, teal #007D79, magenta #D02670.
- Never let colour carry the meaning alone. Two parts that differ also differ in shape or place.

## 5. Three age bands

The band comes from the grades of the IFP (`shared/age.ts`). Nobody sets it by hand. A game picture belongs to every age and has no band.

|                 | early: PAUD to kelas 2                | middle: kelas 3 to 6               | teen: SMP/MTs and up                              |
| --------------- | ------------------------------------- | ---------------------------------- | ------------------------------------------------- |
| Feeling         | Clear and friendly                    | A place to explore                 | A well-made exhibit                               |
| Objects         | 1 to 3                                | 3 to 6, in two or three depths     | One thing, exact, opened or exploded              |
| Backdrop        | #FFF3D6, #FFE3EA, #D7F0E3             | #CFE8FF, #D7F0E3, #E4E0FF          | #1B2A49, #12403C, #1F1D47                         |
| Characters      | Yes, as heroes                        | Yes, doing the thing being learned | Rarely. Ning only, small, for scale or daily life |
| Faces on things | Never                                 | Never                              | Never                                             |
| Board           | Cream, larger type, cast and confetti | Cream, cast and confetti           | Cream, no cast on the start screen, no confetti   |

When beginning readers saw only pictures that matched the text, comprehension was clearly higher than with extra decoration ([npj Science of Learning, 2020](https://www.nature.com/articles/s41539-020-00073-5)). So leave out the cute extra.

## 6. The cast

The same four children stand for the four teams in every game and act in covers. Do not invent new regular characters. Extras (a farmer, a doctor) are allowed when the lesson needs them, and stay unnamed.

|        | Bima                               | Zahra                                                  | Togar                               | Nona                  |
| ------ | ---------------------------------- | ------------------------------------------------------ | ----------------------------------- | --------------------- |
| Team   | Ungu, circle                       | Oranye, square                                         | Toska, triangle                     | Magenta, diamond      |
| Age    | 9                                  | 9                                                      | 10                                  | 10                    |
| Skin   | #A86B43                            | #E0AC7E                                                | #C98A5B                             | #7D4A30               |
| Head   | Short dark curls                   | Light blue #A9D5FF hijab over hair, neck and shoulders | Straight fringe, round thin glasses | Two round curly puffs |
| Top    | Violet T-shirt                     | Orange long-sleeved tunic                              | Teal T-shirt                        | Magenta T-shirt       |
| Below  | Dark grey trousers, white sneakers | Same                                                   | Same                                | Same                  |
| Manner | Tries first, then thinks           | Notices details                                        | Counts and measures                 | Asks why              |

- **In paper:** about three heads tall, round head, mitten hands, two dots for eyes, a short curved mouth, soft coral cheeks. Reference: `out/ref-cast-paper/`.
- **In real scenes (clips):** real child proportions. Reference: `out/ref-cast/`.
- **On the board:** `Player` in `web/play/engines/figures.tsx`, drawn to match `ref-cast-paper`.
- The shape on the chest is always there and always visible. It is how colour-blind pupils tell the teams apart.
- Allowed faces: calm, curious, surprised, laughing, thinking. Never crying, ashamed or mocking, and never a sad loser.
- Ordinary clothes. Traditional dress only when the topic is that dress, and then complete and correct.
- Nobody is the clever one. Rotate who explains and who tries.

**Ning** (13, white hijab, school uniform) and **Bu Sri** (weaver from Jepara, about 50) come from the comics of Pusat Modul. Use the descriptions in `style.json`. Ning for SMP scenes, Bu Sri when the subject is weaving or craft.

## 7. Animation

| Rule                   | Value                                                                                                                              |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| One idea               | One thing changes at a time. Everything else holds still                                                                           |
| Order                  | Rest, change, rest. Hold the end for at least one second                                                                           |
| Ease                   | In and out for living things and hands. Constant speed for orbits, rotation and time                                               |
| Speed                  | A part travels its own length in 0.4 to 1 second. Steps of a process take 1.5 to 3 seconds                                         |
| Paper moves like paper | Pieces slide, turn, flip, drop and land with one small bounce. They do not stretch like rubber                                     |
| Camera                 | Still, or one slow move                                                                                                            |
| Loop                   | Ends on the frame it started with                                                                                                  |
| Safety                 | No flashing, no shaking, at most three brightness changes a second                                                                 |
| Paused                 | Every animation in the app has a still state that already explains the idea. `prefers-reduced-motion` and the pause button show it |

In code, drive a scene from one clock (`update(t)` in `web/play/models/`), never from random numbers or frame counts.

## 8. 3D models

- **Made in code:** `web/play/models/`, helpers in `kit.ts`, names and facts in `shared/models.ts`, the one light in `light.ts`. First choice for geometry, orbits, molecules and everything that is exact.
- **Delivered:** one GLB and one still picture. Limits, checked by the installer: 4 MB, 60 000 triangles, 60 separate pieces, 6 textures of 1024 pixels, no camera, light or animation inside, no Draco, Meshopt or KTX2, everything in one file, y up.
- **Why these limits stay:** a texture of 1024 pixels takes about 5.6 MB of graphics memory once it is unpacked, whatever its file size. Compressed geometry would need an extra decoder that the app does not load. The users are on high-end machines, so the stage keeps the full pixel ratio.
- **Licence:** a delivered file is MIT or CC0-1.0, unless it comes from BodyParts3D. Then `notes.json` uses `CC-BY-4.0` and an `attribution` line, and the board shows that credit.
- **Parts:** each part a pupil can touch is one named mesh or group with the part id, and one marker position in `notes.json`.
- **Cutaways** show a flat, lighter cut face, so that nobody takes the cut for the outside.
- **Not to scale** is allowed when true scale would hide the lesson. Then the IFP says so on the screen.

## 9. Truth, culture and care

- Check facts against two good sources before you draw, and write them in `notes.json`.
- Objects from a region are drawn as they are there. Name the region in the notes. When unsure, leave the detail out and say so.
- Places of worship are shown with equal care, same angle, same light, no person praying, no deity.
- Bodies in anatomy are clean models: no blood, no wounds, no nudity beyond the organs being taught.
- Disaster scenes show the right action, never victims.
- No likeness of a real person, no known character, no brand, no copy of a named artist, studio, website or game.

## 10. Before you deliver

- [ ] Shrink it to 200 pixels wide. Is the subject still clear? For a game: can a child say what to do?
- [ ] Turn it grey. Can the parts still be told apart?
- [ ] Count everything the task asks you to count, on the finished picture, one by one. Can each one be seen?
- [ ] Look for letters, extra fingers, extra limbs and melted objects.
- [ ] Put it beside three delivered visuals of the same look. Same edge, same light, same grain or material?
- [ ] Paper: cream edge all round, no ink line, confetti only in the four shapes.
- [ ] Real: real proportions and materials, not clay and not paper.
- [ ] Does it look like a picture you have seen somewhere? Then make another scene.

One "no" means make it again, not explain it in the notes. `pnpm visuals:sheet <task>` puts most of these views on one page.
