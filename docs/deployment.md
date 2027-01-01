# Deployment

A push to `main` runs `.github/workflows/deploy.yml`: tests, build, upload the Worker without switching, find or create the D1 database `pusat-ifp`, migrations, content, switch to the new Worker, then `scripts/check-live.ts`. A pull request only runs the tests. There is no preview site or preview database.

Repository secrets: `CLOUDFLARE_API_TOKEN` (Workers and D1 edit rights), `CLOUDFLARE_ACCOUNT_ID`, and optionally `HUGEICONS_PRO`. The Cloudflare secrets are given only to the steps that call wrangler or `prepare-d1.ts`. `HUGEICONS_PRO` is given only to the build.

Roll back: `pnpm exec wrangler rollback`, or revert the commit on `main`. The content tables are rebuilt from the repo each time. A migration is never edited after it has been deployed, add a new one.
