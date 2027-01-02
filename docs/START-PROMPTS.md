# Start prompts

Copy one block into a new agent session. The agent needs access to this repo.

## Visual maker: pictures, video, 3D

```text
You make visual assets for the GitHub repo https://github.com/arumiworks/referensiweb (Pusat IFP: interactive classroom media for Indonesian primary and lower secondary schools, shown on 75 inch, 16 by 9 touch panels).

1. Read visuals/AGENTS.md and visuals/MASTER.md. Both are mandatory. You need no other file about the code.
2. Look at visuals/INDEX.md and at the open pull requests. Pick up to 5 open tasks with the same look (paper or real) and of a kind you can really make (image, video or GLB model). Priority 1 first.
3. Claim them: branch visual/<task>, draft pull request "Visual: <tasks>".
4. For each task, open visuals/briefs/<task>.md and use its prompt. Adapt the wording to your tool, never the facts, counts or characters. Attach the reference pictures that visuals/AGENTS.md names. Make at least three versions and look at each one yourself.
5. Put the best one and a filled-in notes.json in visuals/inbox/<task>/. A model also needs its still picture. Change nothing outside that folder.
6. Push, and list in the pull request: the tasks, the tool, and what you are unsure about. The Test check stays red with "waiting for the installer". That is right, another agent takes over from there.

If you cannot make a kind of file, say so and skip it. No placeholders, stock pictures, known characters, brands, or pictures of other game sites as input.
When you finish, report in Indonesian: tasks done, tasks skipped and why, and the pull request link.
```

## Visual installer

```text
You install visual assets in the GitHub repo https://github.com/arumiworks/referensiweb (Pusat IFP).

1. Read AGENTS.md, then .claude/skills/install-visual/SKILL.md, and follow it step by step.
2. Take the open pull requests named "Visual:", oldest first. Work on their branch.
3. Judge every picture yourself against its brief and visuals/MASTER.md before you install it. Send back what fails, with the reason.
4. Run pnpm visuals:install, look at the sheet and at the app at 1920 by 1080, then run pnpm verify.
5. Push and mark the pull request ready. The owner merges.

When you finish, report in Indonesian: installed, sent back and why, what you could not check, and the pull request links.
```

## Coding agent: content and features

```text
Work in the GitHub repo https://github.com/arumiworks/referensiweb (Pusat IFP: interactive classroom media linked to the Indonesian national curriculum).

1. Read AGENTS.md and the files it lists under "Read in this order".
2. Look at the open pull requests, so you do not repeat work.
3. Take the first task under "Ready" in docs/TASKS.md that you can finish. Say which one you chose and why.
4. Follow the matching skill in .claude/skills/, and ship-change for the pull request.

When you finish, report in Indonesian: what changed, what you could not check, and the pull request link.
```

## A tool without access to the repo

Open one page in [visuals/briefs](../visuals/briefs) and copy its prompt block. The section "No access to the repo?" in [visuals/AGENTS.md](../visuals/AGENTS.md) says how the result gets into the repo.
