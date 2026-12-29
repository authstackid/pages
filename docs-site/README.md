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

## Guides

The guides, served at authstack.id/guides, are a second Starlight site in
`guides/`. The docs are reference, laid out by feature, and a guide is
laid out by a question or a goal ("how do OAuth and OIDC differ?"), so it
has a site of its own, with the docs' header, theme and styles. It lives
in this folder so that both sites use this one install of Astro and
Starlight: a second install would load Starlight twice for the components
it takes from the docs.

| Command | What it does |
|---|---|
| `npm run dev:guides` | Dev server at http://localhost:4322/guides/ |
| `npm run build:guides` | Checks each page's title and description, then builds the static site into `guides/dist/`, with its search index and a sitemap |
| `npm run preview:guides` | Serves `guides/dist/` at http://localhost:4322/guides/ |

The scripts change into `guides/` rather than pass `--root guides`: Astro
starts its dev and preview servers in the background from the root's
folder, and there it applies `--root guides` a second time.

**On authstack.local.** The Caddyfile in `_local` serves `guides/dist` at
http://authstack.local/guides, beside the docs. Run
`npm run build:guides`, then reload; it is 404 until that has run.

A guide is a folder in `guides/src/content/docs/`, whose `index.mdx`
leads to its other pages, and the guides' index,
`guides/src/content/docs/index.mdx`, links to each guide. The guides have
no sidebar (`guides/src/route-data.ts` hides it): a reader arrives by a
link, and the header's Docs and Guides labels go to each site's home
(`src/components/site-title.astro`, which both sites use). A page's
browser title is at most 60 characters and its description 120 to 160,
as in the docs; a page whose browser title says more than its heading
sets it with a `head` entry. `guides/scripts/check-guides.mjs` checks
both before the build.

A flow is drawn with `guides/src/components/sequence-diagram.astro`: a
column for each party and a row for each step, as inline SVG in the
site's colours, so it follows the light and dark themes. Its steps are
numbered as the list under it is, and that list is its text.

## The pages

`astro.config.mjs` holds the sidebar. The docs are organised by layer, not
by language: Backend pages for the .NET package, Frontend pages for
`authstack-ui`, Passkeys, and the auth flow and providers between them.
Going live covers hosting and production, and Reference holds the
endpoints, the errors of both packages, the exports and the limits.

| Page | Source of its facts |
|---|---|
| `index.mdx`, `start/introduction.md`, `start/quick-start.md` | The two package READMEs; the demo app |
| `concepts/auth-flow.md`, `concepts/security.md` | The backend's `Endpoints/` and `Services/`, the UI's `auth-manager.ts` and `session.ts` |
| `backend/setup.md`, `backend/configuration.md`, `providers.md` | `Configuration/`, `Extensions/ServiceCollectionExtensions.cs`, `Providers/` |
| `backend/protect-api.md` | `Extensions/AuthenticationBuilderExtensions.cs`, `Services/AccessTokenValidation.cs`, `Endpoints/AuthCookies.cs` |
| `backend/storage/` | `Storage/`, the demo's `docker/dynamo.yml` for the DynamoDB tables, `AuthStackDbContext.cs` |
| `backend/hooks.md` | `IAuthStackHooks.cs`, `IAuthStackUserAdmin.cs`, `Services/SignInService.cs`, the models |
| `backend/email.md` | `Email/`, `MagicLinkOptions.cs`, `MagicLinkEndpoints.cs` |
| `backend/admin.md` | `AdminEndpoints.cs`, `AdminOptions.cs`, the UI's `src/admin/` |
| `backend/endpoints.md`, `backend/errors.md` | `spec/openapi.yaml`, then the `Endpoints/` files and `AuthStackErrorCodes.cs`: the code wins where they differ |
| `backend/hosting.md`, `backend/production.md`, `backend/limits.md` | The code each section cites: `AuthCookies.cs`, `RoutePath.cs`, the validators, the stores |
| `frontend/setup.md`, `frontend/components.md`, `frontend/routing.md`, `frontend/script-tag.md`, `frontend/reference.md` | The UI's `config.ts`, `navigate.ts`, `redirect.ts`, `components/`, `browser.ts`, `index.ts`, and `package.json` for the import paths |
| `frontend/frameworks.md` | A sample app per framework, run against the backend in a browser; the UI's `components/` |
| `frontend/auth-manager.md`, `frontend/errors.md` | The UI's `auth-manager.ts`, `session.ts`, `token-answers.ts`, `passkey-client.ts` |
| `frontend/styling.md`, `frontend/wording.md` | The UI's `components/` for the classes, `messages.ts` for the keys |
| `passkeys/sign-in.md`, `passkeys/manage.md`, `frontend/prf.md` | `PasskeyOptions.cs`, the passkey endpoints, the UI's passkey components and `prf.ts` |
| `license.md` | `LICENSE`, the sign-in component's credit |

Facts come from the code first and the READMEs second, and the two disagree in places. When a page and the code
differ, the code is right. The spec is the contract, but it also differs from the code in places, such as a rate
limit on the magic link route that the backend does not have; check the code before copying from it.

Each page's title is at most 60 characters and its description 120 to 160, with one `<h1>`, which is the title.
Quote a description in the front matter if it holds a colon, or the build stops.

Not written, because there is nothing built to describe: a guide to writing an OAuth provider of your own.

## Counting visits

Visits are counted with OpenPanel, on every page: the docs, the guides and the static pages. The counter is added only
when the build has `OPENPANEL_CLIENT_ID` set, from the repository variable of that name, which holds the client id of
the OpenPanel project. The docs and the guides load `www/assets/js/analytics.js` from their head (`visit-counter.mjs`),
and `.github/assemble-site.sh` adds the same tag to each static page, then checks that every page loads it once, or
none does when the build has no id. The file counts page views and clicks on links that leave the site, and only when
the page is served from authstack.id: pre.authstack.id and localhost load nothing from OpenPanel and send nothing.
