---
title: Quick start
description: Add GitHub sign-in to an ASP.NET Core backend and a Vite frontend with AuthStack.
---

This sets up one provider, GitHub, with the in-memory store, so there is nothing to host. The same steps work for
any provider; see [Providers](/docs/providers/).

## Before you start

AuthStack is pre-release and both packages are published to GitHub Packages, so each needs a registry entry
before it installs. For the backend, in `nuget.config`:

```xml
<packageSources>
  <add key="github" value="https://nuget.pkg.github.com/authstackid/index.json" />
</packageSources>
<packageSourceCredentials>
  <github>
    <add key="Username" value="YOUR_GITHUB_USERNAME" />
    <add key="ClearTextPassword" value="%GITHUB_TOKEN%" />
  </github>
</packageSourceCredentials>
```

For the frontend, in `.npmrc`:

```ini
@authstackid:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

Register an OAuth app on GitHub (Settings, Developer settings, OAuth Apps) with this callback URL, and keep its
client id and secret:

```text
http://localhost:5000/authstack/oauth/callback
```

The callback is `{BackendUrl}/{prefix}/oauth/callback`. Below, the backend runs on port 5000 and the prefix is
`authstack`.

## 1. The backend

```bash
dotnet add package AuthStackId.AuthStack
```

In `appsettings.json`:

```json
{
  "AuthStack": {
    "JwtSecret": "a-random-string-of-at-least-32-characters",
    "JwtIssuer": "http://localhost:5000",
    "BackendUrl": "http://localhost:5000",
    "FrontendUrl": "http://localhost:5173",
    "Providers": {
      "github": { "Type": "oauth", "ClientId": "...", "ClientSecret": "..." }
    }
  }
}
```

In `Program.cs`:

```csharp
builder.Services.AddAuthStack(builder.Configuration)
    .AddInMemoryStores();

var app = builder.Build();
app.MapOAuthRoutes("authstack");
```

The app refuses to start if `JwtSecret` is shorter than 32 characters or `JwtIssuer` is empty. The in-memory store
forgets everything on restart, so swap it before production; see [Backend setup](/docs/backend/setup/).

## 2. The frontend

```bash
npm install @authstackid/authstack-ui lit
```

Configure it once, when the app starts:

```ts
import { configure } from '@authstackid/authstack-ui';

configure({
    baseUrl: '/authstack',
    mode: 'spa',
    redirects: {
        signedIn: '/',
        register: '/register',
        registered: '/',
    },
    signInItems: [{ id: 'github', label: 'Continue with GitHub' }],
});
```

Importing the package registers the components. Put one on each of three routes of your app:

| Route | Element |
|---|---|
| `/sign-in` | `<authstack-sign-in>` |
| `/auth/callback` | `<authstack-callback>` |
| `/register` | `<authstack-register>` |

`/auth/callback` is fixed: it is where the backend sends the browser after the provider. The other two are
whatever you set in `redirects` and link to.

In `vite.config.ts`, proxy `/authstack` to the backend. Without it the browser never reaches the API and the
session is not restored on page load:

```ts
server: {
    proxy: {
        '/authstack': 'http://localhost:5000',
    },
},
```

Restore the session whenever the app loads:

```ts
import { authManager } from '@authstackid/authstack-ui';

void authManager.refreshTokens().catch(() => {});
```

## 3. Try it

Run the backend and the frontend, open `/sign-in`, and choose GitHub. A first-time user lands on `/register` to
confirm their name; after that, and on every later sign-in, they land on `redirects.signedIn`.

Next: [how the flow works](/docs/concepts/auth-flow/), or the [frontend](/docs/frontend/setup/) and
[backend](/docs/backend/setup/) pages in full.
