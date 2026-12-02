# syntax=docker/dockerfile:1.4
FROM node:24-bookworm-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@10.0.0 --activate
WORKDIR /repo

# ---- Dependencies ----
FROM base AS deps
COPY pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY package.json turbo.json tsconfig.base.json ./
COPY packages ./packages
COPY apps/mail/package.json ./apps/mail/package.json
RUN pnpm fetch

# ---- Build ----
FROM deps AS build
COPY . .
RUN pnpm install --frozen-lockfile --offline
RUN pnpm turbo run build --filter="./packages/*" --force
RUN pnpm turbo run build --filter=@vises/mail --force

# ---- Deploy (Production) ----
FROM build AS deploy
RUN pnpm --filter @vises/mail deploy --prod /out

# ---- Runtime ----
FROM node:24-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY --from=deploy /out ./

EXPOSE 8103 2525
CMD ["node", "dist/main.js"]
