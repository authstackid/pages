---
title: Quick start
description: "Add GitHub sign-in to an ASP.NET Core backend and a Vite frontend with AuthStack, using the in-memory store, so there is nothing to host."
---

This sets up one provider, GitHub, with the in-memory store, so there is
nothing to host. Other providers take the same steps with their own settings;
see [Providers](/docs/providers/).

## Before you start

You need the .NET 10 SDK and Node.js. The backend is a NuGet package and the frontend an npm package, so
`dotnet add package` and `npm install` find them with no registry settings.

Register an OAuth app on GitHub (Settings, Developer settings, OAuth Apps) with this callback URL, and keep its
client id and secret:

```text
http://localhost:5047/authstack/oauth/callback
```

The callback is `{BackendUrl}/{prefix}/oauth/callback`. Below, the backend
runs on port 5047 and the prefix is `authstack`.

## 1. The backend

```bash
dotnet add package AuthStackId.AuthStack
```

In `appsettings.json`:

```json
{
  "AuthStack": {
    "JwtSecret": "a-random-string-of-at-least-32-characters",
    "JwtIssuer": "http://localhost:5047",
    "BackendUrl": "http://localhost:5047",
    "FrontendUrl": "http://localhost:5173",
    "Providers": {
      "github": { "Type": "oauth", "ClientId": "...", "ClientSecret": "..." }
    }
  }
}
```

In `Program.cs`:

```csharp
using AuthStackId.AuthStack.Endpoints;
using AuthStackId.AuthStack.Extensions;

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

Import the three components a sign-in needs. Each import registers its element:

```ts
import '@authstackid/authstack-ui/sign-in';
import '@authstackid/authstack-ui/callback';
import '@authstackid/authstack-ui/register';
```

Put one on each of three routes of your app:

| Route | Element |
|---|---|
| `/sign-in` | `<authstack-sign-in>` |
| `/auth/callback` | `<authstack-callback>` |
| `/register` | `<authstack-register>` |

`/auth/callback` is where the backend sends the browser after the provider. To use another route, set
`FrontendCallbackPath` on the backend. The other two are whatever you set in `redirects` and link to.

In `vite.config.ts`, proxy `/authstack` to the backend. Without it the
browser never reaches the API and the session is not restored on page load.
Create the file if your app has none:

```ts
import { defineConfig } from 'vite';

export default defineConfig({
    server: {
        proxy: {
            '/authstack': 'http://localhost:5047',
        },
    },
});
```

Restore the session whenever the app loads:

```ts
import { authManager } from '@authstackid/authstack-ui';

void authManager.refreshTokens().catch(() => {});
```

## 3. Try it

Run the backend on its port, and the frontend:

```bash
dotnet run --urls http://localhost:5047
npm run dev
```

Open `http://localhost:5173/sign-in` and choose GitHub. A first-time user
lands on `/register` to confirm their name, then on `redirects.registered`.
Every later sign-in lands on `redirects.signedIn`.

The components come with no styles of their own, so the button looks like
a plain browser button. See
[Styling the components](/docs/frontend/styling/) for a starting stylesheet.

Next: [how the flow works](/docs/concepts/auth-flow/), or the [frontend](/docs/frontend/setup/) and
[backend](/docs/backend/setup/) pages in full.
