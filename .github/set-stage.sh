#!/usr/bin/env bash
#
# Points an assembled site at one stage: pre (pre.authstack.id) or prod (authstack.id).
#
# The pages' canonical addresses and the sitemaps name authstack.id on both stages, so the same files go to pre and
# then to prod: what was looked at on pre is what ships. One thing in them follows the stage: the links the nav, the
# footer and the pricing tiers make to the customer portal and to Terms, Privacy and Refunds on codesense.dev, which
# are my-pre.codesense.dev and pre.codesense.dev from pre, my.codesense.dev and codesense.dev from prod. The bundle
# that draws them (product-pages.js) carries placeholders for them, and so do the pages it was drawn into at assembly
# (prerender-pages.mjs), which this fills. What a stage adds is beside the pages:
#
#   pre    a CNAME of pre.authstack.id, which GitHub Pages reads from the gh-pages branch of authstackid/pages-pre,
#          and a robots.txt that disallows everything, so pre stays out of search results.
#   prod   www/robots.txt as it is, which allows everything and names the sitemap. No CNAME: the custom domain of
#          authstack.id is set in the Pages settings of authstackid/pages, which a workflow deploy reads in place
#          of a file.
#
# Then it checks what it wrote, so a stage never ships with another stage's host or robots.txt.
#
# Usage: set-stage.sh <site-dir> pre|prod
set -euo pipefail

site=${1:?usage: set-stage.sh <site-dir> pre|prod}
stage=${2:?usage: set-stage.sh <site-dir> pre|prod}

if [ ! -f "$site/index.html" ]; then
    echo "::error::$site/index.html is missing: assemble the site first (.github/assemble-site.sh)"
    exit 1
fi

case "$stage" in
    pre)
        echo "pre.authstack.id" > "$site/CNAME"
        printf 'User-agent: *\nDisallow: /\n' > "$site/robots.txt"
        portal=https://my-pre.codesense.dev
        codesense=https://pre.codesense.dev
        ;;
    prod)
        # The site as assembled is prod's, bar the portal's and codesense.dev's links
        portal=https://my.codesense.dev
        codesense=https://codesense.dev
        ;;
    *)
        echo "::error::unknown stage '$stage': expected pre or prod"
        exit 1
        ;;
esac

# The pages and their scripts, not the docs or the guides, which carry no placeholder
{ grep -rlE '__PORTAL_URL__|__CODESENSE_URL__' "$site" --include='*.html' --include='*.js' --exclude-dir=docs --exclude-dir=guides || true; } \
    | xargs -r sed -i "s|__PORTAL_URL__|$portal|g; s|__CODESENSE_URL__|$codesense|g"

if [ ! -f "$site/assets/js/product-pages.js" ]; then
    echo "::error::$site/assets/js/product-pages.js is missing: nothing draws the nav, the footer or the pricing tiers"
    exit 1
fi
if ! grep -q "$portal" "$site/assets/js/product-pages.js"; then
    echo "::error file=$site/assets/js/product-pages.js::product-pages.js does not link the $stage portal, $portal: it should carry the __PORTAL_URL__ placeholder"
    exit 1
fi
if grep -rqE '__[A-Z]+_URL__' "$site" --include='*.html' --include='*.js' --exclude-dir=docs --exclude-dir=guides; then
    echo "::error::a placeholder is still in a page or a script after setting the $stage URLs"
    exit 1
fi
# A bundle built for local development has the local hosts in it in place of the placeholders
if grep -rqE 'my-local\.codesense\.dev|codesense\.local' "$site" --include='*.html' --include='*.js'; then
    echo "::error::the site refers to a local host: build the bundle with 'node build.mjs --pages --site authstack' in the portal's ui"
    exit 1
fi

if [ ! -f "$site/robots.txt" ]; then
    echo "::error::$site/robots.txt is missing"
    exit 1
fi

if [ "$stage" = pre ]; then
    if [ "$(tr -d '[:space:]' < "$site/CNAME")" != "pre.authstack.id" ]; then
        echo "::error file=$site/CNAME::CNAME is not pre.authstack.id"
        exit 1
    fi
    if ! grep -qx 'Disallow: /' "$site/robots.txt"; then
        echo "::error file=$site/robots.txt::pre's robots.txt does not disallow everything"
        exit 1
    fi
else
    if [ -e "$site/CNAME" ]; then
        echo "::error file=$site/CNAME::prod has a CNAME: authstack.id is set in the repository's Pages settings, and a file here would only be a second place to say it"
        exit 1
    fi
    if grep -qx 'Disallow: /' "$site/robots.txt"; then
        echo "::error file=$site/robots.txt::prod's robots.txt disallows everything"
        exit 1
    fi
    # Text files only (-I skips binaries): no page, sitemap or script of prod may name a pre host. pre\.codesense\.dev
    # finds my-pre.codesense.dev too.
    refs=$(grep -rIlE 'pre\.authstack\.id|pre\.codesense\.dev' "$site" || true)
    if [ -n "$refs" ]; then
        echo "::error::prod refers to a pre host in:"
        echo "$refs"
        exit 1
    fi
fi

echo "Set $site to $stage: portal $portal, codesense.dev $codesense"
