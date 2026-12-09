# Tank Farm Online (prototype)

Tank Farm v70 migrated into a web app: account login, cloud saves, friend requests, direct messages, item gifts and rankings. The original offline game source is in `legacy.html`; `/game` injects the authenticated cloud-save bridge.

## Run locally

1. Install Node.js 20+ and a PostgreSQL database.
2. Set `DATABASE_URL` in the environment (do not commit it).
3. Run `npm install` then `npm start`.
4. Open http://localhost:3000.

PostgreSQL tables are initialized on startup. `/api/health` shows readiness without secrets.

## Online deployment

Use Render Web Service with `npm install` / `npm start` and set `DATABASE_URL` to the Render PostgreSQL internal URL. The `render.yaml` does **not** create any database or incur a paid database purchase automatically. Check PostgreSQL pricing and backups before production.

## Important security warning

**Early technical prototype, not an anti-cheat-safe public release.** The current Tank Farm v70 calculates game resources and experience in the browser. The server stores snapshots, checks ownership/version and handles social transfers transactionally, but it does not yet validate each farming/replay reward. A determined user can falsify their own progress or game data. Before opening public signup, all authoritative game actions, timers, costs, and replay rewards must be verified server-side. Developer mode must be removed on the public gameplay build. Gift/version conflicts are signaled as errors and require a reload.

Passwords use scrypt, sessions are stored as hashed random tokens, HTTP-only cookies, and friend/message permissions are server checked. No email recovery is available; a lost password cannot currently be reset.

The repository is currently **public**. Keep secrets in Render environment variables and switch the GitHub repository to private if you don't want to expose source code.
