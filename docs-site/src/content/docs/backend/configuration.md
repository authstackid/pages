---
title: Configuration reference
description: "Every setting AuthStack's .NET backend reads, in configuration and in code, with its default, the check startup makes, and what a mistake does."
---

## How it is read

`AddAuthStack(builder.Configuration)` reads the `AuthStack` section. Any
ASP.NET Core configuration source works: `appsettings.json`, environment
variables such as `AuthStack__JwtSecret`, user secrets or a secret store.
Keys are matched without regard to case, as configuration keys are.

Which providers exist, and whether magic link and passkeys are on, is
decided from the configuration as it stands when `AddAuthStack` runs. Add
every configuration source before that call. A provider, `magic-link` or
`passkey` entry added later, or in code with
`Configure<AuthStackOptions>`, registers nothing.

A mistake shows up at one of three moments:

| When | What |
|---|---|
| `AddAuthStack` throws | An `oidc` entry under another id without `MetadataAddress`; a `magic-link` sender of type `smtp` without `Host`, of type `ses` without `Region`, or of a type other than those two |
| The app does not start | Every rule in the tables below, each failure with a message that names the setting |
| `MapOAuthRoutes` throws | `AddAdmin` with `AllowAccess`, but no `IAuthStackUserQuery` or `IAuthStackSessionQuery` registered |

A license key problem never stops the app; it is a warning in the log.
See [License](/docs/license/#setting-the-license-key).

## AuthStack

| Setting | Default | Rule at startup | What it does |
|---|---|---|---|
| `JwtSecret` | none | At least 32 characters | Signs the access tokens. A key derived from it signs the state tokens. Use a random value |
| `JwtIssuer` | none | Not empty | The access token's `iss` claim, checked on every token |
| `JwtAudience` | empty | | The access token's `aud` claim, checked when set |
| `AccessTokenMinutes` | `15` | None | Access token lifetime |
| `SessionIdleMinutes` | `43200` (30 days) | Above 0 | How long a session lasts after its last use. Each `/refresh` extends it |
| `SessionAbsoluteMinutes` | none | Above 0, and not less than `SessionIdleMinutes` | A hard limit from the first sign-in, whatever the activity |
| `RotationGraceSeconds` | `10` | 0 to 60 | How long after a rotation the old refresh cookie is still accepted, for two tabs refreshing at once. Past it, reuse is treated as theft |
| `BackendUrl` | none | Set when any OAuth, OIDC or SAML provider is and `Sites` is not; an absolute `http` or `https` URL with no path, query or fragment | The backend's origin, such as `https://api.example.com`. To serve the routes under a path, put it in the prefix; see [The path of the routes](/docs/backend/hosting/#the-path-of-the-routes). The base of the provider callback, `{BackendUrl}/{prefix}/oauth/callback`, and of the frontend addresses when `FrontendUrl` is empty. An app with magic link alone, with or without passkeys, can leave it out when `FrontendUrl` is set |
| `FrontendUrl` | `BackendUrl` | An absolute `http` or `https` URL with no query or fragment, when set. `FrontendUrl` or `BackendUrl` must be set, unless `Sites` is | The frontend's origin, exactly: scheme, host and port; for Vite in development that is the Vite port, not the API's. Where every sign-in ends and the link in a magic-link email goes, and the only origin a hook's redirect may name |
| `Sites` | none | Not with `FrontendUrl` or `BackendUrl`. Each site has a `BackendUrl`, with the rules above, and no two share its origin | For an app that signs in on several sites with one backend: a list of sites, each a `BackendUrl` and a `FrontendUrl` as above. Each request is on the site whose `BackendUrl` is the address the browser used, and a sign-in begun there ends there; see [Several sites, one backend](/docs/backend/hosting/#several-sites-one-backend) |
| `FrontendCallbackPath` | `/auth/callback` | Starts with a single `/`, with no query or fragment | The frontend route every sign-in ends on, where `<authstack-callback>` is mounted. With `UseHashCallback` it goes after `/#` |
| `UseHashCallback` | `false` | | Send the browser to `/#/auth/callback` instead of `/auth/callback`, and put the nonce or token after its `?`, for hash-routed apps |
| `Flows` | `Web` | | `Web`, `Extension` or `Web,Extension`. `Extension` adds `GET /oauth/ext-connect`; see [Browser extensions](/docs/backend/setup/#browser-extensions) |
| `ExtensionRedirectUris` | none | With `Extension`: at least one, each an absolute `https` URI with no fragment | The redirect URIs of the browser extensions allowed to sign in, matched exactly |
| `UseAccessTokenCookie` | `false` | | Issue the access token as an HttpOnly cookie, not in the response body. The frontend has to expect the same; nothing detects it. The [admin area](/docs/backend/admin/#requirements) does not work with it; see also [Cookie mode](/docs/backend/protect-api/#cookie-mode) |
| `RefreshCookieName` | `auth_rt` | | The refresh cookie's name |
| `AccessTokenCookieName` | `auth_at` | | The access-token cookie's name |
| `StateCsrfCookieName` | `auth_state_csrf` | | The start of the name of the cookie that ties a callback to the sign-in that began in the same browser. Each sign-in has a cookie of its own, named with this and a short hash of its state, so two tabs signing in at once do not overwrite each other |
| `RegistrationCookieName` | `auth_registration` | | The cookie that ties a new person's pending registration to the browser that signed in, so the state in the URL is of no use in another |
| `LicenseKey` | empty | Never stops the app | The license key from the portal, checked once at startup with no network call. See [License](/docs/license/#setting-the-license-key) |
| `Saml` | none | `SpCertificate` and `SpPrivateKey` set together, and belonging together | What every SAML provider shares: `SpEntityId`, and the signing `SpCertificate` and `SpPrivateKey`. Required before a SAML provider can be added in the admin area; see [The app's SAML settings](/docs/saml/#the-apps-saml-settings) |
| `Providers` | none | See below | The providers, keyed by id, and the `magic-link` and `passkey` entries |

`BackendUrl` and `FrontendUrl`, and each site's, lose surrounding
whitespace and trailing slashes before the check, so
`https://api.example.com/` gives the same addresses as
`https://api.example.com`.

The session settings apply to every sign-in method, passkeys included.

## Cookies

The cookie settings set the names. Every cookie is `HttpOnly` and
`Secure`, and `SameSite=Lax` but for the two of a SAML sign-in, which are
`SameSite=None`: the IdP returns with a cross-site form post, which
carries no Lax cookie. No setting changes these. With the default prefix:

| Cookie | Path | Lasts | Set by |
|---|---|---|---|
| Refresh, `auth_rt` | `/authstack/` | `SessionIdleMinutes` | Every answer that hands out a session, and each `/refresh`. Cleared by `/logout`, and by a `/refresh` that ends the session it finds, such as a locked user's or a replayed one. A `/refresh` that finds no session leaves it |
| Access token, `auth_at` | `/` | `AccessTokenMinutes` | The same answers, with `UseAccessTokenCookie` only. Cleared by `/logout` |
| CSRF, `auth_state_csrf_` and 16 hex characters | `/authstack/oauth/callback` | 10 minutes | `/oauth/login` and `/oauth/ext-connect`, one per sign-in. Deleted by the callback |
| SAML CSRF, `auth_state_csrf_` and 16 hex characters | `/authstack/saml/{id}/callback` | 10 minutes | `/saml/{id}/login`, one per sign-in. Deleted by the callback |
| SAML restart, `auth_state_csrf_saml_restart` | `/authstack/saml/{id}/callback` | 2 minutes from the latest restart | The SAML callback, when it restarts a response nobody asked for: the number of restarts in a row. Deleted by a callback that doesn't restart |
| Registration, `auth_registration` | `/authstack/` | 10 minutes | The callback, for a new person. Deleted by `/register` |

The paths come from the prefix you pass to `MapOAuthRoutes`; with an empty
prefix the refresh and registration cookies' path is `/`. The browser
sends a cookie only to its path, so the routes must be reachable at
exactly that path; see [Hosting](/docs/backend/hosting/).

## Provider entries

Each entry under `Providers` is keyed by its id, so a flat secret key
such as `AuthStack:Providers:github:ClientSecret` stays the same whatever
the order of the entries. `google`, `github` and
`microsoft` are known by their id; any other id is an OpenID Connect
provider with `Type` `oidc`, or a SAML identity provider with `Type`
`saml`. An OAuth or OIDC entry without both a `ClientId` and a
`ClientSecret` is skipped, and none of its rules apply. One with both that
nothing serves stops the app at startup. The details are on
[Providers](/docs/providers/).

| Setting | Default | Applies to | Rule at startup | What it does |
|---|---|---|---|---|
| `Type` | empty | all | An entry with a client id and secret that nothing serves stops the app | `oidc` or `saml` for any other id. For `google`, `github` and `microsoft` the id decides, and `Type` is only what `GET /providers` reports |
| `ClientId`, `ClientSecret` | none | all | | The OAuth application's credentials |
| `Tenant` | none | `microsoft` | Required; not `organizations` with `TenantRestricted` | `common`, `consumers`, `organizations` or a tenant id |
| `MetadataAddress` | none | `microsoft`, any other id | Required for any other id: `AddAuthStack` throws without it | The discovery document. For `microsoft` it is built from `Tenant` when empty |
| `Scopes` | `openid email profile` | `google`, `microsoft`, any other id | | The scopes sent to the provider. GitHub always asks for `user:email` |
| `IssuerOverride` | none | `google`, any other id | | The issuer to accept in place of the discovery document's |
| `MetadataRefreshIntervalHours` | `12` | `google`, `microsoft`, any other id | | How often the discovery document and the signing keys are fetched again in the background |
| `HttpTimeoutSeconds` | `60` | all | From 1 to 2147483, the longest .NET's `HttpClient` takes | The timeout of each request AuthStack makes to the provider |
| `EmailTrust` | the provider's strictest basis | all | Required for `microsoft`; not empty; only bases the provider can produce | Which proofs of the address this deployment accepts; see [Email verification](/docs/providers/#email-verification) |

## magic-link

The `magic-link` entry turns on magic link once `FromAddress` is set. See
[Email](/docs/backend/email/).

| Setting | Default | Rule at startup | What it does |
|---|---|---|---|
| `FromAddress` | none | | The sender. Email is off until it is set |
| `TokenTtlMinutes` | `15` | None | How long a sign-in link works |
| `SendLimit.MaxSends` | `3` | Above 0 | How many sign-in links one address is sent in a window |
| `SendLimit.WindowMinutes` | `10` | Above 0 | How long that window lasts, from the first send in it |
| `Sender.Type` | `smtp` | `smtp` or `ses`: `AddAuthStack` throws otherwise | The built-in sender |
| `Sender.Host` | none | Required for `smtp`: `AddAuthStack` throws without it | The mail server |
| `Sender.Port` | `587` | | The port |
| `Sender.UseStartTls` | `false` | | Upgrade the connection with STARTTLS |
| `Sender.UseSsl` | `false` | `false` for `smtp`, with or without `UseStartTls` | Implicit SSL, port 465, which the built-in sender does not support |
| `Sender.Username`, `Sender.Password` | none | | Credentials, if the server needs them |
| `Sender.Region` | none | Required for `ses`: `AddAuthStack` throws without it | The SES region. Credentials come from the AWS chain |

## passkey

The `passkey` entry turns on passkeys once `RelyingPartyId` is set. It
needs another sign-in method beside it, a `magic-link` entry or an OAuth
or OIDC provider: without one the app does not start. See
[Passkey sign-in](/docs/passkeys/sign-in/#backend).

| Setting | Default | Rule at startup | What it does |
|---|---|---|---|
| `RelyingPartyId` | none | A bare domain, with no scheme, port or path | The domain passkeys are bound to. Changing it later strands every passkey |
| `RelyingPartyName` | none | Not empty | The name the browser shows in its prompt |
| `Origins` | `FrontendUrl`, else `BackendUrl`; with `Sites`, each site's | At least one, each on `RelyingPartyId` | The origins the ceremonies may run on |
| `ChallengeTtlMinutes` | `5` | Above 0 | How long a sign-in challenge, or one for adding a passkey, stays valid |
| `EnablePrf` | `false` | | Also ask the passkey for its PRF output |

## In code

These are set in `Program.cs`, not in configuration.

| Call or option | Default | What it does |
|---|---|---|
| `MapOAuthRoutes(prefix)` | `"authstack"` | Mounts the routes under the prefix. An empty prefix puts them at the root |
| `AddDynamoStores(o => …)`: `TablePrefix`, `ServiceUrl` | empty, none | See [DynamoDB](/docs/backend/storage/dynamodb/) |
| `AddAllStoresEfCore(o => …)` and the other EF Core calls: `TablePrefix`, `RotationTombstoneTtl` | `authstack_`, 60 seconds | See [EF Core](/docs/backend/storage/ef-core/). Startup refuses a `RotationTombstoneTtl` shorter than `RotationGraceSeconds` |
| `AddEphemeralStoresRedis(o => …)`: `KeyPrefix`, `RotationTombstoneTtl` | `authstack:`, 60 seconds | See [Redis](/docs/backend/storage/redis/). The same rule |
| `WithHooks<T>()` | none | Your hooks; see [Hooks and the lock](/docs/backend/hooks/) |
| `AddAdmin(a => a.AllowAccess(…))` | off | The admin area; see [Admin area](/docs/backend/admin/) |
| `UseMagicLinkTemplate(…)`, `IEmailSender` | built in | Your own message and sender; see [Email](/docs/backend/email/) |
| `AddAuthStackJwtBearer(scheme)` | `"Bearer"` | Access-token checks on your own routes; see [Protecting your API](/docs/backend/protect-api/) |
| `UseAuthStackLockGate(cacheDuration)` | 15 seconds | Refuses a locked user on your own routes; see [The lock gate](/docs/backend/hooks/#the-lock-gate) |
