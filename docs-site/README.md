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

`astro.config.mjs` holds the sidebar. The docs are organised by layer, not by language: Backend pages for the .NET
package, Frontend pages for `authstack-ui`, Passkeys, and the auth flow and providers between them.

| Page | Source of its facts |
|---|---|
| `index.mdx`, `start/quick-start.md` | The two package READMEs; the demo app |
| `concepts/auth-flow.md`, `concepts/security.md` | `AuthEndpoints.cs`, `MagicLinkEndpoints.cs`, `PasskeyEndpoints.cs`, `AuthService.cs`, the UI's `auth-manager.ts` |
| `backend/setup.md`, `providers.md` | `AuthStackOptions.cs`, `ProviderEntry.cs`, `MagicLinkOptions.cs`, `AuthStackOptionsValidator.cs`, `ServiceCollectionExtensions.cs` |
| `backend/storage.md` | `Storage/`, the demo's `docker/dynamo.yml` for the DynamoDB schema, `AuthStackDbContext.cs` |
| `backend/hooks.md` | `IAuthStackHooks.cs`, `IAuthStackUserAdmin.cs`, `ApplicationBuilderExtensions.cs`, the models |
| `backend/email.md` | `Email/`, `MagicLinkOptions.cs`, `PasskeyEndpoints.cs` |
| `backend/admin.md` | `AdminEndpoints.cs`, `AdminOptions.cs`, the UI's `src/admin/` |
| `backend/endpoints.md` | `spec/openapi.yaml`, then the endpoint files: the code wins where they differ |
| `frontend/setup.md`, `frontend/components.md`, `frontend/auth-manager.md` | The UI's `config.ts`, `auth-manager.ts`, `components/`, `browser.ts` |
| `passkeys/sign-in.md`, `passkeys/manage.md`, `frontend/prf.md` | `PasskeyOptions.cs`, `PasskeyEndpoints.cs`, the UI's passkey components and `prf.ts` |
| `tools/cli.md` | `authstack-cli/src` |
| `license.md` | `LICENSE`, the sign-in component's credit |

Facts come from the code first and the READMEs second, and the two disagree in places. When a page and the code
differ, the code is right. The spec is the contract, but it also differs from the code in places, such as a rate
limit on the magic link route that the backend does not have; check the code before copying from it.

Each page's title is at most 60 characters and its description 120 to 160, with one `<h1>`, which is the title.
Quote a description in the front matter if it holds a colon, or the build stops.

Not written, because there is nothing built to describe: SAML, and a guide to writing an OAuth provider of your own.
