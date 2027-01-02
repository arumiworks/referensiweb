---

name: check-live
description: Check the live site after a deploy. Use after a merge to main, or when something on the site looks wrong.
---

# Check the live site

1. `node scripts/check-live.ts https://pusat-ifp.sigrakapp.workers.dev <commit>`. It waits for the commit, then opens the home page, one detail page, one file under `/assets/` and every media address. If those files 404 just after the switch, it retries for up to a minute.
2. Open what the change was about, at 1920 by 1080, and play it once.
3. Something is broken: prepare a pull request that reverts the commit, say what is broken and since when, and let the owner merge it. Do not change the database, the Worker or a setting by hand.
4. Report in Indonesian: works, or what does not, with the address.
