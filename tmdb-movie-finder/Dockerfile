# ---------- deps: install all deps once ----------
FROM node:22-alpine AS deps
ENV PNPM_HOME=/root/.local/share/pnpm
ENV PATH=$PNPM_HOME:$PATH
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
RUN corepack enable
WORKDIR /app
COPY package.json package-lock.json* pnpm-lock.yaml* yarn.lock* ./
RUN pnpm i --frozen-lockfile

# ---------- builder: build with dev deps ----------
FROM node:22-alpine AS builder
ENV PNPM_HOME=/root/.local/share/pnpm
ENV PATH=$PNPM_HOME:$PATH
ENV NEXT_TELEMETRY_DISABLED=1
RUN corepack enable
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build

# ---------- prod-deps: prune to production-only ----------
FROM node:22-alpine AS proddeps
ENV PNPM_HOME=/root/.local/share/pnpm
ENV PATH=$PNPM_HOME:$PATH
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml* ./
COPY --from=deps /app/node_modules ./node_modules
# Create pruned node_modules containing only production deps
RUN pnpm prune --prod

# ---------- runner: no install here ----------
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

# App files
COPY --from=builder  /app/.next        ./.next
COPY --from=builder  /app/public       ./public
COPY --from=proddeps /app/node_modules ./node_modules
COPY package.json ./

EXPOSE 3000
CMD ["pnpm","start"]
