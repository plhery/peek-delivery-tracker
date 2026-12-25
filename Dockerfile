FROM node:26-trixie-slim@sha256:36793bcbb160a6a16cede1e62b93f84e26b78a972a8a4c0b879c1c12f22761ec AS dependencies
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
COPY vendor ./vendor
RUN npm ci

FROM node:26-trixie-slim@sha256:36793bcbb160a6a16cede1e62b93f84e26b78a972a8a4c0b879c1c12f22761ec AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_USE_API=true
ARG NEXT_PUBLIC_AUTH_GOOGLE_ENABLED=false
ARG NEXT_PUBLIC_AUTH_APPLE_ENABLED=false
ARG NEXT_PUBLIC_AUTH_EMAIL_OTP_ENABLED=true
ARG NEXT_PUBLIC_AUTH_OIDC_PROVIDER
ARG NEXT_PUBLIC_AUTH_OIDC_NAME
ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL \
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=$NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY \
    NEXT_PUBLIC_USE_API=$NEXT_PUBLIC_USE_API \
    NEXT_PUBLIC_AUTH_GOOGLE_ENABLED=$NEXT_PUBLIC_AUTH_GOOGLE_ENABLED \
    NEXT_PUBLIC_AUTH_APPLE_ENABLED=$NEXT_PUBLIC_AUTH_APPLE_ENABLED \
    NEXT_PUBLIC_AUTH_EMAIL_OTP_ENABLED=$NEXT_PUBLIC_AUTH_EMAIL_OTP_ENABLED \
    NEXT_PUBLIC_AUTH_OIDC_PROVIDER=$NEXT_PUBLIC_AUTH_OIDC_PROVIDER \
    NEXT_PUBLIC_AUTH_OIDC_NAME=$NEXT_PUBLIC_AUTH_OIDC_NAME
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .
RUN npm run validate:production-config \
    && CI=true npm run build
# The `migrate` and `check` commands, each one script with its Postgres or mail client (docs/SELF-HOSTING.md).
RUN node scripts/migrate/bundle.mjs /app/migrate.mjs \
    && node scripts/check/bundle.mjs /app/check.mjs

FROM node:26-trixie-slim@sha256:36793bcbb160a6a16cede1e62b93f84e26b78a972a8a4c0b879c1c12f22761ec AS runtime
WORKDIR /app
# KEEP_ALIVE_TIMEOUT, in milliseconds, keeps an idle connection open longer than the proxy in front does (90 s in Traefik).
# At Node's own 5 s, the server closes one as the proxy sends a request over it, which then answers 502.
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    NODE_OPTIONS=--enable-source-maps \
    HOSTNAME=0.0.0.0 \
    PORT=3000 \
    KEEP_ALIVE_TIMEOUT=95000 \
    TRACKING_CHROMIUM_PATH=/usr/bin/chromium
# Coolify probes Dockerfile applications with curl from inside the container.
RUN apt-get update && apt-get install -y --no-install-recommends curl chromium ca-certificates tini \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --system --gid 10001 delivery \
    && useradd --system --uid 10001 --gid delivery --create-home delivery \
    && install -d -o delivery -g delivery /app/static-archive
# `migrate` applies the image's migrations to MIGRATION_DATABASE_URL (docs/SELF-HOSTING.md). It runs when someone types
# it, or at the image's start with MIGRATE_ON_START=true, which Peek's own deployment never sets. `keys` prints new keys
# for a server's settings, and `check` asks Supabase, the database and the SMTP server whether they take them.
RUN printf '#!/bin/sh\nexec node /app/migrate.mjs "$@"\n' > /usr/local/bin/migrate \
    && printf '#!/bin/sh\nexec node /app/keys.mjs "$@"\n' > /usr/local/bin/keys \
    && printf '#!/bin/sh\nexec node /app/check.mjs "$@"\n' > /usr/local/bin/check \
    && chmod 755 /usr/local/bin/migrate /usr/local/bin/keys /usr/local/bin/check
COPY --from=build --chown=delivery:delivery /app/.next/standalone ./
COPY --from=build /app/migrate.mjs /app/check.mjs ./
COPY supabase/migrations ./supabase/migrations
COPY scripts/keys.mjs ./keys.mjs
COPY scripts/start.sh ./start.sh
# The commit the image was built from. It names the release in error reports; a platform
# that sets IMAGE_COMMIT at runtime overrides it.
ARG IMAGE_COMMIT
ENV IMAGE_COMMIT=$IMAGE_COMMIT
# Mount a volume here that every container of the site shares: while a deployment starts, the old and the new
# container then serve each other's scripts (docs/SELF-HOSTING.md). An empty volume takes the folder's owner.
ENV STATIC_ARCHIVE_DIR=/app/static-archive
USER delivery
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=5 \
  CMD ["curl", "--fail", "--silent", "--show-error", "--max-time", "5", "http://127.0.0.1:3000/health"]
# Reap the helper processes left by browser lookups.
ENTRYPOINT ["/usr/bin/tini", "--"]
# start.sh starts the server, after `migrate` with MIGRATE_ON_START=true. Its preload serves the scripts and stylesheets
# compressed with Brotli at build time, and the static files of earlier builds (docs/SELF-HOSTING.md).
CMD ["/bin/sh", "/app/start.sh"]
