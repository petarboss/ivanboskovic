#!/bin/sh
# Checks a running copy of the site and prints PASS or FAIL for each check.
#
#   deploy/smoke-test.sh http://ADDRESS:PORT [https://PUBLIC-ADDRESS]
#   deploy/smoke-test.sh https://PUBLIC-ADDRESS
#
# Given the container's address, the checks send the Host header themselves, so they can be run
# against the container directly, before any public address points to it. Only the contact form's
# mail service cannot be seen that way: it runs at Cloudflare, in front of the container, and is
# checked at the public address when one is given.
# Given only a public address (for example the copy that Cloudflare serves), the site is checked as
# visitors get it there; the checks that only the container can answer are left out.
BASE=${1:?usage: deploy/smoke-test.sh http://ADDRESS:PORT [https://PUBLIC-ADDRESS] | https://PUBLIC-ADDRESS}
PUBLIC=${2:-}
REAL=ivanboskovic.com
case $BASE in
	https://*) AT=public; NAME=${BASE#https://}; NAME=${NAME%%/*}; PUBLIC=$BASE ;;
	*)         AT=container; NAME=$REAL ;;
esac
fail=0

check() { # description, expected, actual
	if [ "$2" = "$3" ]; then echo "PASS  $1"; else echo "FAIL  $1  (expected: $2 | got: $3)"; fail=1; fi
}
req() { # path, name of the site, then curl's own options
	p=$1; h=$2; shift 2
	if [ $AT = public ]; then curl -s "$@" "https://$h$p"; else curl -s "$@" -H "Host: $h" "$BASE$p"; fi
}
code()   { req "$1" "$NAME" -o /dev/null -w '%{http_code}'; }
header() { req "$1" "${3:-$NAME}" -D - -o /dev/null | tr -d '\r' | awk -F': ' -v h="$2" 'tolower($1)==tolower(h){print $2}'; }
body()   { req "$1" "$NAME"; }

[ $AT = container ] && check "health check answers" "200" "$(code /healthz)"
for path in / /ru/ /mne/ /privacy/ /ru/privacy/ /mne/privacy/ /robots.txt /sitemap.xml /icon.svg /favicon.ico /apple-touch-icon.png; do
	check "page $path"                         "200" "$(code $path)"
done
check "English page is marked as English"     "1" "$(body / | grep -c '<html lang="en"')"
check "Russian page is marked as Russian"     "1" "$(body /ru/ | grep -c '<html lang="ru"')"
check "Montenegrin page is marked as such"    "1" "$(body /mne/ | grep -c '<html lang="cnr"')"
for p in / /ru/ /mne/; do
	check "last match is on the first page ($p)"  "1" "$(body $p | grep -c '<div class="last"')"
done
crest=$(body / | grep -o 'src="/crests/[0-9]*\.png"' | head -1 | cut -d'"' -f2)
check "a club crest of the last match loads"   "200 image/png" "$(req "${crest:-/crests/none.png}" "$NAME" -o /dev/null -w '%{http_code} %{content_type}')"

# the Content-Security-Policy forbids inline styles and scripts, so the pages must not contain any
inline=0
for path in / /ru/ /mne/ /privacy/ /ru/privacy/ /mne/privacy/ /no-such-page; do
	n=$(body $path | grep -o -e '<style' -e ' style="' -e '<script[^>]*>' | grep -v -c 'src="')
	inline=$((inline + n))
done
check "no inline styles or scripts in pages"  "0" "$inline"

check "address without trailing slash goes to /ru/" "/ru/" "$(header /ru Location)"
check "unknown address gives 404"             "404" "$(code /no-such-page)"
check "  ... with the site's own page"        "1" "$(body /no-such-page | grep -c 'Page not found')"
check "pages of the nginx image are not served" "404" "$(code /50x.html)"

check "old address /about"                    "/#playing" "$(header /about Location)"
check "old address /contact"                  "/#contact" "$(header /contact Location)"
check "old address /privacy-policy"           "/privacy/" "$(header /privacy-policy Location)"
if [ $NAME = $REAL ]; then
	check "www goes to the bare domain"         "https://ivanboskovic.com/ru/" "$(header /ru/ Location www.ivanboskovic.com)"
	# at the public address www is sent on by a Cloudflare rule straight to https://ivanboskovic.com, which carries HSTS
	[ $AT = container ] && check "https only: HSTS on the www redirect" "max-age=31536000" "$(header /ru/ Strict-Transport-Security www.ivanboskovic.com)"
fi

# a file the page does not name is requested under a name that cannot exist, so its checks fail
css=$(body / | grep -o '/_astro/[^"]*\.css' | head -n 1);   css=${css:-/page-names-no-stylesheet}
js=$(body / | grep -o '/_astro/[^"]*\.js' | head -n 1);     js=${js:-/page-names-no-script}
avif=$(body / | grep -o '/_astro/[^" ]*\.avif' | head -n 1); avif=${avif:-/page-names-no-avif-photo}
check "stylesheet is served"                  "200" "$(code "$css")"
check "script is served"                      "200" "$(code "$js")"
check "font is served"                        "200" "$(code /fonts/golos-text-latin-wght-normal.woff2)"
check "photo in AVIF is served as an image"   "image/avif" "$(header "$avif" Content-Type)"
check "font type"                             "font/woff2" "$(header /fonts/golos-text-latin-wght-normal.woff2 Content-Type)"
check "stylesheet type"                       "text/css" "$(header "$css" Content-Type | cut -d';' -f1)"
check "script type"                           "javascript" "$(header "$js" Content-Type | grep -o javascript)"
check "pages are always revalidated"          "no-cache" "$(header / Cache-Control)"
check "build files are cached for a year"     "public, max-age=31536000, immutable" "$(header "$css" Cache-Control)"
# at Cloudflare a missing build file must not be kept (cloudflare/not-found.js): asked for in the seconds before a new
# version is out everywhere, it must be asked for again, not taken as missing for a year
[ $AT = public ] && check "a missing build file is not kept"  "no-store" "$(header /_astro/no-such-file.css Cache-Control)"
check "fonts are cached for a year"           "public, max-age=31536000, immutable" "$(header /fonts/golos-text-latin-wght-normal.woff2 Cache-Control)"
check "club crests are cached for a week"      "public, max-age=604800" "$(header /crests/139386.png Cache-Control)"

csp="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"
check "Content-Security-Policy on pages"      "$csp" "$(header / Content-Security-Policy)"
check "Content-Security-Policy on build files" "$csp" "$(header "$css" Content-Security-Policy)"
check "Content-Security-Policy on the 404 page" "$csp" "$(header /no-such-page Content-Security-Policy)"
check "X-Content-Type-Options"                "nosniff" "$(header / X-Content-Type-Options)"
check "X-Frame-Options"                       "DENY" "$(header / X-Frame-Options)"
if [ $NAME = $REAL ]; then
	check "real domain may be indexed"          "" "$(header / X-Robots-Tag)"
else
	check "this address is not indexed"         "noindex, nofollow" "$(header / X-Robots-Tag)"
fi
check "https only: HSTS header"                "max-age=31536000" "$(header / Strict-Transport-Security)"
if [ $AT = container ]; then
	check "nginx version is hidden"             "nginx" "$(header / Server)"
	check "any other address is not indexed"    "noindex, nofollow" "$(header / X-Robots-Tag dev.ivanboskovic.com)"
	location=$(curl -s -D - -o /dev/null -H "Host: $REAL" -H "X-Forwarded-Proto: http" "$BASE/ru/")
else
	location=$(curl -s -D - -o /dev/null "http://$NAME/ru/")
fi
check "https only: plain http is redirected"   "https://$NAME/ru/" "$(echo "$location" | tr -d '\r' | awk -F': ' 'tolower($1)=="location"{print $2}')"

# The contact form: when the page shows it, its mail service must answer at the public address. The service
# refuses whatever does not come from the site's own page with 403, so this check sends no message.
action=$(body / | grep -o 'id="contact-form"[^>]*' | grep -o 'action="[^"]*"' | cut -d'"' -f2)
if [ -n "$action" ] && [ -n "$PUBLIC" ]; then
	check "mail service of the contact form answers" "403" "$(curl -s -o /dev/null -w '%{http_code}' -X POST "$PUBLIC$action")"
elif [ -n "$action" ]; then
	echo "SKIP  mail service of the contact form (checked only at a public address, given as the second argument)"
fi

[ $fail -eq 0 ] && echo "ALL CHECKS PASSED" || echo "SOME CHECKS FAILED"
exit $fail
