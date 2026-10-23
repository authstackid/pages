---
title: Frontend setup
description: Configure @authstackid/authstack-ui, pick a navigation mode, proxy the API in development, and use authManager and authenticated fetch.
---

`@authstackid/authstack-ui` is the frontend half of AuthStack: three web components and the `authManager` that holds
the session. It depends on AuthStack's endpoint contract, not on a framework or on .NET. The
[Quick start](/docs/start/quick-start/#before-you-start) has the registry entry it needs while AuthStack is
pre-release.

```bash
npm install @authstackid/authstack-ui lit
```

`lit` is a peer dependency.

## Configuration

Call `configure()` once, when the app starts, before any component renders:

```ts
import { configure, authManager } from '@authstackid/authstack-ui';

configure({
    baseUrl: '/authstack',
    mode: 'spa',
    redirects: {
        signedIn: '/',
        register: '/register',
        registered: '/',
        signedOut: '/sign-in',
    },
    signInItems: [
        { id: 'google', label: 'Continue with Google' },
        { id: 'github', label: 'Continue with GitHub' },
        { type: 'divider', label: 'or' },
        { id: 'magic-link', submitLabel: 'Send sign-in link' },
    ],
});

void authManager.refreshTokens().catch(() => {}); // restores the session on every page load
```

| Option | What it is |
|---|---|
| `baseUrl` | Required. Where the backend's AuthStack endpoints are, such as `/authstack`: the prefix you gave `MapOAuthRoutes` |
| `mode` | How the app navigates; see below. `'spa'` if you leave it out |
| `redirects.signedIn` | Where to go after a sign-in |
| `redirects.register` | The route that mounts `<authstack-register>`. New users arrive with `?state=` added |
| `redirects.registered` | Where to go after registration |
| `redirects.signedOut` | Optional. Where to go after sign-out; `/` if you leave it out |
| `signInItems` | What `<authstack-sign-in>` draws, in order; see below |
| `registerItems` | Optional. Overrides the labels of `<authstack-register>`: items with `id` `email`, `name` or `submit`, each with a `label` |

A **provider** item is `{ id, label }`, where `id` is a provider id from the backend's `Providers`, and `icon`
is an image URL to use in place of the built-in icon, or `false` for none. A **divider** is `{ type: 'divider', label? }` and only affects how
the list looks. A **magic link** item, `{ id: 'magic-link' }`, draws an email form instead of a button, and takes
`label`, `placeholder` and `submitLabel`. It needs the magic link provider on the backend; see
[Providers](/docs/providers/#magic-link).

Importing the package registers the components. In a page without a bundler, use the package's UMD build (`dist/umd/authstack-ui.umd.js`), which also
exposes `window.AuthStack`:

```html
<script src="/path/to/authstack-ui.umd.js"></script>
<script>
    AuthStack.configure({ baseUrl: '/authstack', mode: 'mpa', redirects: { /* … */ }, signInItems: [ /* … */ ] });
</script>
<authstack-sign-in></authstack-sign-in>
```

## Navigation modes

| Mode | The components navigate with |
|---|---|
| `'spa'` | `history.pushState`, with no page reload |
| `'hash'` | Hash routes. Set `UseHashCallback` on the backend too |
| `'mpa'` | `window.location`, a full page load on every route |

In `mpa` mode the in-memory access token is lost on every page load. Either call `authManager.refreshTokens()` on
each page, which turns the refresh cookie back into a token, or set `UseAccessTokenCookie` on the backend so the
token itself survives as a cookie.

## Vite dev proxy

Proxy `/authstack` to the API as well as your own `/api`. Without it the refresh request is answered by Vite, and
the session never comes back on page load:

```ts
server: {
    proxy: {
        '/api': 'http://localhost:5000',
        '/authstack': 'http://localhost:5000',
    },
},
```

## authManager

`authManager` holds the session and tells you when it changes. The components use it, and you can too, for
anything the components do not cover:

```ts
authManager.addEventListener('change', () => {
    console.log(authManager.isAuthenticated, authManager.user);
});

await authManager.logout();
```

| Property | Type | What it is |
|---|---|---|
| `status` | `'idle' \| 'pending' \| 'authenticated' \| 'error'` | `idle` before a session is known, including while a refresh is in flight; `pending` while a sign-in is being redeemed; `error` after a failed refresh, such as no session or a network error |
| `isAuthenticated` | `boolean` | `true` when `status` is `'authenticated'` |
| `user` | `AuthUser \| null` | The access token's claims. For display only, never for authorization |
| `accessToken` | `string \| null` | The raw access token |
| `error` | `string \| null` | The last error message |

| Method | What it does |
|---|---|
| `refreshTokens()` | Rotates the session through `POST /refresh` and loads the access token |
| `logout()` | Revokes the session through `POST /logout` |
| `clearAuth()` | Clears the local state without calling the server |

`authManager` is an `EventTarget`: it fires `change` whenever the state changes.

## Calling your API

`createAuthenticatedFetch()` returns a `fetch` that adds the access token as a `Bearer` header and, on a `401`,
refreshes the session once and retries. Use it in place of `fetch` for your own authenticated calls:

```ts
import { createAuthenticatedFetch } from '@authstackid/authstack-ui';

const apiFetch = createAuthenticatedFetch();
const res = await apiFetch('/api/me');
```

If the refresh fails too, you get the original `401` back, so handle it as "send the person to sign in".

## Where the tokens live

The access token is held in memory only: never in `localStorage` or `sessionStorage`. The refresh token is an
HttpOnly cookie that script cannot read. With `UseAccessTokenCookie` the access token is a cookie as well, and
`authManager` has no token to show; set it on both sides or neither.
