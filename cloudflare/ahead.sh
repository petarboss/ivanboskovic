#!/bin/sh
# Lets Cloudflare have the new build files before the new pages. A publication reaches Cloudflare's places one after
# another over some seconds; a new page given out by one place and its new style asked of another, which still has
# the version before, would come back without the style. So a publication with new build files is made in two steps:
# first the new files under the pages that are live now (nothing changes for a visitor), then, once every place has
# them, the new pages. keep-live.sh covers the other side: the pages of the version before, given out after the
# publication, keep their files.
#
#   sh cloudflare/ahead.sh ADDRESS   puts the pages live at ADDRESS in place of the new ones (set aside in
#                                    cloudflare/pages-new) and says ahead=yes; says ahead=no and changes nothing when
#                                    the new pages ask for no build file the live ones do not, or a live page cannot
#                                    be had. Run after prepare.sh and keep-live.sh.
#   sh cloudflare/ahead.sh --back    puts the new pages back
set -eu
DIR=$(cd "$(dirname "$0")" && pwd)
DIST=$DIR/dist
ASIDE=$DIR/pages-new
LIVE=$DIR/pages-live

if [ "$1" = --back ]; then
	[ -d "$ASIDE" ] || exit 0
	(cd "$ASIDE" && find . -name index.html) | while read -r page; do mv "$ASIDE/$page" "$DIST/$page"; done
	rm -rf "$ASIDE"
	echo "the new pages are back in cloudflare/dist"
	exit 0
fi

ADDRESS=$1
say() {
	echo "ahead=$1 ($2)"
	if [ -n "${GITHUB_OUTPUT:-}" ]; then echo "ahead=$1" >> "$GITHUB_OUTPUT"; fi
}
files() { grep -o '/_astro/[^"'"'"' ,)]*' | sort -u; }

rm -rf "$ASIDE" "$LIVE"
trap 'rm -rf "$LIVE"' EXIT
pages=$(cd "$DIST" && find . -name index.html | sed 's|^\./||')
for page in $pages; do
	mkdir -p "$LIVE/$(dirname "$page")"
	if ! curl -fsS --max-time 20 -o "$LIVE/$page" "$ADDRESS/${page%index.html}" 2>/dev/null || ! grep -q '</html>' "$LIVE/$page"; then
		say no "the live page /${page%index.html} could not be had"
		exit 0
	fi
done
new=$(for page in $pages; do cat "$DIST/$page"; done | files)
live=$(for page in $pages; do cat "$LIVE/$page"; done | files)
fresh=$(echo "$new" | grep -vxF "$live" || true)
if [ -z "$fresh" ]; then
	say no "the new pages ask for no build file the live pages do not"
	exit 0
fi
for page in $pages; do
	mkdir -p "$ASIDE/$(dirname "$page")"
	mv "$DIST/$page" "$ASIDE/$page"
	mv "$LIVE/$page" "$DIST/$page"
done
say yes "$(echo "$fresh" | wc -l) new build files go first, under the $(echo "$pages" | wc -w) pages that are live"
