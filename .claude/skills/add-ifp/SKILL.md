---

name: add-ifp
description: Add or improve one IFP topic pack in content/ifp. Use for any new media, question or term.
---

# Add an IFP

1. Find the topic: `pnpm curriculum:gaps ipa 8`, or read the topic in `content/curriculum/`.
2. `pnpm content:new <id> <subject> <topic code>`. The id is short, Indonesian and lower case. It prints the goals to cover.
3. Fill the parts that fit the goals. Leave the others empty.
   - `terms`: a word and a meaning that does not contain the word. Four give cards, six give memory and matching. Four single words of 3 to 10 letters give the word games.
   - `questions`: the first option is the right one. Wrong options are believable mistakes, not jokes. Ask why and how, not only what.
   - `groups`: at least two in a `set`. Every item fits exactly one group.
   - `sequences`: 3 to 9 steps with only one right order.
   - `generator`, `lab`, `tool`: only names that exist.
4. Check every fact at a good source. Put anything that can differ or change in `note`.
5. Follow `write-indonesian`. Then `pnpm check:content`, and play it with `pnpm dev`.

Keep `status: "draft"`. Do not copy questions from other sites or books.
