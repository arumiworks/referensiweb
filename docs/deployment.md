# Deployment

A push to `main` runs `.github/workflows/deploy.yml`: tests, build, find or create the D1 database `pusat-ifp`, upload the Worker without switching, migrations, content, switch to the new Worker, then `scripts/check-live.ts`. The database id is written before the upload, because `wrangler.jsonc` holds a placeholder and the upload refuses it. The switch log may not print a workers.dev address. The job still continues, and the live check uses https://pusat-ifp.sigrakapp.workers.dev. After the commit appears, hashed files under `/assets/` and `/media/` can still 404 for a few seconds, so the live check retries those files for up to a minute. A pull request only runs the tests. There is no preview site or preview database.

Repository secrets: `CLOUDFLARE_API_TOKEN` (Workers and D1 edit rights), `CLOUDFLARE_ACCOUNT_ID`, and optionally `HUGEICONS_PRO`. The Cloudflare secrets are given only to the steps that call wrangler or `prepare-d1.ts`. `HUGEICONS_PRO` is given only to the build.

Roll back: `pnpm exec wrangler rollback`, or revert the commit on `main`. The content tables are rebuilt from the repo each time. A migration is never edited after it has been deployed, add a new one.
