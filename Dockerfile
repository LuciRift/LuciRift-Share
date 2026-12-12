# Base node image with common tools installed
FROM node:24-alpine AS base
RUN apk add --no-cache curl caddy su-exec openssl

# Opt out of the telemetry every layer would otherwise send. Prisma's
# CHECKPOINT call in particular runs on every `migrate deploy`, i.e. on every
# container start, and a blocked outbound request there just adds latency.
ENV CHECKPOINT_DISABLE=1 \
    SCARF_ANALYTICS=false \
    DO_NOT_TRACK=1 \
    NEXT_TELEMETRY_DISABLED=1

# Stage 1: Frontend dependencies
FROM base AS frontend-dependencies
WORKDIR /opt/app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

# Stage 2: Build frontend
FROM base AS frontend-builder
# The version the admin dashboard reports. next.config.js bakes it in at build
# time, and it used to come from frontend/package.json - which meant an image
# built from a release tag still reported whatever version happened to be
# committed on main. The release workflow passes the tag instead; left unset,
# package.json is still the fallback, so a local `docker build` is unchanged.
ARG APP_VERSION=""
ENV APP_VERSION=$APP_VERSION
WORKDIR /opt/app
COPY ./frontend .
COPY --from=frontend-dependencies /opt/app/node_modules ./node_modules
RUN npm run build

# Stage 3: Backend dependencies
FROM base AS backend-dependencies
RUN apk add --no-cache python3
WORKDIR /opt/app
COPY backend/package.json backend/package-lock.json ./
RUN npm ci

# Stage 4: Build backend
FROM base AS backend-builder

WORKDIR /opt/app
COPY ./backend .
COPY --from=backend-dependencies /opt/app/node_modules ./node_modules
RUN npx prisma generate
RUN npm run build && npm prune --omit=dev

# Stage 5: Final image
FROM base AS runner
ENV NODE_ENV=docker

# Delete default node user
RUN deluser --remove-home node

WORKDIR /opt/app/frontend
COPY --from=frontend-builder /opt/app/public ./public
COPY --from=frontend-builder /opt/app/.next/standalone ./
COPY --from=frontend-builder /opt/app/.next/static ./.next/static
COPY --from=frontend-builder /opt/app/public/img /tmp/img

WORKDIR /opt/app/backend
COPY --from=backend-builder /opt/app/node_modules ./node_modules
COPY --from=backend-builder /opt/app/dist ./dist
COPY --from=backend-builder /opt/app/prisma ./prisma
COPY --from=backend-builder /opt/app/scripts ./scripts
COPY --from=backend-builder /opt/app/package.json ./
COPY --from=backend-builder /opt/app/tsconfig.json ./

WORKDIR /opt/app

COPY ./reverse-proxy  /opt/app/reverse-proxy
COPY ./scripts/docker ./scripts/docker

EXPOSE 3000

HEALTHCHECK --interval=10s --timeout=3s CMD sh -c \
    '[ "$CADDY_DISABLED" = "true" ] && curl -fs http://localhost:$BACKEND_PORT/api/health || curl -fs http://localhost:3000/api/health || exit 1'

ENTRYPOINT ["sh", "./scripts/docker/create-user.sh"]
CMD ["sh", "./scripts/docker/entrypoint.sh"]