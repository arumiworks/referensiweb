# Progress

## 26 Dec 2026: first version

- 238 IFPs, 399 curriculum topics linked, 21 ways to play (19 games plus labs and tools), 40 labs, 14 board tools.
- Catalogue, detail page, play board, curriculum pages, source coverage, public API, `llms.txt`, MCP endpoint, embed view.
- Tests: content rules, generators, game logic (every puzzle type can be solved), lab formulas, API, one render of every game, lab and tool, and full play-throughs of thirteen games by a test player.

## 26 Dec 2026: Carbon

- Every page rebuilt with `@carbon/react`, and the play board recoloured with Carbon tokens. No change to content, API or game rules.

## 26 Dec 2026: visuals

- `visuals/`: master design, tasks with complete prompts, a checker, and automatic placement of deliveries.
- Two new ways to play: Jelajah 3D (ten three.js scenes, or a delivered GLB) and Tayangan (a delivered clip).
- Age bands on the board, and a fixed cast for the four teams.

## 28 Dec 2026: Matematika SD complete

- Four new packs for the last open Matematika topics: measuring with clips and hand spans (kelas 1), counting to 50 (kelas 2), cm, m, g and kg (kelas 3), numbers to 1.000.000 (kelas 5). Now 242 IFPs and 403 topics. Every Matematika topic of SD/MI and SMP/MTs has a game.
- Four question makers with pictures drawn in code: units laid end to end, ribbons, tens and ones, marbles to estimate, a ruler and a kitchen scale.
- Picture questions on a team board: on a wide screen the picture stands beside the answers, or the answers take one row. Before, the clock in Tarik tambang shrank to about 45 pixels on a 1920 by 1080 board.

## 31 Dec 2026: semi-realistic 3D visuals

- Owner decision: pictures, clips and models are semi-realistic 3D, with real proportions and real materials. `visuals/MASTER.md` and `visuals/style.json` now say that. Clay is no longer the look.
- Task facts updated from the owner: bayam is green spinach for sayur bening, pura meru has seven roof tiers, congklak starts with seven shells in each small hole, ref-cast backdrop is `#FFF3D6`, Togar has a straight fringe.
- First ten priority-1 deliveries: `ref-cast`, `clip-metamorfosis`, `clip-perkecambahan`, `clip-pernapasan`, `clip-siklus-air`, `cover-bumi-gunung-api`, `cover-hidup-bersih`, `cover-makanan-sehat`, `cover-membilang-sampai-10`, `cover-metamorfosis`.
- `term-tifa` stays open. The owner chose Maluku, but the scene still describes a slim hourglass drum with a carved handle. Sources describe Maluku tifa as tubular or goblet-shaped, often without a handle, and the hourglass handled drum as the Papua form.

## 31 Dec 2026: second visual batch

- After pull request 8 merged, the live site at `https://pusat-ifp.sigrakapp.workers.dev` showed the new covers and clips on wide and narrow screens.
- The owner kept the `term-tifa` scene as written. Region stays Maluku.
- Seven more priority-1 covers: `cover-panca-indra`, `cover-pilah-sampah`, `cover-rantai-makanan`, `cover-sel-organisasi`, `cover-siaga-bencana`, `cover-siklus-air`, `cover-sistem-pencernaan`.
- `model-jantung`, `model-pencernaan` and `model-pernapasan` stay open. Trial GLBs named the parts, but the heart window, the colon frame and the lung cutaway were not clear enough to teach from the back of a room.

## 31 Dec 2026: third visual batch

- After pull request 9 merged, the live site at `https://pusat-ifp.sigrakapp.workers.dev` showed the seven new covers on wide and narrow screens.
- Ten more priority-1 term pictures: `term-bayam`, `term-congklak`, `term-durian`, `term-gamelan`, `term-gasing`, `term-gereja`, `term-gobak-sodor`, `term-kelapa`, `term-kelenteng`, `term-kelereng`.
- The three anatomy models stay open. A second set of GLBs still did not show a clear heart window, colon frame or lung cutaway.
- `term-angklung`, `term-bakiak`, `term-egrang` and `term-engklek` stay open. The pictures did not keep the asked counts, two planks, hands on the stilt tops, or the hopscotch order.
- `term-tifa` stays open. The scene is unchanged, and the region stays Maluku.
- Kartu jelajah keeps a delivered term picture inside the card, beside the word on a wide board, so the word and the buttons stay on the screen.

## 31 Dec 2026: fourth visual batch

- After pull request 10 merged, the live site at `https://pusat-ifp.sigrakapp.workers.dev` showed the ten term pictures on Kartu jelajah, on wide and narrow screens.
- Ten more priority-1 term pictures: `term-kendang`, `term-kolintang`, `term-layangan`, `term-masjid`, `term-nanas`, `term-pisang`, `term-rambutan`, `term-salak`, `term-sape`, `term-sasando`.
- The three anatomy models stay open. The cutaways were not retried, because a clear teaching view from the back of a room was still not in hand.
- `term-angklung`, `term-bakiak`, `term-egrang` and `term-engklek` stay open. The new pictures still missed the two-to-one tube lengths, the two long planks, hands on the stilt tops, or the hopscotch order.
- `term-pura` stays open. The meru did not keep seven roof tiers. `term-saluang` stays open. The flute showed five holes, not four.
- `term-tifa` stays open. The scene is unchanged, and the region stays Maluku.

## 31 Dec 2026: fifth visual batch

- After pull request 11 merged, the live site at `https://pusat-ifp.sigrakapp.workers.dev` showed the ten term pictures on Kartu jelajah, on wide and narrow screens. Each picture loaded, stayed inside the card, and the buttons stayed on the screen. No sideways overflow.
- Five remaining priority-1 term pictures that had not failed a fact check: `term-semangka`, `term-tifa`, `term-tomat`, `term-wihara`, `term-wortel`.
- Five priority-2 term pictures: `term-gadang`, `term-honai`, `term-joglo`, `term-kawung`, `term-parang`.
- `term-tifa` keeps the written scene. The region stays Maluku.
- The three anatomy models stay open. The four repeatedly failed game pictures stay open. `term-pura` and `term-saluang` were not retried in this batch.
- `term-megamendung` stays open. The pictures did not show seven countable steps of blue.
- The play-through tests use `batik`. After `term-kawung` and `term-parang` landed, both picture questions shared the prompt "Gambar apa ini?", so the test player sometimes pressed the other pictured word. The player now takes the answer from the picture. The alt texts do not name the answer. The quiz picture itself is labelled "Gambar soal".

## 31 Dec 2026: a way in for visuals

- Makers and the installer are now two roles. Raw results wait in `visuals/inbox/`, `pnpm visuals:install` cuts, converts and checks them, and `pnpm visuals:sheet` shows them the way the app cuts them.
- One short brief per task instead of one long page. The queue holds no status, so two deliveries no longer collide in the same line. `pnpm visuals` prints the state.
- What earlier attempts got wrong now stands in the task itself (`missed`) and in its brief. Write it there and not here.
- The catalogue card gets its own small file of each cover.
- Tried from end to end with drawn test pictures and a test clip, which were removed again. Not tried yet with a GLB model.

## Known limits

- No teacher has reviewed the content.
- Not yet tried on a real panel.
- The boards of 28 December were not seen in a browser before the pull request, because the agent had none that could open `pnpm dev`. The pictures were rendered and looked at one by one. Look at Tarik tambang and Balap karung of `panjang-dan-berat` and `membaca-jam` first.
- Coverage of the reference sites was judged from titles and descriptions. The original games were not played.

## Lessons

- In the crossword and pipe makers, start from a solved board. Random boards are often impossible.
- Carbon does not publish its button colours as variables, so `styles.css` gives them a fallback.
- `shared/modes.ts` must stay free of zod, or the validator ends up in the page.
- A drawing with more than two odd points has no one-stroke path. The test checks every drawing.
- A new picture kind goes in `Figure` in `shared/generators.ts` and in `web/play/figure.tsx`. Test that the picture and the right answer agree, and that its `aria-label` does not name the answer.
