# Build context: the package root (..), see docker-compose.yml.

# --- Stage 1: build the example app against ../src ---
FROM node:20-alpine AS build
WORKDIR /app
COPY src ./src
COPY example/package.json ./example/
RUN cd example && npm install --no-audit --no-fund
COPY example ./example
# Same-origin proxy path; nginx below adds the RapidAPI key. No key goes into the bundle.
ENV VITE_AP_BASE_URL=/api/addressperfect
RUN cd example && npm run build

# --- Stage 2: static files + key-injecting reverse proxy ---
FROM nginx:alpine
# Makes the entrypoint export NGINX_LOCAL_RESOLVERS from /etc/resolv.conf (used by `resolver`).
ENV NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1
COPY quickstart/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/example/dist /usr/share/nginx/html
EXPOSE 80
