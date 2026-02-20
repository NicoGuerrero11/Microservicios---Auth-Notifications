# ── Stage 1: Install dependencies ─────────────────────
FROM node:22-alpine AS deps

RUN corepack enable && corepack prepare pnpm@10.20.0 --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

# ── Stage 2: Build TypeScript ─────────────────────────
FROM node:22-alpine AS build

RUN corepack enable && corepack prepare pnpm@10.20.0 --activate

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY package.json pnpm-lock.yaml tsconfig.json ./
COPY src ./src

RUN pnpm exec tsc

# ── Stage 3: Production image ─────────────────────────
FROM node:22-alpine AS production

RUN corepack enable && corepack prepare pnpm@10.20.0 --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile --prod

COPY --from=build /app/dist ./dist
COPY drizzle.config.ts ./

EXPOSE 3000

CMD ["node", "dist/app.js"]
