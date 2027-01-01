---

name: ship-change
description: Bring one task from docs/TASKS.md or from the owner to a pull request that can be merged. Use for every change.
---

# From task to pull request

1. Look at the open pull requests, so you do not repeat work or touch the same files.
2. Branch from the newest `main`: `claude/<topic>` or the name your tool gives.
3. Do the work with its own skill. One subject. A change that is only for order goes in a commit of its own.
4. Look at it with `pnpm dev` at 1920 by 1080. Take a picture before and after when a screen changed.
5. `pnpm verify`. Fix the cause of every error. Never skip or loosen a test.
6. Update the docs that your change makes wrong. Delete the finished line in `docs/TASKS.md`. Do not write a diary.
7. Push and open the pull request with the template. Say what you did not check.
8. Stay until the Test check is green. The owner merges.
