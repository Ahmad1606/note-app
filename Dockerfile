# ============================================================
# Notes app: one container that serves the Vue site + the API
# ============================================================

# ---------- Stage 1: build the Vue frontend ----------
FROM node:24-slim AS client-build
WORKDIR /app/client
# Only package.json (not the lock file): a lock file made on Windows can miss
# the Linux versions of build tools, so we let npm pick the right ones here.
COPY client/package.json ./
RUN npm install --no-audit --no-fund
COPY client/ ./
RUN npm run build

# ---------- Stage 2: install backend dependencies ----------
FROM node:24-slim AS server-deps
WORKDIR /app/server
COPY server/package.json ./
RUN npm install --omit=dev --no-audit --no-fund

# ---------- Stage 3: the final, small image ----------
FROM node:24-slim
WORKDIR /app/server

ENV NODE_ENV=production \
    PORT=80 \
    CLIENT_DIST=/app/client/dist \
    DATABASE_URL=file:/app/data/notes.db

COPY --from=server-deps /app/server/node_modules ./node_modules
COPY server/package.json server/server.js server/db.js ./
COPY --from=client-build /app/client/dist /app/client/dist

# Folder for the local SQLite file, owned by the non-root "node" user
RUN mkdir -p /app/data && chown -R node:node /app/data
USER node

EXPOSE 80
CMD ["node", "server.js"]
