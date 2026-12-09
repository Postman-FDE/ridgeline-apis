---
description: "Six fictional sportsbook/casino APIs with per-service bearer keys — a sandbox target for API discovery, contract testing and agent credential governance"
tags:
  - api
  - sandbox
  - testing
  - postman
  - openapi
authors:
  - name: Zain Jandali
    account: postman
capabilities:
  - "Serves eight REST APIs plus an admin API, each with its own owner, spec and bearer key"
  - "Rejects a missing key, another API's key, and an unresolved Passport reference"
  - "Models self-exclusion, daily wager limits, jurisdiction rules and idempotent reward credits"
  - "Serves OpenAPI specs at /specs/* and Postman collections at /postman/*"
repository: github:Postman-FDE/ridgeline-apis
---

## Overview

Ridgeline is a fictional sportsbook and casino. This container serves its eight APIs — plus a
sandbox admin API — from one process at `/<service>/v1/...`:

| API | Owner | Endpoints |
|---|---|---|
| markets | Team Trading | `GET /markets/v1/events`, `GET /markets/v1/markets` |
| wallet | Team Payments | `POST /wallet/v1/wallet/balance`, `POST /wallet/v1/wallet/rewards/credit` |
| promotions | Team Promotions | `GET/POST /promotions/v1/boosts`, `POST …/boosts/claim`, `GET …/boosts/claims` |
| player-limits | Team Responsible Gaming | `POST /player-limits/v1/eligibility/check`, `POST /player-limits/v1/limits` |
| bets | Team Bet Platform | `POST /bets/v1/bets`, `GET /bets/v1/bets` |
| geo-compliance | Team Compliance | `POST /geo-compliance/v1/location/check` |
| player-profiles | Team Player Experience | `POST /player-profiles/v1/profiles/get`, `/contact/update`, `/deletion-request` |
| payment-methods | Team Payments | `POST /payment-methods/v1/payment-methods/list`, `/add` |
| admin | sandbox ops | `POST /admin/v1/reset`, `GET /admin/v1/status` |

All players, markets and keys are sandbox data.

## Usage

Each API authenticates with its own key: `Authorization: Bearer <that API's key>`. A request
with no key, with another API's key, or with an unresolved Passport reference is rejected —
that last case returns `401 unresolved_reference`, which is the point of the demo. Every call
logs one JSON line carrying a key fingerprint, never the key.

```bash
curl -s https://<agent-host>/markets/v1/events \
  -H "Authorization: Bearer $API_KEY_MARKETS"
```

`GET /healthz` is unauthenticated and reports which state store is active.

Sandbox players: `P-1001` NJ active · `P-1002` PA near its daily limit · `P-1003` MI
self-excluded · `P-1004` NY (no casino) · `P-1005` NJ cool-off.

## Deployment notes

This is an HTTP service, not a chat agent. It declares `interfaces.frontend: true` so the
platform hands raw HTTP to the container on `:80`, where the app's own bearer keys do the
authenticating; no Astropods auth guard is mounted.

**Its interface access must be set to `Public` on the Configure screen.** Every other setting
keeps OIDC sign-in at the front door, and the intended callers — `curl`, the Passport Secure
Access Proxy, the Postman CLI — cannot complete a browser sign-in.

All nine `API_KEY_*` inputs should be supplied at deploy time. A missing one does not crash
the container: that service answers `503 not_configured` while `/healthz` still reports `ok`.

## Limitations

- **Single replica.** The eight APIs share one in-process state store and the flows cross
  services, so `distributed` is `false`. State resets when the container restarts.
- **Sandbox fixtures only.** Data comes from `lib/api/seed.mjs`; `POST /admin/v1/reset`
  restores it.
- **No rate limiting.** Removed deliberately — it cost every spec 10 points on Postman's
  AI-readiness check, and the sandbox does not need it.
