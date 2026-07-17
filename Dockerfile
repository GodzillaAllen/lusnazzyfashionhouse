# syntax=docker/dockerfile:1
# LuSnazzy Fashion House — production image

FROM node:22-alpine AS base
# openssl is required by Prisma's query engine; libc6-compat for Next on Alpine
RUN apk add --no-cache libc6-compat openssl

# ---------- dependencies ----------
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci

# ---------- builder ----------
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# Prisma Client needs a syntactically valid URL to generate; no DB is contacted
# at build time because every data-backed page is force-dynamic.
ENV DATABASE_URL="postgresql://build:build@localhost:5432/build?schema=public"
RUN npm run build

# ---------- migrator (schema push + seed; run as a one-off) ----------
FROM builder AS migrator
WORKDIR /app
ENV NODE_ENV=production
CMD ["sh", "-c", "npx prisma db push && npx tsx prisma/seed.ts"]

# ---------- runner ----------
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup -g 1001 -S nodejs && adduser -S nextjs -u 1001

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Uploads are a mounted volume; make sure the app user owns the mount point.
RUN mkdir -p /app/public/uploads && chown -R nextjs:nodejs /app/public/uploads

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
