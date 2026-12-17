# Ivan Bošković site: the web image.
# The static pages are built with Node, then served by nginx. The finished image contains
# only nginx and the built files; Node is used during the build only.
#
# Build (from the project root):  docker compose build
# Both base images can be changed without editing this file, for example:
#   docker compose build --build-arg NGINX_IMAGE=nginx/nginx-unprivileged:1.30-alpine-slim

# Astro 7 needs Node 22.23.4 or newer.
ARG NODE_IMAGE=node:24-slim
# nginx that runs as an ordinary user (uid 101) and listens on port 8080; "slim" carries
# no extra modules or tools. Since stable 1.30.6 the image is published on Docker Hub as
# nginx/nginx-unprivileged (before that: nginxinc/nginx-unprivileged).
ARG NGINX_IMAGE=nginx/nginx-unprivileged:stable-alpine-slim

FROM ${NODE_IMAGE} AS build
WORKDIR /site
ENV ASTRO_TELEMETRY_DISABLED=1 CI=1
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY astro.config.mjs tsconfig.json ./
COPY public ./public
COPY src ./src
RUN npm run build

FROM ${NGINX_IMAGE}
COPY deploy/nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY deploy/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /site/dist /usr/share/nginx/site
# The stock configuration starts one worker per CPU core. Two are plenty for this site, and a
# fixed number keeps memory use the same on any server. The build fails here if that line
# could not be set, or if the nginx configuration has an error.
RUN sed -i 's/^worker_processes .*/worker_processes 2;/' /etc/nginx/nginx.conf \
 && grep -q '^worker_processes 2;$' /etc/nginx/nginx.conf \
 && nginx -t
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
