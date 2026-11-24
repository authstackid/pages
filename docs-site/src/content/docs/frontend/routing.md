---
title: Routing and redirects
description: "How the AuthStack components navigate in spa, hash and mpa mode, how to write the redirects for each, where a sign-in lands, and how to keep a page in place."
---

## The three modes

`mode` in `configure()` says how the components move between your routes. It
is `'spa'` if you leave it out.

| Mode | The components navigate with |
|---|---|
| `'spa'` | `history.pushState`, with no page reload, then a `popstate` event on `window`, so a router that listens for it shows the new route. A step that hands over to the next uses `history.replaceState` instead, with the same event |
| `'hash'` | Hash routes: the route is written to `location.hash`. Set `UseHashCallback` on the backend too. A step that hands over to the next uses `location.replace` |
| `'mpa'` | `window.location`, a full page load on every route. A step that hands over to the next uses `location.replace` |

In `mpa` mode the in-memory access token is lost on every page load. Either
call `authManager.refreshTokens()` on each page, which turns the refresh
cookie back into a token, or set `UseAccessTokenCookie` on the backend so
the token itself survives as a cookie.

A provider button leaves your app in every mode: it loads
`{baseUrl}/oauth/login?provider=<id>`, and the backend sends the browser
back to your callback route.

## Writing the redirects

In `spa` and `mpa` mode, each value in `redirects` is a path on your app,
such as `/dashboard`.

In `hash` mode the components put the route in the fragment: `signedIn:
'/dashboard'` sends the browser to `#/dashboard`. A leading `#` is dropped
first, so `'#/dashboard'` goes to the same place.

Write `signedOut` with its `#` in hash mode: `'#/sign-in'`. The "Back to
sign in" links of `<authstack-callback>` and `<authstack-register>` use the
value as written, as the address of a link, so `'/sign-in'` would lead out
of your hash routes to the path `/sign-in`. Every other use of `signedOut`
reads `'#/sign-in'` as the route `/sign-in`.

```ts
configure({
    baseUrl: '/authstack',
    mode: 'hash',
    redirects: {
        signedIn: '/dashboard',
        register: '/register',
        registered: '/dashboard',
        signedOut: '#/sign-in',
    },
    signInItems: [ /* … */ ],
});
```

The callback route is `/auth/callback` unless the backend's
`FrontendCallbackPath` says otherwise. With `UseHashCallback` the backend
sends the browser to `/#/auth/callback?nonce=…`.

A new user reaches `redirects.register` with the registration's state in the
fragment: `/register#state=…`. In hash mode, or for a route written with its
own `#` such as `/#/register`, the state follows the route after a `?`:
`#/register?state=…`, or after a `&` when the route already has a `?`.

## Steps that replace the history entry

A step that only passes through, and whose address is spent, replaces its
history entry, so Back does not return to a callback or a registration that
can no longer work:

- `<authstack-callback>`, when it goes on after a sign-in, or to
  `redirects.register`.
- `<authstack-register>`, when it goes on after a registration, and when it
  opens with no state and sends the person to `redirects.signedOut`.
- `<authstack-passkey-sign-in>`, after a passkey sign-in or sign-up.
- `redirectIfSignedIn()`, which `<authstack-sign-in>` and
  `<authstack-register>` call when they mount, to send on a person who is
  signed in already.

`signOut()` and a session lost on resume (`reauthOnResume`) add a history
entry, to `redirects.signedOut`.

## Where a sign-in lands

After a sign-in the components go to `redirects.signedIn`, and after a
registration to `redirects.registered`. When your `OnSignedInAsync` hook
chose a destination, its `redirectUrl`, they go there instead, if it passes
this check:

- A path on your app, such as `/onboarding`, is followed as it is, unless it
  starts with `//`.
- An absolute `http` or `https` URL is followed only when it is on the
  page's own origin and holds no user name or password. It is followed as
  its path, query and fragment, so every mode can navigate to it, unless
  that path starts with `//`.
- A value that holds a control character or a backslash is never followed,
  and neither is anything else: the person lands on the configured route
  instead.

The backend checks the URL too, against `FrontendUrl`, before it sends it;
this is the second check. See [Hooks and the lock](/docs/backend/hooks/).

The destination is kept for the sign-in that just completed, and
`authManager.takeRedirectUrl()` hands it over once. An app that navigates
itself, such as one using `no-redirect`, reads it there and checks it the
same way:

```ts
import { authManager } from '@authstackid/authstack-ui';

function followable(url: string | undefined): string | undefined
{
    if (!url || /[\u0000-\u001f\u007f\\]/.test(url)) return undefined;
    if (url.startsWith('/')) return url.startsWith('//') ? undefined : url;

    let parsed: URL;
    try { parsed = new URL(url); }
    catch { return undefined; }

    const sameOrigin = (parsed.protocol === 'https:' || parsed.protocol === 'http:')
        && parsed.origin === location.origin && !parsed.username && !parsed.password;
    if (!sameOrigin || parsed.pathname.startsWith('//')) return undefined;
    return parsed.pathname + parsed.search + parsed.hash;
}

const destination = followable(authManager.takeRedirectUrl()) ?? '/dashboard';
```

## Staying on the page: `no-redirect`

Three components take the `no-redirect` attribute:

| Element | With `no-redirect`, it does not |
|---|---|
| `<authstack-sign-in>` | Send a person who is signed in already to `redirects.signedIn` when it mounts, or when the page comes back from the back/forward cache |
| `<authstack-register>` | The same |
| `<authstack-passkey-sign-in>` | Navigate after a passkey sign-in or sign-up |

`no-redirect` on `<authstack-sign-in>` does not reach the
`<authstack-passkey-sign-in>` it draws for a `passkey` item, which still
navigates after a passkey sign-in. To keep the page in place for a passkey
sign-in too, leave the `passkey` item out of `signInItems` and mount the
passkey sign-in yourself, beside the other:

```ts
import '@authstackid/authstack-ui/sign-in';
import '@authstackid/authstack-ui/passkey-sign-in';
```

```html
<authstack-passkey-sign-in no-redirect></authstack-passkey-sign-in>
<authstack-sign-in no-redirect></authstack-sign-in>
```

Its texts and `prfOutputHandler` are then the element's `config` and
`prfOutputHandler` properties; see
[Components](/docs/frontend/components/#authstack-passkey-sign-in).

`<authstack-passkey-sign-in>` fires no event when the person is signed in.
Listen for `authManager`'s `change` event, and take the hook's destination
with `takeRedirectUrl()`, as above:

```ts
authManager.addEventListener('change', () => {
    // showSignedIn is your own code
    if (authManager.isAuthenticated) showSignedIn(followable(authManager.takeRedirectUrl()));
});
```

## Pages from the back/forward cache

A browser can bring back a page from its back/forward cache with the state
it had, so a sign-in page left signed out can return after another tab has
signed the person in. When that happens, `<authstack-sign-in>` and
`<authstack-register>` refresh the session and send a person who is signed
in to `redirects.signedIn`, unless they have `no-redirect`.
`<authstack-sign-in>` also clears the loading state of the provider button
that was pressed before the page was left.
