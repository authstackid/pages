#!/usr/bin/env bash
#
# Builds the folder that gets deployed: the static pages in www/, with the docs site's build
# (docs-site/dist) at /docs and the guides' build (docs-site/guides/dist) at /guides, and what the
# pages' script draws written into their HTML (docs-site/scripts/prerender-pages.mjs). Run it after
# `npm ci`, `npm run build` and `npm run build:guides` in docs-site.
#
# Usage: assemble-site.sh <output-dir>
set -euo pipefail

out=${1:?usage: assemble-site.sh <output-dir>}
docs=docs-site/dist
guides=docs-site/guides/dist

if [ ! -f "$docs/index.html" ]; then
    echo "::error::$docs/index.html is missing — build the docs first ('npm run build' in docs-site)"
    exit 1
fi
if [ ! -f "$guides/index.html" ]; then
    echo "::error::$guides/index.html is missing — build the guides first ('npm run build:guides' in docs-site)"
    exit 1
fi
for site in docs guides; do
    if [ -e "www/$site" ]; then
        echo "::error::www/$site would be replaced by the $site build: the $site are written in docs-site"
        exit 1
    fi
done
for map in "$docs/sitemap-0.xml" "$guides/sitemap-0.xml"; do
    if [ ! -f "$map" ]; then
        echo "::error::$map is missing: the site's sitemap lists the pages of the docs and the guides from it"
        exit 1
    fi
done
if [ -e www/sitemap.xml ]; then
    echo "::error::www/sitemap.xml would be replaced by the one made here, from sitemap.yaml, the docs and the guides"
    exit 1
fi

rm -rf "$out"
mkdir -p "$out/docs" "$out/guides"
cp -a www/. "$out/"
cp -a "$docs/." "$out/docs/"
cp -a "$guides/." "$out/guides/"

# The sitemap at the root lists the static pages sitemap.yaml marks `index: true` (the license pages are noindex),
# then each page of the docs and of the guides, which their builds name in sitemap-0.xml. robots.txt (in www) points
# crawlers at it.
#
# Every page is a folder, served at its address with a slash: GitHub Pages redirects the address without one. The
# Astro sitemap leaves the slash off a site's index when it handles that page first, as it does the guides', so a
# docs or guides address that ends in a name without a dot gets its slash here.
{
    echo '<?xml version="1.0" encoding="UTF-8"?>'
    echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    awk '/^  - path:/ { canonical = "" }
         /^    canonical:/ { canonical = $2 }
         /^    index: true/ && canonical != "" { print "  <url><loc>" canonical "</loc></url>" }' sitemap.yaml
    for map in "$docs/sitemap-0.xml" "$guides/sitemap-0.xml"; do
        grep -o '<loc>[^<]*</loc>' "$map" | sed -E 's#(/[^/.<]+)</loc>$#\1/</loc>#; s#^#  <url>#; s#$#</url>#'
    done
    echo '</urlset>'
} > "$out/sitemap.xml"

# Fail here rather than deploy the wrong thing.
if ! grep -q '<loc>https://authstack.id/</loc>' "$out/sitemap.xml"; then
    echo "::error::the sitemap has no home page: sitemap.yaml should give / a canonical and index: true"
    exit 1
fi
if unslashed=$(grep -o '<loc>[^<]*</loc>' "$out/sitemap.xml" | grep -v '/</loc>$'); then
    echo "::error::the sitemap names addresses without their slash, which GitHub Pages redirects: $unslashed"
    exit 1
fi
if [ ! -f "$out/index.html" ]; then
    echo "::error::www/index.html is missing: the site has no home page"
    exit 1
fi
if [ ! -f "$out/404.html" ]; then
    echo "::error::www/404.html is missing: GitHub Pages answers a missing path with it"
    exit 1
fi
if [ ! -f "$out/robots.txt" ]; then
    echo "::error::www/robots.txt is missing: crawlers are not pointed at the sitemap"
    exit 1
fi
# The license page draws its text from these files (md-html)
for file in LICENSE.md LICENSE-versions.md; do
    if [ ! -s "$out/content/$file" ]; then
        echo "::error::www/content/$file is missing or empty: the license page shows it"
        exit 1
    fi
done
for site in docs guides; do
    if [ ! -f "$out/$site/pagefind/pagefind.js" ]; then
        echo "::error::the $site search index is missing from $out/$site/pagefind"
        exit 1
    fi
done

# Draws what the pages fill in with script into their HTML: the text of the license pages, the tiers of the pricing
# page, and the links of the nav and the footer, so a reader that doesn't run script gets the page and not an empty
# one. It loads the scripts each page loads, so it runs on the assembled copy, and the links it writes carry the
# placeholders set-stage.sh replaces. It fails on an element that draws nothing; the checks after it fail on a page
# it left as it was.
node docs-site/scripts/prerender-pages.mjs "$out"
for page in "$out"/license/index.html "$out"/license/*/index.html; do
    if ! grep -q '<h1' "$page"; then
        echo "::error::$page has no license text in its HTML: the prerender did not draw it"
        exit 1
    fi
done
if [ "$(grep -o 'class="tier-card tier-card--' "$out/pricing/index.html" | wc -l)" -ne 3 ]; then
    echo "::error::$out/pricing/index.html does not have its three tiers in its HTML: the prerender did not draw them"
    exit 1
fi
for page in "$out"/index.html "$out"/pricing/index.html "$out"/license/index.html "$out"/license/*/index.html; do
    for element in site-nav product-footer; do
        if [ "$(grep -o "<$element [^>]*data-prerendered" "$page" | wc -l)" -ne 1 ]; then
            echo "::error::$page does not have its $element in its HTML: the prerender did not draw it"
            exit 1
        fi
    done
done

# The visit counter. The docs and the guides load it from their own head (docs-site/visit-counter.mjs), and every
# static page here, from the same OPENPANEL_CLIENT_ID. A build without it loads no counter. It goes in after the
# prerender, so the prerender's jsdom doesn't run it. The id goes into HTML, so it is checked first.
counter=/assets/js/analytics.js
if [ -n "${OPENPANEL_CLIENT_ID:-}" ]; then
    if ! [[ "$OPENPANEL_CLIENT_ID" =~ ^[A-Za-z0-9-]+$ ]]; then
        echo "::error::OPENPANEL_CLIENT_ID has characters other than letters, digits and '-'"
        exit 1
    fi
    while IFS= read -r page; do
        awk -v tag="<script defer src=\"$counter\" data-client-id=\"$OPENPANEL_CLIENT_ID\"></script>" \
            '/<\/head>/ { print "    " tag } { print }' "$page" > "$page.new"
        mv "$page.new" "$page"
    done < <(find "$out" \( -path "$out/docs" -o -path "$out/guides" \) -prune -o -name '*.html' -print)
    loads=1
else
    loads=0
fi
if [ ! -f "$out$counter" ]; then
    echo "::error::www$counter is missing: the pages load the visit counter from it"
    exit 1
fi
# Every page, the docs' and the guides' included, loads it once when the build has the id, and none does without it
while IFS= read -r page; do
    if [ "$(grep -o "src=\"$counter\"" "$page" | wc -l)" -ne "$loads" ]; then
        echo "::error::$page should load the visit counter $loads time(s): see docs-site/README.md, Counting visits"
        exit 1
    fi
done < <(find "$out" -name '*.html')

echo "Assembled $out: $(find "$out" -type f | wc -l) files, docs at /docs, guides at /guides"
