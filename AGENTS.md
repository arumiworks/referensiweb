# Working in this repo

Pusat IFP is a catalogue of our own interactive media for classroom touch panels. One IFP is one JSON file in `content/ifp/`. Its ways to play come from what is in the file, so one good file can be a quiz, a race, a crossword and more.

## Read in this order

1. `docs/CONTEXT.md`: goal, terms, limits and pitfalls.
2. `docs/DECISIONS.md`: what the owner has decided. It wins over every other text here.
3. `docs/TASKS.md`: what is next. A larger plan that is under way has a file in `docs/plans/`.
4. The skill for your job in `.claude/skills/`. These files are for every agent, so open them yourself when your tool does not load skills.
5. Before any change to a screen: `DESIGN.md`, and the skill `panel-ui`.
6. Before any picture, animation, character or 3D scene, also one drawn in code: `visuals/MASTER.md`.

Agents that only make visuals start at `visuals/AGENTS.md`. More: `docs/architecture.md`, `docs/api.md`, `docs/curriculum.md`, `docs/deployment.md`.

| Job                                               | Skill                                                              |
| ------------------------------------------------- | ------------------------------------------------------------------ |
| A new or changed IFP                              | `add-ifp`, `map-curriculum`, `write-indonesian`, then `review-ifp` |
| A way to play, a laboratory, a board tool         | `add-engine`                                                       |
| A screen                                          | `panel-ui`, `simplify-screen`                                      |
| A 3D scene in code                                | `add-3d-scene`                                                     |
| A picture, clip or model for someone else to make | `request-visual`                                                   |
| Putting a delivered visual in place               | `install-visual`                                                   |
| From a task to a pull request                     | `ship-change`                                                      |
| Looking at someone else's pull request            | `review-pr`                                                        |
| After a deploy                                    | `check-live`                                                       |

## Rules

- Code, comments, commits and docs are in English. Everything a teacher or pupil reads is in plain Indonesian.
- Never copy code, questions, pictures, names or characters from other teaching or game sites. Make your own.
- `status` stays `draft`. Only a named teacher's review changes it, and the owner tells you so.
- Never list a way to play that does not work. Modes come from `modesOf()`, not from a list in the content.
- No voice, no camera, no pupil accounts, no stored pupil data, no dark theme.
- No preview or staging site. A merge to `main` goes straight to production.
- No key, token, password, licence key or Hugeicons Pro icon in the repo, in a log or in a message. They live in the environment and in the repository secrets, and the owner sets them.
- One fact has one home. What code, git or a pull request already says is not written again in the docs.

## Commands

| Command                                   | Use                                                                                                  |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `pnpm install`                            | Install. Node 22.18 or newer, pnpm from `package.json`.                                              |
| `pnpm dev`                                | The pages, the API and a local database together.                                                    |
| `pnpm verify`                             | Everything CI runs, including Biome. Run it before you push.                                         |
| `pnpm check:content`                      | Fast check of all content.                                                                           |
| `pnpm content:new <id> <subject> <topic>` | Start an IFP and print the goals it must cover.                                                      |
| `pnpm curriculum:gaps mtk 4`              | Topics that no IFP covers yet.                                                                       |
| `pnpm content:schema`                     | Rewrite `content/schema.json` after a change in `shared/ifp.ts` or `shared/modes.ts`.                |
| `pnpm visuals`                            | Check visual tasks, the inbox and deliveries, and print their state.                                 |
| `pnpm visuals:install [id]`               | Put results from `visuals/inbox/` in place.                                                          |
| `pnpm visuals:sheet <id>`                 | Make one picture to judge a delivery with.                                                           |
| `pnpm visuals:index`                      | Rewrite `visuals/INDEX.md` and `visuals/briefs/` after a change in `visuals/tasks/` or `style.json`. |

## Before you push

Look at your change with `pnpm dev` at 1920 by 1080, with the longest text and the most teams. Run `pnpm verify`. One subject in one pull request. The owner merges.
