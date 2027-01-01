# Visuals

Pictures, clips and 3D models for the app. Other agents make them, one agent installs them, and the files live in this repo. An installed file shows up in the app by itself. Nobody edits an IFP or a page for it.

## Who does what

| Role                                   | Reads                                                       | Does                                                                                      |
| -------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| **Maker**, an image, video or 3D agent | [AGENTS.md](AGENTS.md)                                      | Takes a brief, makes the visual, puts the raw file in `inbox/<task>/` on a branch         |
| **Installer**, a coding agent          | [install-visual](../.claude/skills/install-visual/SKILL.md) | Judges it, runs `pnpm visuals:install`, looks at it in the app, finishes the pull request |
| **Owner**                              | The pull request                                            | Decides about the look and the facts, merges                                              |

One agent may be maker and installer. It still does both parts.

```
tasks/<task>.json -> briefs/<task>.md -> inbox/<task>/ -> out/<task>/ -> /media/... on the site
   what we need       what to paste       raw result     checked file     made by the build
```

## What is where

| Path         | What it is                                                                             |
| ------------ | -------------------------------------------------------------------------------------- |
| `MASTER.md`  | **The mandatory design guide**: the two looks, colour, age bands, the cast, motion, 3D |
| `INDEX.md`   | The queue: every task, the most needed first. Generated                                |
| `briefs/`    | One page per task: the prompt and how to hand it over. Generated                       |
| `tasks/`     | One file per task. The source of the briefs                                            |
| `style.json` | The words of the master design that go into each prompt                                |
| `inbox/`     | Raw results on their way in. Always empty on `main`                                    |
| `out/`       | Installed files, one folder per task                                                   |

Prompts to start an agent with are in [docs/START-PROMPTS.md](../docs/START-PROMPTS.md).

## Where each kind appears

| Slot        | Look               | Shape                   | Where                                                                                                                                                                                      |
| ----------- | ------------------ | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `game`      | Paper              | 4 by 3                  | The picture of one way to play, laboratory or board tool: on the button that chooses it and on its start screen. The id is `game-` and a key of `GAME_KEYS` in `shared/modes.ts`. No `ifp` |
| `cover`     | Paper              | 4 by 3                  | Catalogue card and detail page of one IFP                                                                                                                                                  |
| `term`      | Real               | Square                  | The back of a word card, and a picture question "Gambar apa ini?" in every quiz of that IFP                                                                                                |
| `clip`      | Real               | 16 by 9                 | A way to play called Tayangan: watch, then discuss                                                                                                                                         |
| `model`     | Real               | GLB and a still, 4 by 3 | A way to play called Jelajah 3D: turn, touch the parts, then guess them. The still shows while it loads and where 3D does not run                                                          |
| `reference` | As its `look` says | Any                     | Not shown. Guides other visuals                                                                                                                                                            |

Ask only for a visual that has a place in this table. A new kind of place starts with the screen that shows it, then a slot in `scripts/visuals.ts` and `style.json`, then the tasks.

A test makes sure that every game has a task, so a new way to play, laboratory or tool comes with its `game-` task.

## A new one in place of an old one

Only the owner asks for that. Put `"redo": true` in the task. The old file stays on the site, the task counts as open again, and the installer takes the line away when the new one is in place.

## Size of the repo

The installer turns every picture into WebP, so a picture is a few hundred KB. Use **Squash and merge** for these pull requests, so the raw files in `inbox/` never enter the history of `main`. When `out/` passes about 200 MB, move the files to the Backblaze bucket the way Pusat Modul does (`skrip/kirim-bahan.ts` in `arumiworks/kbm`) and keep the same task files.
