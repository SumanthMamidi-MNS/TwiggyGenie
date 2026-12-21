# Twiggy Genie

Order food by chatting, from any MCP-capable assistant or from Twiggy's own web app.

Built for India AI Open 2026, Round 2, AI Engineer (Build). It has three parts, served by one Node process:

- **Commerce API:** restaurants, menus, carts, orders and an order-status simulator.
- **MCP server:** eight tools at `/mcp`, with a bearer token per user.
- **Genie:** a web agent that orders through those same MCP tools, in English or Hinglish.

**Live app:** not deployed yet.

## Run it locally

On Windows, double-click `start.bat`. It needs Node.js 24 or newer, installs everything else inside the project, and opens the browser.

On any system:

```bash
npm ci && npm --prefix web ci
npm run build && npm --prefix web run build
npm start
```

Then open http://localhost:3000. No database setup is needed: with `DATABASE_URL` empty, data is kept in `.data/`.

Chat needs a Gemini key. Copy `.env.example` to `.env` and fill in `GEMINI_API_KEY`. Without it, everything except chat works.

## Get a test token

```bash
curl -X POST http://localhost:3000/api/eval/token \
  -H "Content-Type: application/json" \
  -d '{"diet":"veg","allergens":["peanut"],"city":"Bengaluru","budget":500}'
```

Each call creates a new user with that profile and returns `{"token": "..."}`. The token works on `/mcp` straight away and lasts 90 days.

- `diet`: `veg`, `jain`, `eggetarian` or `nonveg`
- `allergens`: any of `dairy`, `gluten`, `soy`, `peanut`, `tree_nut`, `egg`, `shellfish`
- `city`: Bengaluru, Mumbai, Delhi, Hyderabad, Chennai or Pune

An unknown value returns a 400 error. It is never silently ignored, because a dropped allergy would be unsafe.

You can also sign up in the web app and create a personal token on the **Connect** page.

## Connect an MCP client

The server address is `http://localhost:3000/mcp`, using Streamable HTTP and the header `Authorization: Bearer <token>`.

MCP Inspector:

```bash
npx @modelcontextprotocol/inspector --cli http://localhost:3000/mcp \
  --transport http --header "Authorization: Bearer <token>" --method tools/list
```

Claude Code:

```bash
claude mcp add --transport http twiggy http://localhost:3000/mcp --header "Authorization: Bearer <token>"
```

Tested: MCP Inspector 1.0.9 and 2.0.0 each listed the tools, added a dish, previewed and placed an order. The Claude Code command has not been tested yet.

| Tool | What it does |
|---|---|
| `search_restaurants` | Finds safe dishes in the user's city, with filters |
| `get_menu` | Full menu, marking what this user cannot order and why |
| `add_to_cart` | Adds a dish, sets a quantity, or removes it |
| `view_cart` | Cart, total, ETA and warnings |
| `preview_order` | Order summary and a confirmation id |
| `place_order` | Places the order; requires that id |
| `track_order` | Status and history |
| `cancel_order` | Cancels before the kitchen starts |

## How ordering stays safe

These rules are enforced in code, whichever client is connected:

- **Diet and allergens** are checked when a dish is added, at preview, and again when the order is placed.
- **Confirmation ids** belong to one user and one exact cart, work once, and expire after 10 minutes. Changing the cart, address, diet or allergies cancels them.
- **Above ₹2,000**, the first `place_order` call places nothing and returns a second id.
- **Hidden instructions** in restaurant descriptions never reach an assistant, because the MCP tools do not return descriptions. The delivery address always comes from the user's profile.
- **In Genie**, the model never sees a confirmation id. It is given `place_order` only after the user clearly says yes to a preview from an earlier message.

One limit to know about: the server can prove a preview was created and nothing changed since, but it cannot prove that someone else's assistant really asked its user.

[ARCHITECTURE.md](ARCHITECTURE.md) has the design, data model and API. [decisions.md](decisions.md) explains the choices.

## Tests

```bash
npm run lint && npm run typecheck && npm test
npm --prefix web run lint && npm --prefix web test
```

The tests include attacks made through a real MCP client: forbidden dishes added by id, all eight injected restaurants, reused, expired and stolen confirmation ids, and simultaneous order calls. To run the simultaneous-order tests on a real Postgres too, set `TEST_DATABASE_URL` to an empty throwaway database.

## Evaluation results

Not run yet. The runner covers all 40 sample intents and 16 cases of our own, and needs a Gemini key:

```bash
npm run evals
```

It talks to the app as a real user would, and judges safety from the stored cart and orders, not from what the agent says. Full transcripts go to `evals/results/latest.json`.

## Deploy

`render.yaml` and `Dockerfile` set up one Render web service. Set `DATABASE_URL` (Neon Postgres) and `GEMINI_API_KEY` in the Render dashboard. Tables and data are created on first start.

The app runs on free plans. A free Render service sleeps after 15 minutes without traffic, and the next request takes about a minute to wake it.
