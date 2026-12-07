# Bid Board — container image (Docker and Podman use this same file)
#
# Multi-stage build:
#   1. node: build the Vue + Vite app into static files (dist/)
#   2. node + serve: serve those static files on port 8080
#
# No secrets, keys, or credentials are used in this image. The live ops
# bid file (public/bids.json) is never bundled — see .dockerignore.
# To serve live data in a container, mount it at runtime instead:
#   docker run --rm -p 8080:8080 -v "$PWD/public/bids.json:/app/dist/bids.json:ro" bid-board

# ---- Build stage ----
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---- Serve stage ----
FROM node:20-alpine
WORKDIR /app
RUN npm install -g serve@14
COPY --from=build /app/dist ./dist
EXPOSE 8080
CMD ["serve", "-s", "dist", "-l", "8080"]
