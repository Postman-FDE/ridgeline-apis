# Ridgeline API Sandbox as a single Astropods container.
#
# Astropods routes a frontend agent's traffic to port 80, so the server binds :80 in
# production. Locally, `dev.interfaces.frontend.port` in astropods.yml keeps it on 4100
# and the platform proxies, so no privileged bind is needed for `ast project start`.

FROM node:22-slim AS builder
WORKDIR /app
# A full install, not `--omit=dev`: `next build` runs TypeScript, and typescript is a
# devDependency. Omitting dev deps makes the build network-install it and touch the lockfile.
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# No API_KEY_* is needed here. lib/api/keys.mjs reads them per request, and every API
# route is `dynamic = 'force-dynamic'`, so nothing is prerendered or inlined at build time.
RUN npm run build

FROM node:22-slim
WORKDIR /app
# curl is for the platform's health probe, not for us. astropods.yml uses
# `healthcheck.path`, and the spec says `path` "auto-generates a curl test command" --
# node:22-slim ships neither curl nor wget, so a generated probe would fail with
# "executable file not found" and the pod would sit at ready=false forever. That is
# exactly how the 2026-10-09 deploy died. ~2MB, and it makes the probe work whether the
# platform execs curl or does its own httpGet.
RUN apt-get update \
 && apt-get install -y --no-install-recommends curl \
 && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production
# server.js honours only PORT and HOSTNAME. Note that the standalone package.json still
# carries `next start -p 4100` -- never `npm start` in this image, or the port is wrong.
ENV PORT=80
ENV HOSTNAME=0.0.0.0

# `output: 'standalone'` emits server.js plus a trimmed node_modules, but it does not copy
# public/ or .next/static. Without both COPYs below the landing page loses its CSS and
# every /specs/* and /postman/* link 404s.
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

EXPOSE 80
# Root, deliberately: binding :80 is privileged, and the platform's own frontend-agent
# examples run as root with no USER line. setcap is undocumented here and breaks under
# dropped capabilities. Worth hardening once a deploy is green.
CMD ["node", "server.js"]
