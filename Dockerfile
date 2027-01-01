FROM node:22-alpine AS base# syntax=docker/dockerfile:1
FROM node:22-alpine AS base

WORKDIR /app

# Install dependencies needed by the Express + Drizzle + Firebase Admin backend
COPY package.json bun.lock* package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci --omit=dev; else npm install --omit=dev --no-audit --no-fund; fi

# Copy backend runtime source only (frontend is deployed separately to Vercel)
COPY server.ts ./
COPY firebase-applet-config.json ./
COPY src/db ./src/db
COPY src/lib/firebase-admin.ts ./src/lib/firebase-admin.ts
COPY src/middleware ./src/middleware
COPY src/server ./src/server
COPY src/types/capsule.ts ./src/types/capsule.ts

# Ensure tsx is available at runtime (it is in devDependencies, so install lightweight tsx explicitly)
RUN npm install --no-save --no-audit --no-fund tsx@^4.21.0

ENV NODE_ENV=production
ENV SERVE_STATIC=false
ENV PORT=8080

EXPOSE 8080

CMD ["node_modules/.bin/tsx", "server.ts"]
