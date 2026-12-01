---
title: Backend setup
description: "Register AuthStack in an ASP.NET Core app, set the settings it needs, and allow browser extensions. Storage, hooks, email and the admin area follow."
---

`AuthStackId.AuthStack` is the backend half of AuthStack for ASP.NET Core. It runs the sign-in flows, issues the
sessions and mounts the endpoints the [frontend](/docs/frontend/setup/) talks to. It targets .NET 10.

```bash
dotnet add package AuthStackId.AuthStack
```

## Registration

```csharp
using AuthStackId.AuthStack.Endpoints;    // MapOAuthRoutes
using AuthStackId.AuthStack.Extensions;   // AddAuthStack and the calls on it

builder.Services.AddAuthStack(builder.Configuration)
    .AddDynamoStores(o => o.TablePrefix = "myapp-")   // a store: required
    .WithHooks<AppAuthHooks>()                         // optional
    .AddAdmin(a => a.AllowAccess(ctx => /* who may see it */))   // optional
    .UseMagicLinkTemplate<AppMagicLinkTemplate>();     // optional

var app = builder.Build();
app.MapOAuthRoutes("authstack");   // the prefix; "authstack" if you leave it out
```

`AddAuthStack` reads the `AuthStack` section of your configuration and validates it when the app starts. Then chain
what you need:

| Call | What it does | Page |
|---|---|---|
| `AddInMemoryStores()` | Keeps everything in the process. For development and tests | [Storage](/docs/backend/storage/) |
| `AddDynamoStores(o => …)` | DynamoDB for every store | [DynamoDB](/docs/backend/storage/dynamodb/) |
| `AddAllStoresEfCore(o => …)`, `AddUserStoreEfCore`, `AddEphemeralStoresEfCore` | EF Core for all stores, or for the users or the short-lived state | [EF Core](/docs/backend/storage/ef-core/) |
| `AddEphemeralStoresRedis(o => …)` | Redis for the short-lived state | [Redis](/docs/backend/storage/redis/) |
| `WithHooks<T>()` | Your code at sign-in, sign-out and lock | [Hooks and the lock](/docs/backend/hooks/) |
| `AddAdmin(o => …)` | The admin area at `{prefix}/admin` | [Admin area](/docs/backend/admin/) |
| `UseMagicLinkTemplate<T>()` | Your own magic link email | [Email](/docs/backend/email/) |

And two on the app: `app.MapOAuthRoutes(prefix)` mounts the [endpoints](/docs/backend/endpoints/), and
`app.UseAuthStackLockGate()` refuses a locked user on every request, in your own routes too; see
[Hooks and the lock](/docs/backend/hooks/#the-lock-gate). Your own routes check the access token with
`AddAuthStackJwtBearer()`; see
[Protecting your API](/docs/backend/protect-api/).

A store is required: the app has no state without one.

### Namespaces

The calls above are in two namespaces: `AuthStackId.AuthStack.Endpoints`
holds `MapOAuthRoutes`, and `AuthStackId.AuthStack.Extensions` holds
everything else, `AddAuthStackJwtBearer` and `UseAuthStackLockGate`
included. The types you implement or receive are in these:

| Namespace | What is in it |
|---|---|
| `AuthStackId.AuthStack.Configuration` | The options classes: `AuthStackOptions`, `AdminOptions`, `AccessChecks` |
| `AuthStackId.AuthStack.Hooks` | `IAuthStackHooks` |
| `AuthStackId.AuthStack.Models` | `AuthStackUser`, `AuthStackResult` |
| `AuthStackId.AuthStack.Services` | `IAuthStackUserAdmin`, for the lock, and `UserAdminResult` |
| `AuthStackId.AuthStack.Storage` | The store interfaces, for [your own store](/docs/backend/storage/custom/) |
| `AuthStackId.AuthStack.Storage.EfCore` | `AuthStackDbContext` |
| `AuthStackId.AuthStack.Email` | `IEmailSender`, the magic link's email template, and what it receives |

## Your own routes

Your own routes check AuthStack's access token with
`AddAuthStackJwtBearer()`. The scheme, its claims, handlers of your own
and cookie mode are on [Protecting your API](/docs/backend/protect-api/).

## Configuration

Everything lives under the `AuthStack` section. Environment variables and user secrets work as for any
ASP.NET Core configuration, so keep `JwtSecret` and every `ClientSecret` out of the file you commit.

```json
{
  "AuthStack": {
    "JwtSecret": "a-random-string-of-at-least-32-characters",
    "JwtIssuer": "https://api.example.com",
    "BackendUrl": "https://api.example.com",
    "FrontendUrl": "https://app.example.com",
    "Providers": {
      "github": { "Type": "oauth", "ClientId": "...", "ClientSecret": "..." }
    }
  }
}
```

The app does not start unless these hold:

| Setting | Requirement |
|---|---|
| `JwtSecret` | At least 32 characters. Startup checks only the length, so take it from a cryptographically random source |
| `JwtIssuer` | Not empty |
| `FrontendUrl` or `BackendUrl` | At least one is set, unless `Sites` is, so the browser is never redirected to an address taken from the request's `Host` header |
| `BackendUrl`, with any OAuth, OIDC or SAML provider | Set, unless `Sites` is. The callback address sent to a provider is built from it, never from the request's `Host` header, which whoever sends the request chooses |
| `Sites`, when set | Neither `FrontendUrl` nor `BackendUrl` set beside it. Each site has a `BackendUrl`, each URL follows the rules below, and no two sites share a backend origin. See [Several sites, one backend](/docs/backend/hosting/#several-sites-one-backend) |
| `BackendUrl` and `FrontendUrl`, and each site's, when set | An absolute `http` or `https` URL with no query or fragment, such as `https://api.example.com`. A trailing slash is trimmed, so `https://api.example.com/` gives the same addresses. Anything else stops startup, and the message names the setting. `BackendUrl` is an origin: a path stops startup too, and goes in the prefix instead; see [The path of the routes](/docs/backend/hosting/#the-path-of-the-routes) |
| `ExtensionRedirectUris`, when `Flows` includes `Extension` | At least one entry, each an absolute `https` URI with no fragment. See [Browser extensions](#browser-extensions) |

Every other setting, with its default and the check startup makes, is on
[Configuration reference](/docs/backend/configuration/), and so are the
rules of the provider, `magic-link` and `passkey` entries.

`Providers` is keyed by provider id, so a flat secret key stays stable whatever the order:
`AuthStack:Providers:github:ClientSecret` never shifts index. Ids are matched without regard to case, as
configuration keys are: `GitHub` configures the same provider as `github`. An entry without a `ClientId` and a
`ClientSecret` is skipped. The `magic-link` and `passkey` entries take their own settings; see
[Providers](/docs/providers/#magic-link) and [Passkey sign-in](/docs/passkeys/sign-in/#backend).

`AddAuthStack` reads the providers, and whether magic link and passkeys
are on, from the configuration as it stands when it runs, so add every
configuration source before that call. An entry added later, or in code
with `Configure<AuthStackOptions>`, registers nothing.

### Browser extensions

With `Flows` set to `Web,Extension`, a browser extension signs in with your providers, and the result goes to the
extension instead of your frontend. The steps are on [Auth flow](/docs/concepts/auth-flow/#browser-extensions).

List each extension's redirect URI, the one `chrome.identity.getRedirectURL()` gives, or
`browser.identity.getRedirectURL()` in Firefox:

```json
{
  "AuthStack": {
    "Flows": "Web,Extension",
    "ExtensionRedirectUris": [ "https://abcdefghijklmnopabcdefghijklmnop.chromiumapp.org/" ]
  }
}
```

The sign-in result goes only to a listed URI, and `ext-connect` refuses any other, so a link someone else writes
can't send it anywhere they can read. The match is exact, as OAuth's is: a different trailing slash, casing or path
is another URI. List the URI of each build that signs in, such as a development build with its own extension id.

**Don't enable `Extension` on a version without `ExtensionRedirectUris`, 0.6 and earlier.** There, `ext-connect`
took a `state` the caller chose and `/exchange` handed the session to anyone who asked with it. So a link from
someone else could sign a person in and give that person's session to the link's author. The versions with the
setting bind the result to the extension's redirect URI and its PKCE verifier, and an extension written for 0.6,
which polls `/exchange`, has to move to the steps on [Auth flow](/docs/concepts/auth-flow/#browser-extensions).

### CORS

AuthStack does not add CORS. When the frontend is on another origin than
the API, it needs a policy that allows credentials, and the two have to
be on the same site for the cookies to reach the API; see
[Origins, proxies and path bases](/docs/backend/hosting/#cors).

## Next

- [Storage](/docs/backend/storage/): where users and sessions live.
- [Hooks and the lock](/docs/backend/hooks/): your code at sign-in, and stopping a user.
- [Email](/docs/backend/email/): how magic link emails are sent.
- [Admin area](/docs/backend/admin/): statistics, users and sessions.
- [Endpoints](/docs/backend/endpoints/): every route the backend mounts, and its errors.
- [Protecting your API](/docs/backend/protect-api/): the access token on
  your own routes.
- [Origins, proxies and path bases](/docs/backend/hosting/): where the
  frontend and the API can run.
- [Going to production](/docs/backend/production/): what to set and check
  before real users arrive.
