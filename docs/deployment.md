# Deployment

A push to `main` runs `.github/workflows/deploy.yml`: tests, build, find or create the D1 database `pusat-ifp`, migrations, content, then the Worker. A pull request does the same on the Worker and database `pusat-ifp-preview`, which all pull requests share, so the newest run is what you see there.

Repository secrets: `CLOUDFLARE_API_TOKEN` (Workers and D1 edit rights) and `CLOUDFLARE_ACCOUNT_ID`.

Roll back: revert the commit on `main`. The content tables are rebuilt from the repo each time. A migration is never edited after it has been deployed, add a new one.
