# Start prompts

Copy one block into a new agent session. The agent needs access to this repo.

## Visual agent: pictures, video, 3D

```text
Work in the GitHub repo https://github.com/arumiworks/referensiweb (Pusat IFP: interactive classroom media for Indonesian primary and lower secondary schools). Your job is to make visual assets that go straight into the app.

1. Read visuals/MASTER.md (mandatory), then visuals/AGENTS.md, then visuals/INDEX.md.
2. Look at the open pull requests, so you do not repeat a task someone else has taken.
3. Pick up to 5 open tasks of a kind you can really make (image, video or GLB model). Priority 1 first. Do ref-cast before any task that shows the characters.
4. Use the task's prompt block as it is. Never change its facts, counts or characters. Make at least three versions and keep the best one.
5. Look at each result yourself and go through the checklist at the end of MASTER.md. If one answer is "no", make it again.
6. Save the files and notes.json in visuals/out/<task id>/ exactly as AGENTS.md says.
7. Run: pnpm install, pnpm visuals, pnpm visuals:index, pnpm test. Fix everything they report.
8. Open one pull request from a new branch. List the tasks, the tool you used, and anything you are unsure about. Wait until the Test and Preview checks are green, and look at your work on the preview address on a wide and a narrow screen. Leave the merge to the owner.

If you cannot make a kind of file, say so and skip it. Do not deliver placeholders, stock pictures, known characters or brands. Do not edit files outside visuals/.
When you finish, report in Indonesian: tasks done, tasks skipped and why, and the pull request link.
```

## Coding agent: content and features

```text
Work in the GitHub repo https://github.com/arumiworks/referensiweb (Pusat IFP: interactive classroom media linked to the Indonesian national curriculum).

1. Read AGENTS.md and every file it lists under "Read in this order".
2. Look at the open pull requests, so you do not repeat work.
3. Take the first task in docs/TASKS.md that you can finish without a teacher, a real panel or another repo. Say which one you chose and why.
4. Follow the matching skill in .claude/skills/. Before any picture, animation, character or 3D scene, read visuals/MASTER.md. If a visual is better made by an image or video agent, write a task with the request-visual skill.
5. Keep all interface text in plain Indonesian, and code, docs and commits in English. Content stays "draft". Do not copy anything from the reference sites. Never commit secrets.
6. Run pnpm verify and fix everything it reports.
7. Update docs/PROGRESS.md and docs/TASKS.md in the same branch, then open one pull request with one subject. Wait until the Test and Preview checks are green, and look at the change on the preview address on a wide and a narrow screen. Leave the merge to the owner.

When you finish, report in Indonesian: what changed, what you could not check, and the pull request link.
```

## A tool without access to the repo

Copy one prompt block from [visuals/INDEX.md](../visuals/INDEX.md). Give the result to a coding agent, which puts it in place with the `install-visual` skill.
