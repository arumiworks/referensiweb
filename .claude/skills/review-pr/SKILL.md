---

name: review-pr
description: Look at a pull request that another session made, and report. Use when asked to review. You change no code.
---

# Review a pull request

Use a session that did not make the change. Read the description last, so that you judge the change and not the promise.

1. Read the difference. What could break for a class in front of the panel?
2. Run it: `pnpm verify`, then `pnpm dev` at 1920 by 1080 with the longest text and the most teams.
3. Check by kind. Content: two right answers, wrong facts, hard words. Screen: the list at the end of `DESIGN.md`. Visual: count what the brief asks to count. Workflow: who can read which secret, and what happens when a step fails.
4. Report in Indonesian, the most important first: what is wrong, where (file and line), how you saw it, what would fix it. Say what you did not check. No findings is a good result, so say that plainly.
5. Do not push, merge or close. The maker fixes, the owner merges.
