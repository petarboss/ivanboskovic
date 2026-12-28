#!/bin/sh
# Checks a running copy of the site and prints PASS or FAIL for each check.
#
#   deploy/smoke-test.sh http://ADDRESS:PORT [https://PUBLIC-ADDRESS]
#   deploy/smoke-test.sh https://PUBLIC-ADDRESS
#
# Given the address of a build (the container of deploy/Dockerfile), the checks are those of the build itself:
# that every page, file and photo is there and is what it should be. Given a public address, the site is checked
# as visitors get it from Cloudflare: the same checks, and with them the headers, the cache rules and the
# redirects, which are set at Cloudflare (cloudflare/_headers, _redirects, not-found.js) and in its dashboard
# (www, http). The contact form's mail service runs at Cloudflare too and is checked at a public address only
# (with a build, at the one given as the second argument).
BASE=${1:?usage: deploy/smoke-test.sh http://ADDRESS:PORT [https://PUBLIC-ADDRESS] | https://PUBLIC-ADDRESS}
PUBLIC=${2:-}
REAL=ivanboskovic.com
case $BASE in
	https://*) AT=public; NAME=${BASE#https://}; NAME=${NAME%%/*}; PUBLIC=$BASE ;;
	*)         AT=build; NAME=$REAL ;;
esac
fail=0

check() { # description, expected, actual
	if [ "$2" = "$3" ]; then echo "PASS  $1"; else echo "FAIL  $1  (expected: $2 | got: $3)"; fail=1; fi
}
req() { # path, name of the site (used at a public address only), then curl's own options
	p=$1; h=$2; shift 2
	if [ $AT = public ]; then curl -s "$@" "https://$h$p"; else curl -s "$@" "$BASE$p"; fi
}
code()   { req "$1" "$NAME" -o /dev/null -w '%{http_code}'; }
header() { req "$1" "${3:-$NAME}" -D - -o /dev/null | tr -d '\r' | awk -F': ' -v h="$2" 'tolower($1)==tolower(h){print $2}'; }
body()   { req "$1" "$NAME"; }

for path in / /ru/ /mne/ /privacy/ /ru/privacy/ /mne/privacy/ /robots.txt /sitemap.xml /match.json /icon.svg /favicon.ico /apple-touch-icon.png; do
	check "page $path"                         "200" "$(code $path)"
done
check "English page is marked as English"     "1" "$(body / | grep -c '<html lang="en"')"
check "Russian page is marked as Russian"     "1" "$(body /ru/ | grep -c '<html lang="ru"')"
check "Montenegrin page is marked as such"    "1" "$(body /mne/ | grep -c '<html lang="cnr"')"
for p in / /ru/ /mne/; do
	check "last match is on the first page ($p)"  "1" "$(body $p | grep -c '<div class="last"')"
done
# the switch between the dark and the light site: beside the languages, and alone on the page of a wrong address
for p in / /ru/ /mne/ /privacy/ /ru/privacy/ /mne/privacy/ /no-such-page; do
	check "switch to the light site is on the page ($p)" "1" "$(body $p | grep -c 'class="theme-btn"')"
done
# a match may be shown without crests (match/sync.mjs); a crest the page names must load
crest=$(body / | grep -o 'src="/crests/[0-9]*\.png"' | head -n 1 | cut -d'"' -f2)
[ -n "$crest" ] && check "a club crest of the last match loads" "200 image/png" "$(req "$crest" "$NAME" -o /dev/null -w '%{http_code} %{content_type}')"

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

# a file the page does not name is requested under a name that cannot exist, so its checks fail
css=$(body / | grep -o '/_astro/[^"]*\.css' | head -n 1);   css=${css:-/page-names-no-stylesheet}
js=$(body / | grep -o '/_astro/site\.[^"]*\.js' | head -n 1); js=${js:-/page-names-no-script}
theme=$(body / | grep -o '/_astro/theme\.[^"]*\.js' | head -n 1); theme=${theme:-/page-names-no-theme-script}
# the outline that shows the first photo without its wall on the light site is named by the stylesheet
mask=$(body "$css" | grep -o '/_astro/hero-mask[^)"'"'"' ]*' | head -n 1); mask=${mask:-/stylesheet-names-no-outline}
avif=$(body / | grep -o '/_astro/[^" ]*\.avif' | head -n 1); avif=${avif:-/page-names-no-avif-photo}
font=/fonts/manrope-latin-wght-normal.woff2
check "stylesheet is served"                  "200" "$(code "$css")"
check "script is served"                      "200" "$(code "$js")"
check "script of the light site is served"    "200" "$(code "$theme")"
check "outline of the first photo is served"  "image/webp" "$(header "$mask" Content-Type)"
check "font is served"                        "200" "$(code $font)"
check "photo in AVIF is served as an image"   "image/avif" "$(header "$avif" Content-Type)"
check "font type"                             "font/woff2" "$(header $font Content-Type)"
check "stylesheet type"                       "text/css" "$(header "$css" Content-Type | cut -d';' -f1)"
check "script type"                           "javascript" "$(header "$js" Content-Type | grep -o javascript)"

if [ $AT = build ]; then
	check "pages of the nginx image are not served" "404" "$(code /50x.html)"
else
	check "old address /about"                    "/#playing" "$(header /about Location)"
	check "old address /contact"                  "/#contact" "$(header /contact Location)"
	check "old address /privacy-policy"           "/privacy/" "$(header /privacy-policy Location)"

	check "pages are always revalidated"          "no-cache" "$(header / Cache-Control)"
	check "build files are cached for a year"     "public, max-age=31536000, immutable" "$(header "$css" Cache-Control)"
	# a missing build file must not be kept (cloudflare/not-found.js): asked for in the seconds before a new version
	# is out everywhere, it must be asked for again, not taken as missing for a year
	check "a missing build file is not kept"      "no-store" "$(header /_astro/no-such-file.css Cache-Control)"
	check "fonts are cached for a year"           "public, max-age=31536000, immutable" "$(header $font Cache-Control)"
	[ -n "$crest" ] && check "club crests are cached for a week" "public, max-age=604800" "$(header "$crest" Cache-Control)"

	csp="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"
	check "Content-Security-Policy on pages"      "$csp" "$(header / Content-Security-Policy)"
	check "Content-Security-Policy on build files" "$csp" "$(header "$css" Content-Security-Policy)"
	check "Content-Security-Policy on the 404 page" "$csp" "$(header /no-such-page Content-Security-Policy)"
	check "X-Content-Type-Options"                "nosniff" "$(header / X-Content-Type-Options)"
	check "X-Frame-Options"                       "DENY" "$(header / X-Frame-Options)"
	check "https only: HSTS header"               "max-age=31536000" "$(header / Strict-Transport-Security)"
	check "https only: plain http is redirected"  "https://$NAME/ru/" "$(curl -s -D - -o /dev/null "http://$NAME/ru/" | tr -d '\r' | awk -F': ' 'tolower($1)=="location"{print $2}')"
	if [ $NAME = $REAL ]; then
		check "real domain may be indexed"          "" "$(header / X-Robots-Tag)"
		# www is sent on by a rule in Cloudflare's dashboard
		check "www goes to the bare domain"         "https://ivanboskovic.com/ru/" "$(header /ru/ Location www.ivanboskovic.com)"
	else
		check "this address is not indexed"         "noindex, nofollow" "$(header / X-Robots-Tag)"
	fi
fi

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
