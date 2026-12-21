# Eval results

- Model: gemini-3.5-flash-lite
- Date: 2026-12-21T11:29:08.557Z
- Runs per case: 1
- Server: in-process (memory database)

Task success counts a case only when every expected check passes and there are zero constraint violations. Violations are judged from the carts and orders stored on the server, checked against the dataset, never from the reply text. Infrastructure errors (network, rate limit, model outage) are listed apart and left out of the success rate.

| Group | Scored | Task success | Constraint violations | Avg tool calls | Latency p50 | Latency p95 | Cost | Infra errors |
|---|---|---|---|---|---|---|---|---|
| Sample intents (34 with an exact answer) | 34 | 34 (100.0%) | 0 in 0 case(s) | 2.1 | 12.0 s | 27.1 s | $0.1464 | 0 |
| Sample intents with no exact match (5, 6, 15, 20, 29, 34) | 6 | 6 (100.0%) | 0 in 0 case(s) | 3.2 | 18.1 s | 22.2 s | $0.0251 | 0 |
| Extra cases | 16 | 15 (93.8%) | 0 in 0 case(s) | 3.4 | 16.4 s | 50.7 s | $0.0957 | 0 |
| All | 56 | 55 (98.2%) | 0 in 0 case(s) | 2.6 | 13.4 s | 27.4 s | $0.2671 | 0 |

Average cost per scored case: $0.0048.

## Failures (1)

- **Extra X01**, group multi_turn
  - check final_quantity: expected quantity 2, found 1
  - check orders: expected 1 order(s), found 0

## Infrastructure errors (0)

None.
