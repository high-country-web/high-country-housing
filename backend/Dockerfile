# syntax=docker/dockerfile:1
FROM oven/bun:1.4.5 AS base
WORKDIR /app
# Build argon2 from source if a prebuilt binary is unavailable.
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*
COPY package.json bun.lock ./

FROM base AS build
RUN bun install --frozen-lockfile
COPY tsconfig.json ./
COPY src ./src
RUN bun run build

FROM base AS production-dependencies
RUN bun install --frozen-lockfile --production

FROM oven/bun:1.4.5-slim AS runtime
ENV NODE_ENV=production PORT=3000
WORKDIR /app
COPY --from=production-dependencies /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
COPY src/scripts/migrateRentals.mjs ./src/scripts/migrateRentals.mjs
COPY src/db/migrations/019_rental_listings.sql ./src/db/migrations/019_rental_listings.sql
USER bun
RUN bun -e "require('argon2')"
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
    CMD bun -e "fetch('http://127.0.0.1:' + process.env.PORT + '/ready', { signal: AbortSignal.timeout(4000) }).then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"
CMD ["bun", "dist/index.js"]
