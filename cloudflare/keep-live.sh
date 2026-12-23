#!/bin/sh
# Adds to cloudflare/dist the build files (/_astro/...) that the pages now live at ADDRESS ask for and the new build
# no longer has. A publication replaces all of Cloudflare's files at once, while for some minutes after it some
# places still give out the pages of the version before; without their files those pages show without their styles.
# Only the files of the version that is live are kept, so they do not pile up from one publication to the next. A
# file that cannot be had is left out: this step never stops a publication.
#
#   sh cloudflare/keep-live.sh ADDRESS
set -eu
ADDRESS=$1
DIST=$(cd "$(dirname "$0")" && pwd)/dist
for page in $(cd "$DIST" && find . -name '*.html' | sed 's|^\./||; s|index\.html$||'); do
	curl -fsS --max-time 20 "$ADDRESS/$page" 2>/dev/null | grep -o '/_astro/[^"'"'"' ,)]*' || true
done | sort -u | while read -r file; do
	[ -f "$DIST$file" ] && continue
	if curl -fsS --max-time 20 -o "$DIST$file" "$ADDRESS$file"; then echo "kept from the live version: $file"
	else rm -f "$DIST$file"; echo "could not keep: $file"; fi
done
echo "cloudflare/dist: $(find "$DIST" -type f | wc -l) files after keeping the live version's"
