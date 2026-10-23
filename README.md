# authstack.id

The static site for AuthStack, served locally at http://authstack.local (Caddy, `_local/Caddyfile`). It is
built from the lpdf.io site: the same chrome and neutrals, with AuthStack's blue as the accent. The plan is
`codesense/internal/Codesense/1.refine/Codesense-product-sites.md`.

Pages so far: home, `/pricing`, `/license`, the 404, and the docs (`docs-site`, a Starlight build served at `/docs`;
see its README). The pricing page's tiers come from `portal/ui/src/tiers.ts`, so changing a price or a line of tier
copy means editing that, running `node build.mjs --pages --site authstack` in `portal/ui`, and keeping the result.
Its copy follows `authstack/LICENSE`; the `authstack-biz` skill says where the two differ from lpdf's.

## Vendored or generated: never edit here

| File | Comes from | Refresh with |
|---|---|---|
| `www/assets/js/product-pages.js` | `codesense/portal/ui` | `node build.mjs --pages --site authstack`, there |
| `www/assets/css/pages-base.css`, `www/assets/fonts/JetBrainsMono-Variable.ttf` | `codesense/portal/ui/pages` | the same command |
| `www/assets/js/authstack-ui.umd.js` | `authstack/repos/authstack-ui/dist/umd` | `node run.mjs ui build` in `authstack`, then copy the file |
| `www/content/LICENSE.md` | `authstack/LICENSE` | `node run.mjs pages sync` in `authstack`; `node run.mjs pages check` fails if it has drifted |
| `www/assets/images/authstack-mark.svg`, `www/assets/favicon.ico` | `codesense/logos/dist` | copy |
| `www/assets/images/og-default.png` | the mark and tagline, 1200 by 630 | re-render if either changes |
| `www/assets/css/relayout.min.css` | the relayout project | copy |

The vendored bundle keeps the deploy-time `__PORTAL_URL__` sentinels. Locally Caddy serves the build in
`portal/ui/dist` in its place (`node build.mjs` writes it), which has the local portal URL baked in.

## Written here

- `docs-site/`: the docs, written in `src/content/docs`. `npm run build` there, and Caddy serves `dist/` at `/docs`.
  Its `src/styles/docs.css` imports `www/assets/css/brand.css`, so the two share their brand tones.
- `www/index.html`, `www/pricing/index.html`, `www/license/index.html`, `www/404.html`
- `www/assets/css/brand.css`: the accent. Its tones are measured against the surfaces in `pages-base.css`; run
  `npm run check-site-tones` in `codesense/logos/bin` after changing it.
- `www/assets/css/site.css`, and `www/assets/js/hero-preview.js`, which configures the real sign-in component
  for the home page's preview and answers its requests itself, so nothing leaves the page.
- `sitemap.yaml` is the source of each page's SEO block: run `node update-meta.mjs` here after editing it.

## Left over from the placeholder, now unused

`www/assets/css/styles.css`, `www/assets/fonts/Audiowide-Regular.ttf`, `www/assets/fonts/SpaceGrotesk-Variable.ttf`,
`www/assets/images/authstack-dark.svg` and `authstack-light.svg`. No page loads them.
