# Decisions

- **2026-12-21, one service:** API, MCP, agent and web run in one Node process, because one URL is simpler to deploy, test and keep awake.
- **2026-12-21, Render over Vercel:** the simulator, SSE and MCP suit an always-on server better than short-lived functions.
- **2026-12-21, Neon Postgres:** its free plan is permanent, while Render's free Postgres expires after 30 days.
- **2026-12-21, PGlite locally:** real Postgres SQL with no install, so tests and `start.bat` need no Docker.
- **2026-12-21, MCP SDK v2:** its handler serves both current and older protocol clients by default.
- **2026-12-21, Genie calls `/mcp` over HTTP:** the brief asks for the same tools, and this also tests the real MCP path on every chat.
- **2026-12-21, confirmation ids hidden from the model:** the model cannot misuse an id it never sees.
- **2026-12-21, quantity edits inside `add_to_cart`:** `mode: set` covers "make it two" and removal while keeping exactly the eight required tools.
- **2026-12-21, cross-city dish is a warning on add but blocked at preview:** the organisers' tests may add D0001 for any city, and no undeliverable order can still be placed.
- **2026-12-21, simulator sleeps when idle:** constant polling would keep Neon awake and use up its free compute hours.
- **2026-12-21, Hinglish as the bonus:** it needs no new screens and is covered by the same guardrail tests.
- **2026-12-21, `ARCHITECTURE.md` in capitals:** the brief asks for that name, and one file avoids two versions drifting apart.
- **2026-12-21, descriptions removed from MCP output:** they only repeat cuisine and city, so removing them closes the injection route for outside assistants too.
- **2026-12-21, TypeScript 6.0:** the ESLint TypeScript plugin does not support TypeScript 7 yet.
- **2026-12-21, small in-house router in `web/`:** five screens do not justify a routing library.
- **2026-12-21, ESLint 9 in `web/`:** the accessibility plugin does not support ESLint 10 yet.
