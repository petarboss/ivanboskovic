#!/bin/sh
# Puts the site's files into cloudflare/dist for `npx wrangler deploy`: the files of a site image (by default
# ivanboskovic-site:local, see deploy/Dockerfile), so that Cloudflare gets exactly the build that was checked, plus
# the headers and redirects it serves them with (_headers, _redirects).
#
#   sh cloudflare/prepare.sh [IMAGE]
set -eu
IMAGE=${1:-ivanboskovic-site:local}
DIR=$(cd "$(dirname "$0")" && pwd)
id=$(docker create "$IMAGE")
trap 'docker rm "$id" >/dev/null' EXIT
rm -rf "$DIR/dist"
docker cp -q "$id:/usr/share/nginx/site" "$DIR/dist"
cp "$DIR/_headers" "$DIR/_redirects" "$DIR/dist/"
echo "cloudflare/dist: $(find "$DIR/dist" -type f | wc -l) files, $(du -sh "$DIR/dist" | cut -f1), from $IMAGE"
