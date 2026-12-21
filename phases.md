# Phases: Twiggy Genie

Target: everything below built and verified in one 24-hour run. Contest deadline: 26 Dec 2026, 11:59 PM IST.

Phases run in order, except 1 and 4, which run in parallel. If time gets short, cut from the bottom of the "Cut line" list, never from guardrails or tests.

## Phase 0: Plan
- [x] PRD additions, architecture, API contract, design direction, repo on a feature branch

## Phase 1: Commerce API and guardrails (M1, M2, M5)
- [x] Database, seed, auth, profiles, eval token
- [x] Search, menu, cart, checkout, orders, simulator

Done when: tests prove diet, allergen, closed-restaurant, isolation and confirmation rules, including simultaneous place calls.

Still to check: simultaneous place calls on real Postgres (so far only on PGlite).

## Phase 2: MCP server (M3)
- [x] Eight tools on `/mcp` with typed schemas and bearer auth

Done when: a real MCP client completes an order, and both new and older protocol clients connect.

## Phase 3: Genie agent (M4, G1, Hinglish)
- [x] Streaming loop over MCP, confirmation gate, conversation memory (tested with a scripted model)
- [ ] Same checks with real Gemini

Done when: scripted-model tests prove no order without a separate "yes".

## Phase 4: Web app (M1, M4, G1, G3)
- [x] Screens: sign-up, profile, chat, tool trace, live cart, live order tracking, token page
- [ ] Full journey against the real agent (so far only against the mock)

Done when: the full journey works in a browser on desktop and mobile.

## Phase 5: Evals (M6)
- [x] Eval runner and scorers, unit-tested with fake transcripts
- [ ] 40 sample intents plus our attack and Hinglish cases, results in README

Needs: a Gemini key in `.env`.

## Phase 6: Delivery
- [ ] README, `start.bat`, Dockerfile, Render config
- [ ] Deploy, then repeat contract tests against the live URL

Needs: Render and Neon sign-in, and permission to push to a public GitHub repo.

## Cut line
Keep in this order: M1 to M6, G1, Hinglish, G3. G2 (order memory) only if all of the above is verified.
