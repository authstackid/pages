---
title: Frontend setup
description: "Configure @authstackid/authstack-ui, list the sign-in methods, pick a navigation mode, proxy the API in development, and lock the app when the user leaves."
---

`@authstackid/authstack-ui` is the frontend half of AuthStack: web components for sign-in, registration and passkeys,
and the `authManager` that holds the session. It depends on AuthStack's endpoint contract, not on a framework or on
.NET.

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
        { id: 'passkey' },
        { type: 'divider', label: 'or' },
        { id: 'google', label: 'Continue with Google' },
        { id: 'github', label: 'Continue with GitHub' },
        { type: 'divider', label: 'or' },
        { id: 'magic-link', submitLabel: 'Send sign-in link' },
    ],
    reauthOnResume: true,
});

void authManager.refreshTokens().catch(() => {}); // restores the session on every page load
```

| Option | What it is |
|---|---|
| `baseUrl` | Required. Where the backend's AuthStack endpoints are, such as `/authstack`: the prefix you gave `MapOAuthRoutes`. `configure()` throws a `TypeError` that names it when it is missing |
| `mode` | How the app navigates; see below. `'spa'` if you leave it out |
| `redirects.signedIn` | Where to go after a sign-in |
| `redirects.register` | The route that mounts `<authstack-register>`. New users arrive with `#state=` added, or with `?state=` after the route in hash mode |
| `redirects.registered` | Where to go after registration |
| `redirects.signedOut` | Optional. Where to go after sign-out, and where a lost session lands; `/` if you leave it out |
| `signInItems` | What `<authstack-sign-in>` draws, in order; see below |
| `registerItems` | Optional. Overrides the labels of `<authstack-register>`: items with `id` `email`, `name` or `submit`, each with a `label` |
| `messages` | Optional. Replaces the text the components write, in your own language or tone: one flat map from a key, such as `link_expired` or `callback.back`, to the text. A key left out keeps its English; see [Change the wording](/docs/frontend/components/#change-the-wording) |
| `reauthOnResume` | Optional. Check the session when the app returns to the foreground; see [below](#lock-when-the-user-leaves) |

## Sign-in items

`signInItems` is a list, drawn in order by `<authstack-sign-in>`. There are four kinds of item:

| Item | Draws | Settings |
|---|---|---|
| `{ id, label }` | A button for a provider from the backend's `Providers`, such as `google` | `icon`: an image URL to use in place of the built-in icon, or `false` for none |
| `{ type: 'divider' }` | A divider that affects only how the list looks | `label` |
| `{ id: 'magic-link' }` | An email form, instead of a button. Needs the magic link provider on the backend | `label`, `placeholder` and `submitLabel`. See [Providers](/docs/providers/#magic-link) |
| `{ id: 'passkey' }` | The passkey sign-in: an email field whose autofill offers passkeys, a button for the browser's own prompt, and sign-up by emailed code. Needs the passkey provider on the backend | `label`, `emailLabel`, `placeholder`, `continueLabel` and `onPrfOutput`. See [Passkey sign-in](/docs/passkeys/sign-in/) |

## Without a bundler

In a page without a bundler, load the package's browser build. It is a single script that registers the components and
puts a `window.AuthStack` object on the page:

```html
<script src="/path/to/node_modules/@authstackid/authstack-ui/dist/umd/authstack-ui.js"></script>
<script>
    AuthStack.configure({ baseUrl: '/authstack', mode: 'mpa', redirects: { /* … */ }, signInItems: [ /* … */ ] });
</script>
<authstack-sign-in></authstack-sign-in>
```

`window.AuthStack` has the package's functions and classes, so a page without a bundler reads from it what the other
pages import. The components are not on it: the script registers them as elements. It has `configure`, `getConfig`,
`getUser`, `redirectIfSignedIn`, `signOut`, `authManager`, `AuthManager`, `createAuthenticatedFetch`, `RefreshError`,
`MagicLinkError`, `PasskeyError`, `passkeysSupported`, `conditionalMediationSupported`, and the three functions of
[Unlock with a passkey](/docs/frontend/prf/): `prfSupported`, `createPrfCredential` and `getPrfOutput`. `signOut()`
ends the session and goes to `redirects.signedOut`. `getUser()` returns the access token's claims, for display.

## Navigation modes

| Mode | The components navigate with |
|---|---|
| `'spa'` | `history.pushState`, with no page reload. A step that hands over to the next (the callback after a sign-in, registering, a passkey sign-in, redirecting a signed-in person) uses `history.replaceState` instead, so Back does not return to a callback URL that is already spent |
| `'hash'` | Hash routes. Set `UseHashCallback` on the backend too. A step that hands over to the next uses `location.replace` |
| `'mpa'` | `window.location`, a full page load on every route. A step that hands over to the next uses `location.replace` |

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

## Lock when the user leaves

With `reauthOnResume: true`, AuthStack checks the session each time the page comes back to the foreground, such as a
phone app reopened or a tab switched back to. For an app that should not stay open for someone who walked away.

- A session that is still good is renewed, and nothing shows.
- A session that has expired is answered with the passkey prompt, if the last sign-in in this browser was by passkey.
  The prompt offers that passkey only, so on a shared device another person's passkey cannot unlock a page that is
  still showing the first person's data. If the person cancels it or it fails, or if they signed in another way, they
  go to `redirects.signedOut`, which is where your sign-in screen is.
- The unlock is a passkey sign-in like the one on the page, so the passkey item's `onPrfOutput` is called with its
  output too, and an app that seals a key with PRF gets the key back. If that handler throws after the unlock
  completed, the page keeps its session.
- Only a session the backend refuses counts as expired. A phone that is offline, or a backend that is down, says nothing
  about the session, so it does not send the person to sign in.

How long a session lasts is the backend's `SessionIdleMinutes` and `SessionAbsoluteMinutes`, for every sign-in method.
For an app that locks after 5 minutes away, set `SessionIdleMinutes` to 5.

## The session

`authManager` holds the session and tells you when it changes. The components use it, and you can too, for anything
the components do not cover: whether the person is signed in, their claims, signing out, and your own authenticated
requests. It is documented on [authManager](/docs/frontend/auth-manager/).

## Where the tokens live

The access token is held in memory only: never in `localStorage` or `sessionStorage`. The refresh token is an
HttpOnly cookie that script cannot read. With `UseAccessTokenCookie` the access token is a cookie as well, and
`authManager` has no token to show; set it on both sides or neither.

The one thing AuthStack does keep in `localStorage` is a flag that the last sign-in in this browser was by passkey. It
only chooses which prompt a lost session opens, and grants no access.
