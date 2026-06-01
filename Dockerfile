# ── Etapa 1: build ────────────────────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci --legacy-peer-deps

COPY . .

# La URL del API se inyecta en build time
ARG API_BASE_URL=http://165.245.148.11:3001/api
ENV API_BASE_URL=$API_BASE_URL

RUN npm run build

# ── Etapa 2: producción ───────────────────────────────────────────
FROM node:20-alpine
WORKDIR /app

COPY --from=builder /app/.output ./.output

EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
