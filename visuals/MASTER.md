# Master design for illustration, animation and characters

Mandatory. Every picture, clip, 3D model and animated figure in Pusat IFP follows this file, whoever makes it: an image agent, a video agent, a 3D agent, or a coding agent drawing SVG and three.js. `style.json` holds the same rules in the words that go into prompts. Change both together, in one pull request, and only when the owner asks for a new direction. Pictures are made for a 75 inch, 16 by 9 classroom panel, and they will sit in a neutral shadcn interface with Hugeicons.

Three questions decide whether a visual may ship, in this order:

1. **Is it true?** Counts, shapes, order and proportions match the subject.
2. **Does it teach?** The lesson is visible without reading. A visual that only decorates is left out.
3. **Does it fit the age?** A child of 6 and a teenager of 14 never get the same look.

## 1. One world

Everything is semi-realistic 3D: real proportions and real materials, still readable from the back of a classroom. This applies to every task, including the youngest band, and to Bima, Zahra, Togar and Nona. Do not chase a trend that hurts reading from the back row.

| Rule | Value |
|---|---|
| Materials | Real materials with believable weight: skin, cloth, wood, leaf, stone, water, metal. No toy clay, no cut paper, no chrome showroom shine, no neon or glow, except things that really glow (Sun, lava, flame) |
| Light | One large soft key from the upper left, slightly warm (#FFF4E2). Weak cool fill from the back right. Soft contact shadow under everything |
| Camera | Seen from 10 to 25 degrees above, long lens, no fish-eye. Straight from the side when sizes are compared |
| Frame | One subject at about 70 percent, 6 percent empty at the edges, quiet backdrop to every edge. A cover is 4 by 3, a term is square |
| Around it | Nothing. No frame, border, rounded corner or shadow, because the app adds them |
| Edges | Real object edges, clean and readable. No ink outlines |
| Outlines | None. Shape comes from colour, light and material |
| Text | Never inside a picture, clip or model. The app adds real Indonesian text |

### Beside the interface

The interface is quiet on purpose: white and neutral grey, black text, one blue for actions, thin line icons. So the picture is the only warm, material thing on the screen. That contrast is the look, and it works in one direction only: a picture never shows a card, a button, an icon or a rounded frame.

### Read from the back row

A panel is 165 cm wide and the last row sits 6 to 8 metres away. What must be seen there is at least a tenth of the picture's height. Two shapes that touch differ clearly in lightness, not only in colour. Fine detail is a reward for the child at the board, never the point of the lesson.

## 2. Three age bands

The band comes from the grades of the IFP (`shared/age.ts`). Nobody sets it by hand. Every band is semi-realistic 3D. The band changes how much is in the frame and how calm the backdrop is, not whether the subject is real.

| | early: PAUD to kelas 2 | middle: kelas 3 to 6 | teen: SMP/MTs and up |
|---|---|---|---|
| Feeling | Clear and friendly | A place to explore | A well-made exhibit |
| Objects in frame | 1 to 3 | 3 to 8, in three depth layers | One model, opened or exploded |
| Shapes | Real proportions, large and simple | Real proportions with fine detail | Precise, real proportions |
| Backdrop | #FFF3D6, #FFE3EA, #D7F0E3 | #CFE8FF, #D7F0E3, #E4E0FF | #1B2A49, #12403C, #1F1D47 |
| Characters | Yes, as heroes | Yes, doing the thing being learned | Rarely. Ning only, small, for scale or for a daily-life scene |
| Faces on things | Never | Never | Never |
| Motion | One slow, clear move | One process from start to end | Exact, linear where physics is linear |
| Board | Cream, larger type, cast and confetti | Pale blue, cast and confetti | Neutral grey, no cast, no confetti |

Research we rely on: when beginning readers saw only pictures that matched the text, comprehension was clearly higher than with extra decoration ([npj Science of Learning, 2020](https://www.nature.com/articles/s41539-020-00073-5)). So leave out the cute extra.

## 3. Colour

| Name | Value | Use |
|---|---|---|
| coral | #FF7A59 | Warm accent |
| sunflower | #FFC233 | Light, sun, highlight |
| teal | #2BB3A3 | Water-like, calm accent |
| sky | #4AA8FF | Sky, water |
| violet | #8B6CF0 | Inner parts, night |
| pink | #FF8FB1 | Petals, tissue in models |
| leaf | #7AC74F | Plants |
| cream | #FFF7EA | Light cloth, paper |
| ink | #2B1D1A | Hair, darkest detail. Never pure black |

- Three or four of these in one picture. Real things keep their real colour.
- Fixed meanings in every visual: oxygen-rich blood red #D94B45, oxygen-poor blood blue #4A7BD0, water sky, heat coral, cold sky, soil #8A5A3B.
- The app uses blue for buttons, green for right and red for wrong. A picture must not show a tick, a cross or a button.
- The team colours belong to the teams: violet #6929C4, orange #BA4E00, teal #007D79, magenta #D02670.
- Never let colour carry the meaning alone. Two parts that differ also differ in shape or place.

## 4. The cast

A small fixed cast makes the games feel like one family. Do not invent new regular characters. Extras (a farmer, a doctor) are allowed when the lesson needs them, and stay unnamed.

### The four teams

The same four children stand for the four teams in every race, tug of war and result screen, and act in covers and clips. In pictures, clips and models they are semi-realistic 3D children with real child proportions.

| | Bima | Zahra | Togar | Nona |
|---|---|---|---|---|
| Team | Ungu, circle | Oranye, square | Toska, triangle | Magenta, diamond |
| Age | 9 | 9 | 10 | 10 |
| Skin | #A86B43 | #E0AC7E | #C98A5B | #7D4A30 |
| Head | Short dark curls | Light blue #A9D5FF hijab over hair, neck and shoulders | Straight fringe, round thin glasses | Two round curly puffs |
| Top | Violet T-shirt | Orange long-sleeved tunic | Teal T-shirt | Magenta T-shirt |
| Below | Dark grey trousers, white sneakers | Same | Same | Same |
| Manner | Tries first, then thinks | Notices details | Counts and measures | Asks why |

- Real child proportions, about six to seven heads tall. Hands have four fingers and a thumb.
- Face: readable from the back of a classroom, calm and clear. No likeness of a real person.
- The shape on the chest is always there. It is how colour-blind pupils tell the teams apart.
- Allowed faces: calm, curious, surprised, laughing, thinking. Never crying, ashamed or mocking, and never a sad loser.
- They come from different islands, but their clothes are ordinary. Traditional dress only when the topic is that dress, and then complete and correct.
- Nobody is the clever one. Rotate who explains and who tries.

In code: `Player` in `web/play/engines/figures.tsx` is still the flat board figure. In pictures: the descriptions in `style.json` and `out/ref-cast/`. If a picture and this table differ, this table wins.

### Shared with Pusat Modul

**Ning** (13, white hijab, school uniform) and **Bu Sri** (weaver from Jepara, about 50) come from the comics of Pusat Modul (`arumiworks/kbm`, `visual/gaya.json`). Use the same descriptions, so pupils meet the same people in both apps. Only the material changes: Pusat Modul draws them flat with ink lines because its pages are printed; we make them semi-realistic 3D because our pages are on a panel. Use Ning in SMP scenes, Bu Sri when the subject is weaving or craft.

## 5. Animation

| Rule | Value |
|---|---|
| One idea | One thing changes at a time. Everything else holds still |
| Order | Rest, change, rest. Hold the end state for at least one second |
| Ease | In and out for living things and hands. Constant speed for orbits, rotation and time |
| Speed | A part travels its own length in 0.4 to 1 second. Steps of a process take 1.5 to 3 seconds |
| Character moves | Natural timing, readable from the back of the room. Water, light and orbits stay smooth |
| Squash | None. Real bodies keep their volume |
| Camera | Still, or one slow move |
| Loop | Ends on the frame it started with, no jump |
| Safety | No flashing, no shaking, at most three brightness changes a second |
| Paused | Every animation in the app has a still state that already explains the idea. `prefers-reduced-motion` and the pause button show it |

In code, drive a scene from one clock (`update(t)` in `web/play/models/`), never from random numbers or frame counts, so that the same second always gives the same picture.

## 6. 3D

- Scenes in code: `web/play/models/`, three.js, helpers in `kit.ts`. Names, facts and backdrop in `shared/models.ts`, the one light in `light.ts`. The camera frames the whole scene by itself, so choose only its direction.
- Delivered models: GLB, 4 MB, 60 000 triangles, textures up to 1024 pixels, y up, nothing outside the file.
- Any 3D library may be used in code when it earns its size. It must be MIT, BSD, Apache or zlib, load only when a model opens, and work on a panel with an old Android chip.
- Not to scale is allowed when true scale would hide the lesson (planets, cells, atoms). Then the IFP says so on the screen.
- Cutaways show a flat, lighter cut face, so that nobody takes the cut for the outside.
- Each part that a pupil can touch is one named mesh or group with one marker.
- Delivered pictures and clips are semi-realistic 3D renders or the equivalent, with real proportions and real materials.

## 7. 2D

- Laboratory drawings and game pieces are SVG in the app: flat shapes, no outlines, the palette above, one soft shadow at most.
- Pictures are for what a drawing in code cannot do well: living things, places, instruments, cloth, food.
- Icons come from the free Hugeicons set and never act as illustration. The screens still use Carbon icons until they move. Never commit a file of Hugeicons Pro: its licence does not allow the files in a public repo.

## 8. Truth, culture and care

- Check facts against two good sources before you draw, and write them in `notes.json`.
- Objects from a region are drawn as they are there. Name the region in the notes. When unsure, leave the detail out and say so.
- Places of worship are shown with equal care, same angle, same light, no person praying, no deity.
- Bodies in anatomy are clean models: no blood, no wounds, no nudity beyond the organs being taught.
- Disaster scenes show the right action, never victims.
- No likeness of a real person, no known character, no brand, no copy of a named artist, studio, channel or game.

## 9. Before you deliver

- [ ] Shrink it to 200 pixels wide. Is the subject still clear?
- [ ] Turn it grey. Can the parts still be told apart?
- [ ] Count everything the task asks you to count, on the finished picture, one by one. Can each one be seen, or is one hidden behind another?
- [ ] Look for letters, extra fingers, extra limbs and melted objects.
- [ ] Put it beside three delivered visuals of the same band. Same light, same material, same angle?
- [ ] Would a pupil learn the point without any words?
- [ ] Is it semi-realistic 3D, with real proportions and real materials, not clay or cut paper?

One "no" means make it again, not explain it in the notes. `pnpm visuals:sheet <task>` puts most of these views on one page.
