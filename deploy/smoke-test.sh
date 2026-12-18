#!/bin/sh
# Checks a running copy of the site and prints PASS or FAIL for each check.
#
#   deploy/smoke-test.sh http://ADDRESS:PORT [https://PUBLIC-ADDRESS]
#
# The checks send the Host header themselves, so they can be run against the container
# directly, before any public address points to it. Only the contact form's mail service cannot
# be seen that way: it runs at Cloudflare, in front of the container, and is checked at the
# public address when one is given.
BASE=${1:?usage: deploy/smoke-test.sh http://ADDRESS:PORT [https://PUBLIC-ADDRESS]}
PUBLIC=${2:-}
REAL=ivanboskovic.com
fail=0

check() { # description, expected, actual
	if [ "$2" = "$3" ]; then echo "PASS  $1"; else echo "FAIL  $1  (expected: $2 | got: $3)"; fail=1; fi
}
code()   { curl -s -o /dev/null -w '%{http_code}' -H "Host: ${3:-$REAL}" "$BASE$1"; }
header() { curl -s -D - -o /dev/null -H "Host: ${3:-$REAL}" "$BASE$1" | tr -d '\r' | awk -F': ' -v h="$2" 'tolower($1)==tolower(h){print $2}'; }
body()   { curl -s -H "Host: $REAL" "$BASE$1"; }

check "health check answers"                 "200" "$(code /healthz)"
for path in / /ru/ /mne/ /privacy/ /ru/privacy/ /mne/privacy/ /robots.txt /sitemap.xml /icon.svg /favicon.ico /apple-touch-icon.png; do
	check "page $path"                         "200" "$(code $path)"
done
check "English page is marked as English"     "1" "$(body / | grep -c '<html lang="en"')"
check "Russian page is marked as Russian"     "1" "$(body /ru/ | grep -c '<html lang="ru"')"
check "Montenegrin page is marked as such"    "1" "$(body /mne/ | grep -c '<html lang="cnr"')"

# the Content-Security-Policy forbids inline styles and scripts, so the pages must not contain any
inline=0
for path in / /ru/ /mne/ /privacy/ /ru/privacy/ /mne/privacy/ /no-such-page; do
	n=$(body $path | grep -o -e '<style' -e ' style="' -e '<script[^>]*>' | grep -v -c 'src="')
	inline=$((inline + n))
done
check "no inline styles or scripts in pages"  "0" "$inline"

check "address without trailing slash"        "301" "$(code /ru)"
check "  ... goes to /ru/"                    "/ru/" "$(header /ru Location)"
check "unknown address gives 404"             "404" "$(code /no-such-page)"
check "  ... with the site's own page"        "1" "$(body /no-such-page | grep -c 'Page not found')"
check "pages of the nginx image are not served" "404" "$(code /50x.html)"

check "old address /about"                    "/#playing" "$(header /about Location)"
check "old address /contact"                  "/#contact" "$(header /contact Location)"
check "old address /privacy-policy"           "/privacy/" "$(header /privacy-policy Location)"
check "www goes to the bare domain"           "https://ivanboskovic.com/ru/" "$(header /ru/ Location www.ivanboskovic.com)"

# a file the page does not name is requested under a name that cannot exist, so its checks fail
css=$(body / | grep -o '/_astro/[^"]*\.css' | head -n 1);   css=${css:-/page-names-no-stylesheet}
js=$(body / | grep -o '/_astro/[^"]*\.js' | head -n 1);     js=${js:-/page-names-no-script}
avif=$(body / | grep -o '/_astro/[^" ]*\.avif' | head -n 1); avif=${avif:-/page-names-no-avif-photo}
check "stylesheet is served"                  "200" "$(code "$css")"
check "script is served"                      "200" "$(code "$js")"
check "font is served"                        "200" "$(code /fonts/golos-text-latin-400-normal.woff2)"
check "photo in AVIF is served as an image"   "image/avif" "$(header "$avif" Content-Type)"
check "font type"                             "font/woff2" "$(header /fonts/golos-text-latin-400-normal.woff2 Content-Type)"
check "stylesheet type"                       "text/css" "$(header "$css" Content-Type)"
check "script type"                           "application/javascript; charset=utf-8" "$(header "$js" Content-Type)"
check "pages are always revalidated"          "no-cache" "$(header / Cache-Control)"
check "build files are cached for a year"     "public, max-age=31536000, immutable" "$(header "$css" Cache-Control)"
check "fonts are cached for a year"           "public, max-age=31536000, immutable" "$(header /fonts/golos-text-latin-400-normal.woff2 Cache-Control)"

csp="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"
check "Content-Security-Policy on pages"      "$csp" "$(header / Content-Security-Policy)"
check "Content-Security-Policy on build files" "$csp" "$(header "$css" Content-Security-Policy)"
check "Content-Security-Policy on the 404 page" "$csp" "$(header /no-such-page Content-Security-Policy)"
check "X-Content-Type-Options"                "nosniff" "$(header / X-Content-Type-Options)"
check "X-Frame-Options"                       "DENY" "$(header / X-Frame-Options)"
check "nginx version is hidden"               "nginx" "$(header / Server)"
check "real domain may be indexed"            "" "$(header / X-Robots-Tag)"
check "any other address is not indexed"      "noindex, nofollow" "$(header / X-Robots-Tag dev.ivanboskovic.com)"
check "https only: HSTS header"                "max-age=31536000" "$(header / Strict-Transport-Security)"
check "https only: HSTS on the www redirect"   "max-age=31536000" "$(header /ru/ Strict-Transport-Security www.ivanboskovic.com)"
check "https only: plain http is redirected"   "https://ivanboskovic.com/ru/" "$(curl -s -D - -o /dev/null -H "Host: $REAL" -H "X-Forwarded-Proto: http" "$BASE/ru/" | tr -d '\r' | awk -F': ' 'tolower($1)=="location"{print $2}')"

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
