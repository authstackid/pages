---
title: Backend setup
description: Register AuthStack in an ASP.NET Core app, configure it, choose a store, and know the endpoints it mounts.
---

`AuthStackId.AuthStack` is the backend half of AuthStack for ASP.NET Core. It runs the provider flows, issues the
sessions and mounts the endpoints the [frontend](/docs/frontend/setup/) talks to. Install it with
`dotnet add package AuthStackId.AuthStack`; the [Quick start](/docs/start/quick-start/#before-you-start) has the
registry entry it needs while AuthStack is pre-release.

## Registration

```csharp
builder.Services.AddAuthStack(builder.Configuration)
    .AddDynamoStores(o => o.TablePrefix = "myapp-")
    .WithHooks<AppAuthHooks>();    // optional

var app = builder.Build();
app.MapOAuthRoutes("authstack");   // the prefix; "authstack" if you leave it out
```

`AddAuthStack` reads the `AuthStack` section of your configuration and validates it when the app starts. A store
is required: `AddDynamoStores` for production, `AddInMemoryStores` for development. `WithHooks` is optional.

## Configuration

Everything lives under the `AuthStack` section. Environment variables and user secrets work as for any
ASP.NET Core configuration, so keep `JwtSecret` and every `ClientSecret` out of the file you commit.

```json
{
  "AuthStack": {
    "JwtSecret": "a-random-string-of-at-least-32-characters",
    "JwtIssuer": "https://api.example.com",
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

Optional settings, with their defaults:

| Setting | Default | What it does |
|---|---|---|
| `BackendUrl` | the request's own scheme and host | The base of the callback address you register with each provider: `{BackendUrl}/{prefix}/oauth/callback` |
| `FrontendUrl` | `BackendUrl` | Where the browser is sent after a provider. Set it to the frontend's origin exactly (scheme, host and port); for Vite in development that is the Vite port, not the API's |
| `JwtAudience` | empty | The access token's `aud` claim |
| `AccessTokenMinutes` | `15` | Access token lifetime |
| `SessionIdleMinutes` | `43200` (30 days) | How long a session lasts after its last use. Each `/refresh` extends it |
| `SessionAbsoluteMinutes` | none | A hard limit from the first sign-in, whatever the activity. Not less than `SessionIdleMinutes` |
| `RotationGraceSeconds` | `10` | How long after a rotation the old refresh cookie is still accepted, for two tabs refreshing at once. Past it, reuse is treated as theft |
| `RefreshCookieName` | `auth_rt` | The HttpOnly refresh cookie |
| `UseAccessTokenCookie` | `false` | Issue the access token as an HttpOnly cookie, not in the response body. The frontend has to expect the same; nothing detects it |
| `AccessTokenCookieName` | `auth_at` | Name of that cookie |
| `StateCsrfCookieName` | `auth_state_csrf` | The cookie that ties a callback to the sign-in that began in the same browser |
| `UseHashCallback` | `false` | Send the browser to `/#/auth/callback` instead of `/auth/callback`, for hash-routed apps |
| `Flows` | `Web` | `Web`, `Extension` or `Web,Extension`; the extension flow is for browser extensions |
| `Providers` | none | The providers, by id; see [Providers](/docs/providers/) |

### CORS

AuthStack does not add CORS. When the frontend is served from another origin than the API, add a policy that allows
credentials, since the refresh cookie travels with the request:

```csharp
options.AddDefaultPolicy(policy => policy
    .WithOrigins(builder.Configuration["AuthStack:FrontendUrl"]!)
    .AllowAnyMethod()
    .AllowAnyHeader()
    .AllowCredentials());
```

With a dev-server proxy, as in the [Quick start](/docs/start/quick-start/), the browser sees one origin and needs none.

## Storage

AuthStack keeps users, sessions and short-lived sign-in state in a store you choose.

**In memory** (`AddInMemoryStores()`) keeps everything in the process: restarting signs everyone out. Use it for
development and tests.

**DynamoDB** (`AddDynamoStores`) creates its own DynamoDB client, with credentials from the standard AWS chain
(environment variables, the shared credentials file, an instance role). `TablePrefix` goes in front of each table
name, so include the separator: `"myapp-"`, not `"myapp"`. Setting `ServiceUrl` points the client at DynamoDB Local,
with placeholder credentials.

| Table | Partition key | Index |
|---|---|---|
| `authstack-users` | `userId` (S) | `email-index` on `email` (S) |
| `authstack-sessions` | `sessionId` (S) | `userId-index` on `userId` (S) |
| `authstack-states` | `stateToken` (S) | none |
| `authstack-magic-tokens` | `tokenHash` (S) | none |

Turn on DynamoDB TTL, on the attribute `ttl`, for `authstack-sessions`, `authstack-states` and
`authstack-magic-tokens`. Without it expired records pile up. Users have no TTL. The store also writes sign-in
statistics and an audit log, to `authstack-stats` and `authstack-audit`; their key schemas are not documented yet.

**Your own store.** The stores are interfaces (`IAuthStackUserStore`, `IAuthStackSessionStore`,
`IAuthStackStateStore`, and others for magic links, statistics and the audit log), so another database can be
supported by implementing them and registering them in dependency injection. A guide to that is not written yet.

## Hooks

Implement `IAuthStackHooks` to react to events, usually to create your own records for a new user:

```csharp
public class AppAuthHooks : IAuthStackHooks
{
    public async Task<AuthStackResult> OnSignedInAsync(AuthStackUser user, string provider, bool isNew)
    {
        if (isNew)
        {
            // create your own records for this user
        }

        // return AuthStackResult.Redirect("/onboarding") to choose where the person lands
        return AuthStackResult.Default();
    }

    public Task OnSignedOutAsync(string userId, string provider) => Task.CompletedTask;

    public Task OnUserLockedAsync(string userId, string lockedBy, string? reason) => Task.CompletedTask;

    public Task OnUserUnlockedAsync(string userId, string unlockedBy) => Task.CompletedTask;
}
```

`isNew` is `true` on a person's first sign-in, after they have registered. The last two methods run when a user is
locked or unlocked through `IAuthStackUserAdmin`.

## Users

A user is an `AuthStackUser` with `UserId`, `Email`, `Name`, `CreatedAt`, `LastLoginAt` and `Identities`. **The
email address is the identity**: the same verified address arriving from Google and from GitHub is one user, with
no linking step. That is why every provider has to prove the address; see
[Email verification](/docs/providers/#email-verification). `Identities` records which provider identity each
sign-in used, as evidence: it is never the lookup key.

## Endpoints

All of them sit under the prefix you gave `MapOAuthRoutes`.

| Method | Path | What it does |
|---|---|---|
| GET | `/providers` | Lists the configured provider ids; public |
| GET | `/oauth/login?provider=` | Redirects to the provider |
| GET | `/oauth/callback` | The provider's return address; redirects to the frontend with a nonce, or with an error code |
| GET | `/exchange?state=` | Redeems the nonce for tokens, or for a registration step |
| POST | `/register` | Confirms a new user |
| POST | `/refresh` | Rotates the session |
| POST | `/logout` | Revokes the session |
| POST | `/magic-link/send` | Emails a sign-in link |
| GET | `/magic-link/verify?token=` | Opens a sign-in link |
| GET | `/oauth/ext-connect?provider=&state=` | Starts the extension flow, when `Flows` includes it |

`/exchange` answers with a `status`: `ok` with the access token (or `accessTokenInCookie: true`),
`registration_required` for a new user, or `pending` for an extension flow still waiting on its provider.
