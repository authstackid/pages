---
title: Backend setup
description: "Register AuthStack in an ASP.NET Core app, configure it with every setting it reads, and set up CORS. Storage, hooks, email and the admin area follow."
---

`AuthStackId.AuthStack` is the backend half of AuthStack for ASP.NET Core. It runs the sign-in flows, issues the
sessions and mounts the endpoints the [frontend](/docs/frontend/setup/) talks to. It targets .NET 10.

```bash
dotnet add package AuthStackId.AuthStack
```

## Registration

```csharp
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
| `AddDynamoStores(o => …)` | DynamoDB for every store | [Storage](/docs/backend/storage/#dynamodb) |
| `AddAllStoresEfCore(o => …)`, `AddUserStoreEfCore`, `AddEphemeralStoresEfCore` | EF Core for all stores, or for the users or the short-lived state | [Storage](/docs/backend/storage/#ef-core) |
| `AddEphemeralStoresRedis(o => …)` | Redis for the short-lived state | [Storage](/docs/backend/storage/#redis) |
| `WithHooks<T>()` | Your code at sign-in, sign-out and lock | [Hooks and the lock](/docs/backend/hooks/) |
| `AddAdmin(o => …)` | The admin area at `{prefix}/admin` | [Admin area](/docs/backend/admin/) |
| `UseMagicLinkTemplate<T>()` | Your own magic link email | [Email](/docs/backend/email/) |

And two on the app: `app.MapOAuthRoutes(prefix)` mounts the [endpoints](/docs/backend/endpoints/), and
`app.UseAuthStackLockGate()` refuses a locked user on every request, in your own routes too; see
[Hooks and the lock](/docs/backend/hooks/#the-lock-gate). Your own routes check the access token with
`AddAuthStackJwtBearer()`; see [Your own routes](#your-own-routes).

A store is required: the app has no state without one.

## Your own routes

AuthStack checks the access token on its own routes. For yours, add JWT bearer authentication with
`AddAuthStackJwtBearer()`, which checks it the same way:

```csharp
builder.Services.AddAuthStack(builder.Configuration)
    .AddDynamoStores(o => o.TablePrefix = "myapp-");
builder.Services.AddAuthentication().AddAuthStackJwtBearer();
builder.Services.AddAuthorization();

var app = builder.Build();
app.UseAuthentication();
app.UseAuthorization();
app.MapOAuthRoutes("authstack");

app.MapGet("/api/me", (ClaimsPrincipal user) => user.FindFirst("sub")?.Value)
    .RequireAuthorization();
```

It takes the key, the issuer and the audience from the `AuthStack` settings, so there is nothing to configure. A
token gets through only when it is an access token AuthStack issued: signed with `JwtSecret`, of type `at+jwt`,
naming a user in `sub`, and not expired. The other tokens AuthStack hands out, such as the one that carries a sign-in
to the provider and back, are refused. With `UseAccessTokenCookie` it reads the token from its cookie when the
request has no bearer `Authorization` header.

To add handlers of your own, such as SignalR's read of a token in the query string, configure the scheme's options.
Calling `AddJwtBearer` as well would register the scheme a second time, and the app would not start.

```csharp
builder.Services.Configure<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme, o =>
    o.Events.OnMessageReceived = context =>
    {
        var token = context.Request.Query["access_token"];
        if (!string.IsNullOrEmpty(token) && context.HttpContext.Request.Path.StartsWithSegments("/hubs"))
            context.Token = token;
        return Task.CompletedTask;
    });
```

Your events run after AuthStack's cookie read and user check, whether you set handlers like this one or a subclass
of `JwtBearerEvents`. Setting `EventsType` instead would replace AuthStack's, so use `Events`.

The claims keep the names AuthStack gives them: `sub`, `email` and `name`, and `User.Identity.Name` is the name. Use
`sub` to find the user in your own data; the claims are for display, not for deciding what the user may do.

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
| `JwtSecret` | At least 32 characters, from a cryptographically random source |
| `JwtIssuer` | Not empty |
| `FrontendUrl` or `BackendUrl` | At least one is set, so the browser is never redirected to an address taken from the request's `Host` header |
| `BackendUrl`, with any OAuth or OIDC provider | Set. The callback address sent to a provider is built from it, never from the request's `Host` header, which whoever sends the request chooses |
| `BackendUrl` and `FrontendUrl`, when set | An absolute `http` or `https` URL with no query or fragment, such as `https://api.example.com`. A trailing slash is trimmed, so `https://api.example.com/` gives the same addresses. Anything else stops startup, and the message names the setting |
| `ExtensionRedirectUris`, when `Flows` includes `Extension` | At least one entry, each an absolute `https` URI with no fragment. See [Browser extensions](#browser-extensions) |

Optional settings, with their defaults:

| Setting | Default | What it does |
|---|---|---|
| `BackendUrl` | none | The backend's own origin, such as `https://api.example.com`. The base of the callback address you register with each provider, `{BackendUrl}/{prefix}/oauth/callback`, and of the sign-in redirect and the link in a magic-link email when `FrontendUrl` is empty. Required with any OAuth or OIDC provider. An app with passkeys or magic link alone can leave it out when `FrontendUrl` is set |
| `FrontendUrl` | `BackendUrl` | Where the browser is sent after a provider, and where the link in a magic-link email goes. Set it to the frontend's origin exactly (scheme, host and port); for Vite in development that is the Vite port, not the API's |
| `LicenseKey` | empty | The license key from the portal, checked once at startup with no network call. With a valid key the `X-AuthStack` header says `ok` and the sign-in component drops its credit. A missing, invalid or expired key is a warning in the log and never stops the app. See [License](/docs/license/#setting-the-license-key) |
| `JwtAudience` | empty | The access token's `aud` claim |
| `AccessTokenMinutes` | `15` | Access token lifetime |
| `SessionIdleMinutes` | `43200` (30 days) | How long a session lasts after its last use. Each `/refresh` extends it |
| `SessionAbsoluteMinutes` | none | A hard limit from the first sign-in, whatever the activity. Not less than `SessionIdleMinutes` |
| `RotationGraceSeconds` | `10` | How long after a rotation the old refresh cookie is still accepted, for two tabs refreshing at once. At most 60. Past it, reuse is treated as theft |
| `RefreshCookieName` | `auth_rt` | The HttpOnly refresh cookie |
| `UseAccessTokenCookie` | `false` | Issue the access token as an HttpOnly cookie, not in the response body. The frontend has to expect the same; nothing detects it. The [admin area](/docs/backend/admin/#requirements) does not work with it |
| `AccessTokenCookieName` | `auth_at` | Name of that cookie |
| `StateCsrfCookieName` | `auth_state_csrf` | The start of the name of the cookie that ties a callback to the sign-in that began in the same browser. Each sign-in has a cookie of its own, named with this and a short hash of its state, so two tabs signing in at once do not overwrite each other. It lasts 10 minutes |
| `RegistrationCookieName` | `auth_registration` | The cookie that ties a new person's pending registration to the browser that signed in, so the state in the URL is of no use in another. It lasts 10 minutes |
| `UseHashCallback` | `false` | Send the browser to `/#/auth/callback` instead of `/auth/callback`, and put the nonce or token after its `?`, for hash-routed apps |
| `FrontendCallbackPath` | `/auth/callback` | The frontend route every sign-in ends on, where `<authstack-callback>` is mounted. A path starting with a single `/`, with no query or fragment. With `UseHashCallback` it goes after `/#` |
| `Flows` | `Web` | `Web`, `Extension` or `Web,Extension`; the extension flow is for browser extensions |
| `ExtensionRedirectUris` | none | The redirect URIs of the browser extensions allowed to sign in, exactly as each extension sends it. Required with `Extension`; see [Browser extensions](#browser-extensions) |
| `Providers` | none | The providers, by id; see [Providers](/docs/providers/) |

`Providers` is keyed by provider id, so a flat secret key stays stable whatever the order:
`AuthStack:Providers:github:ClientSecret` never shifts index. Ids are matched without regard to case, as
configuration keys are: `GitHub` configures the same provider as `github`. An entry without a `ClientId` and a
`ClientSecret` is skipped. The `magic-link` and `passkey` entries take their own settings; see
[Providers](/docs/providers/#magic-link) and [Passkey sign-in](/docs/passkeys/sign-in/#backend).

### Where the settings take effect

- **The session settings** (`SessionIdleMinutes`, `SessionAbsoluteMinutes`, `RotationGraceSeconds`) apply to every
  sign-in method, passkeys included.
- **The cookie settings** set the cookies' names. Their attributes are fixed: `HttpOnly`, `Secure`, and
  `SameSite=Lax`. The refresh cookie's path is the route prefix and the access-token cookie's is `/`.
- **`Flows`** decides which routes exist. `Extension` adds `GET /oauth/ext-connect`, where a browser extension
  starts a sign-in.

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

AuthStack does not add CORS. When the frontend is served from another origin than the API, add a policy that allows
credentials, since the refresh cookie travels with the request:

```csharp
options.AddDefaultPolicy(policy => policy
    .WithOrigins(builder.Configuration["AuthStack:FrontendUrl"]!.TrimEnd('/'))
    .AllowAnyMethod()
    .AllowAnyHeader()
    .AllowCredentials());
```

AuthStack trims a trailing slash from `FrontendUrl`, but this policy reads the setting as written, so it trims too. A
browser's origin never ends in a slash, so a policy given one matches nothing and every call from the browser fails
CORS.

The policy needs no `WithExposedHeaders` for AuthStack's own `X-AuthStack` header, which the sign-in component reads
from a response to decide whether to show its credit: AuthStack adds it to `Access-Control-Expose-Headers` on each of
its responses, beside whatever your policy exposes. Add `WithExposedHeaders` only for headers of your own.

With a dev-server proxy, as in the [Quick start](/docs/start/quick-start/), the browser sees one origin and needs none.

## Next

- [Storage](/docs/backend/storage/): where users and sessions live.
- [Hooks and the lock](/docs/backend/hooks/): your code at sign-in, and stopping a user.
- [Email](/docs/backend/email/): how magic link and passkey codes are sent.
- [Admin area](/docs/backend/admin/): statistics, users and sessions.
- [Endpoints](/docs/backend/endpoints/): every route the backend mounts, and its errors.
