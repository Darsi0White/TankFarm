# Tank Farm Online — Cloudflare edition

## Status

**Prototype, not ready for unrestricted public launch.** Original offline game v70 is preserved as `legacy.html`. The online Worker implementation lives in `src/worker.js`, stores players/game saves in D1, and serves the original game with an injected cloud save bridge at `/game`.

Features: nickname/password signup, server sessions, separate saves, friend requests, private messages, item gifts with atomic database trigger, two ranking scopes, responsive dashboard. Login works from phone and computer (after deployment).

**Security limitations:** Game resource gains, replay validation, and prices are still computed in the client. Dishonest players can forge their saves, farm experience, or rankings. Do not invite the public until game actions and replay rewards are validated server-side and developer mode is disabled. Currently no password recovery. Do not reuse passwords.

## Setup (Cloudflare Workers + D1)

1. In Cloudflare, create a **D1 SQL database** named `tankfarm-db` in the free plan.
2. Copy the new D1 database ID (UUID, **not a password**) and replace `REPLACE_WITH_YOUR_D1_DATABASE_ID` in `wrangler.jsonc`. Do not change the D1 binding name `DB`.
3. Connect GitHub repository `Darsi0White/TankFarm` to **Workers & Pages > Create Worker > Import a repository**. Worker/project name must match `tankfarm-online` in `wrangler.jsonc` (see Cloudflare Workers Builds docs).
4. Build command: `npm install`. Deploy command: `npx wrangler d1 migrations apply DB --remote && npx wrangler deploy`. Or run these locally with Wrangler after logging in. Execute D1 migrations **before** launching the app.
5. The public address will be `https://tankfarm-online.<your-subdomain>.workers.dev` (depending on the selected domain).
6. Test `/api/health`, registration, login, account logout/login on mobile, friend requests, messages, saves, and gifts with two test users.

The static legacy game lives in `public/legacy.html` so Worker static assets serve it, while `/game` authenticates and embeds the proper user save.

D1 migration files:
- `0001_init.sql`: accounts, sessions, saves, friends, messages, gifts.
- `0002_atomic_gifts.sql`: prevents concurrent gift requests from duplicating inventory.

## Free plan limitations

Cloudflare Workers/D1 Free has request, database operations and storage quotas. This is not a guarantee of lifetime free unlimited usage. Automatic deployment requires GitHub integration; no personal PC needs to run continuously.

## Retired Render prototype

`server.js` and `render.yaml` refer to the **old** Render/PostgreSQL prototype, not Cloudflare. Do not use them for Cloudflare deployment. Render services can be suspended separately after checking that no player data needs migration.
