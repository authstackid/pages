# AuthStack docs on Starlight

The AuthStack docs, built as a static site with [Starlight](https://starlight.astro.build/) and served at
authstack.id/docs. The pages are written here, in `src/content/docs`: there is no second source to sync from.

## Commands

Run from this folder, in PowerShell or any shell. The first time, install the dependencies:

    npm install

| Command | What it does |
|---|---|
| `npm run dev` | Dev server at http://localhost:4321/docs/. Search says it is unavailable in dev |
| `npm run build` | Builds the static site into `dist/`, with the search index and a sitemap |
| `npm run preview` | Serves `dist/` at http://localhost:4321/docs/, as it would be deployed |

**On authstack.local.** The Caddyfile in `_local` serves `dist/` at http://authstack.local/docs, beside the rest
of the site. Run `npm run build`, then reload; there is no server to restart. `/docs` is 404 until a build has run.

**Search works only after a build.** The index is built with the site, so use `npm run build`, then reload
authstack.local/docs or run `npm run preview`, and press Ctrl+K or click Search.

## The pages

`astro.config.mjs` holds the sidebar. The docs are organised by layer, not by language: a Backend page for the
.NET package, Frontend pages for `authstack-ui`, and the auth flow and providers between them.

| Page | Source of its facts |
|---|---|
| `index.mdx`, `start/quick-start.md` | The two package READMEs; the demo app |
| `concepts/auth-flow.md` | `AuthEndpoints.cs`, `MagicLinkEndpoints.cs`, the UI's `auth-manager.ts` |
| `backend/setup.md`, `providers.md` | `AuthStackOptions.cs`, `ProviderEntry.cs`, `MagicLinkOptions.cs`, `AuthStackOptionsValidator.cs`, the .NET README |
| `frontend/setup.md`, `frontend/components.md` | The UI's `config.ts`, `auth-manager.ts`, `components/`, and its README |

Facts come from the code first and the READMEs second, and the two disagree in places (see the plan, §9). When a
page and the code differ, the code is right.

Still to write: a page per provider, the endpoint contract from `authstack/spec/openapi.yaml`, the admin area,
and a guide to writing a store. `backend/setup.md` says where each is missing.

## Other files

- `src/styles/docs.css`: the neutral surfaces and greys, and the accent tones. The brand tokens (`--brand`,
  `--brand-text`, `--brand-on`) are not defined here: the file imports `../www/assets/css/brand.css`, so the docs
  and the pages share one set of measured tones. `npm run check-site-tones` in `codesense/logos/bin` checks them.
- `src/components/page-frame.astro`: with a mouse, the content scrolls in Starlight's own `.main-frame`, below
  the header, not in the window (see "Scrolling" in `docs.css`), so the header never shifts between pages that
  scroll and pages that don't. This component gives the frame keyboard focus on load and keeps a clicked tab in
  place. A touch screen scrolls the window.
- `src/components/header.astro`: Starlight's header with the pre-release notice as a second, full-width row under
  it. Its height is `--docs-notice-height` in `docs.css`. Remove the component, its entry in `astro.config.mjs`
  and that variable at v1.0.
- `src/components/site-title.astro`: the authstack.id header lockup: the mark at 24px, the word, and a "Docs"
  label.
- `src/components/theme-toggle.astro` and `theme-provider.astro`: the half-circle theme toggle in place of
  Starlight's three-way picker. Dark by default, stored the way the pages store it (`src/theme.ts`, key
  `cs-theme`), so the choice carries between the site and the docs.

Copied from lpdf's `docs-site` and stripped of its sync, example rendering, language picker and engine stamp.
Changes that apply to both are made twice until lpdf moves onto the shared pieces (plan, phase 6).
