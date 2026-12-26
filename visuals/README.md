# Visuals

Pictures, clips and 3D models for the IFPs, made by agents that are good at them. A delivered file shows up in the app by itself. Nobody edits an IFP for it.

| File | What it is |
|---|---|
| `MASTER.md` | **The mandatory design guide**: look, age bands, colour, the cast, motion |
| `AGENTS.md` | How to take a task and deliver it |
| `../docs/START-PROMPTS.md` | A prompt to paste into a new agent session |
| `INDEX.md` | Every task with a complete prompt, ready to paste. Generated |
| `style.json` | The words of the master design that go into each prompt |
| `tasks/` | One file per task |
| `out/` | Deliveries, one folder per task |

Where each kind appears:

| Slot | Where |
|---|---|
| `cover` | Catalogue card, detail page, start screen of the board |
| `term` | The back of a word card, and a picture question "Gambar apa ini?" in every quiz of that IFP |
| `clip` | A way to play called Tayangan: watch, then discuss |
| `model` | A way to play called Jelajah 3D: turn, touch the parts, then guess them |
| `reference` | Not shown. Guides other visuals |

`pnpm build` checks every delivery, shrinks pictures and copies the files into the app as static files with a hash in the name. Nothing is uploaded by hand. When the folder grows past about 200 MB, move the files to the Backblaze bucket the way Pusat Modul does (`skrip/kirim-bahan.ts` in `arumiworks/kbm`) and keep the same task files.
