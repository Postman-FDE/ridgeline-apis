// `/health` is the path the Astropods platform's own readiness probe hits for a frontend
// agent. It is not declared anywhere in astropods.yml and is not configurable: three
// deploys -- 843c641d with a `healthcheck.test`, 3b4ff94f with `healthcheck.path`, and
// a4db28b2 with no healthcheck block at all -- each sat at `ready=false, restarts=0`
// until the 30m deploy timeout, purely because this path answered 404. The two frontend
// agents that do run on the platform (cse-intake-agent, cse-qualification-agent) both
// serve `GET /health` and declare no healthcheck.
//
// `/healthz` remains the app's own documented health endpoint (it is what the README,
// the collections and vercel.json refer to); this mirrors it so the platform and the
// docs do not have to agree on a spelling. Keep the two in step.
import { storeMode } from '@/lib/api/store.mjs';

export const dynamic = 'force-dynamic';

export const GET = () => Response.json({ ok: true, store: storeMode() }, { headers: { 'cache-control': 'no-store' } });
