# Ivan Bošković site: the build.
# The static pages are built with Node; the finished image holds only the built files and a small nginx
# that serves them for the check before a publication (deploy/smoke-test.sh). Visitors are served by
# Cloudflare, which gets the files out of this image (cloudflare/prepare.sh).
#
# Build (from the project root):  docker build -f deploy/Dockerfile -t ivanboskovic-site:local .
#
# Both base images are exact versions, so that the same commit always gives the same build; a newer
# one is taken by changing the two lines below. Astro 7 needs Node 22.23.4 or newer.
ARG NODE_IMAGE=node:24.24.0-slim
# nginx that runs as an ordinary user (uid 101) and listens on port 8080
ARG NGINX_IMAGE=nginx/nginx-unprivileged:1.30.9-alpine-slim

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
COPY deploy/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /site/dist /usr/share/nginx/site
# the build fails here if the nginx configuration has an error
RUN nginx -t
EXPOSE 8080
