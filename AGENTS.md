# Working in this repo

Pusat IFP is a catalogue of our own interactive media for classroom panels. One IFP is one JSON file in `content/ifp/`. Its ways to play come from what is in the file, so one good file can be a quiz, a race, a crossword and more.

## Read in this order

1. `docs/CONTEXT.md`: what the owner wants and has decided.
2. `docs/PROGRESS.md` and `docs/TASKS.md`: what is done and what is next.
3. The skill for your job in `.claude/skills/`: `add-ifp`, `map-curriculum`, `add-engine`, `write-indonesian`, `simplify-screen`, `review-ifp`, `request-visual`, `install-visual`, `add-3d-scene`.
4. Before any change to a screen: `DESIGN.md` (Carbon), then `docs/ifp-design-system.md`. The second wins on the play board.
5. Before any picture, animation, character or 3D scene, also one drawn in code: `visuals/MASTER.md`. It is mandatory. Agents that only make visuals start at `visuals/AGENTS.md`. The agent that installs them uses `install-visual`.

More: `docs/architecture.md`, `docs/api.md`, `docs/curriculum.md`, `docs/deployment.md`.

## Rules

- Code, comments, commits and docs are in English. Everything a teacher or pupil reads is in Indonesian.
- Never copy code, questions, pictures, names or characters from the reference sites. Make your own.
- `status` stays `draft`. Only a named teacher's review changes it, and the owner tells you so.
- Never list a way to play that does not work. Modes come from `modesOf()`, not from a list in the content.
- No voice, no camera, no pupil accounts, no stored pupil data, no dark theme.
- No secrets in the repo.
- When you learn something the next agent needs, add it to `docs/PROGRESS.md` or `docs/CONTEXT.md` in the same pull request.

## Commands

| Command | Use |
|---|---|
| `pnpm install` | Install. Node 22.18 or newer, pnpm from `package.json`. |
| `pnpm verify` | Everything CI runs. Run it before you push. |
| `pnpm check:content` | Fast check of all content. |
| `pnpm content:new <id> <subject> <topic>` | Start an IFP and print the goals it must cover. |
| `pnpm curriculum:gaps mtk 4` | Topics that no IFP covers yet. |
| `pnpm visuals` | Check visual tasks, the inbox and deliveries, and print their state. |
| `pnpm visuals:install [id]` | Put results from `visuals/inbox/` in place. |
| `pnpm visuals:sheet <id>` | Make one picture to judge a delivery with. |
| `pnpm visuals:index` | Rewrite `visuals/INDEX.md` and `visuals/briefs/` after a change in `visuals/tasks/` or `style.json`. |
| `pnpm visuals:prompt <id>` | Print one complete brief. |
| `pnpm content:schema` | Rewrite `content/schema.json` after a change in `shared/ifp.ts`. |

## Pull requests

Branch from `main`, keep one subject per pull request, and wait for the Test check. There is no preview site, the owner does not want one. Look at your change with `pnpm dev` on a wide and a narrow screen before you push. A merge to `main` deploys by itself, so check the live site after it.
