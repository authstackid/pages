---
title: Frontend setup
description: "Configure @authstackid/authstack-ui, list the sign-in methods, proxy the API in development, build with a framework, and lock the app when the user leaves."
---

`@authstackid/authstack-ui` is the frontend half of AuthStack: web components for sign-in, registration and passkeys,
and the `authManager` that holds the session. It depends on AuthStack's endpoint contract, not on a framework or on
.NET.

```bash
npm install @authstackid/authstack-ui lit
```

`lit` is a peer dependency.

For a page without a bundler, load the package's browser build instead; see
[Without a bundler](/docs/frontend/script-tag/).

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
        { type: 'divider', label: 'or' },
        { id: 'passkey' },
    ],
    reauthOnResume: true,
});

void authManager.refreshTokens().catch(() => {}); // restores the session on every page load
```

| Option | What it is |
|---|---|
| `baseUrl` | Required. Where the backend's AuthStack endpoints are, such as `/authstack`: the prefix you gave `MapOAuthRoutes`. `configure()` throws a `TypeError` that names it when it is missing |
| `mode` | How the components navigate: `'spa'`, `'hash'` or `'mpa'`; see [Routing and redirects](/docs/frontend/routing/). `'spa'` if you leave it out |
| `redirects.signedIn` | Where to go after a sign-in, unless your sign-in hook chose a destination; see [Where a sign-in lands](/docs/frontend/routing/#where-a-sign-in-lands) |
| `redirects.register` | The route that mounts `<authstack-register>`. New users arrive with `#state=` added, or with `?state=` after the route in hash mode |
| `redirects.registered` | Where to go after registration, unless your sign-in hook chose a destination |
| `redirects.signedOut` | Optional. Where to go after sign-out, and where a lost session lands; `/` if you leave it out |
| `signInItems` | What `<authstack-sign-in>` draws, in order; see below |
| `registerItems` | Optional. Overrides the labels of `<authstack-register>`: items with `id` `email`, `name` or `submit`, each with a `label` |
| `messages` | Optional. Replaces the text the components write, in your own language or tone: one flat map from a key, such as `link_expired` or `callback.back`, to the text. A key left out keeps its English; see [Change the wording](/docs/frontend/wording/) |
| `reauthOnResume` | Optional. Check the session when the app returns to the foreground; see [below](#lock-when-the-user-leaves) |

## Sign-in items

`signInItems` is a list, drawn in order by `<authstack-sign-in>`. There are five kinds of item:

| Item | Draws | Settings |
|---|---|---|
| `{ id, label }` | A button for a provider from the backend's `Providers`, such as `google` | `icon`: an image URL to use in place of the built-in icon, or `false` for none. `google`, `github` and `microsoft` come with an icon; for an id of your own, such as an OIDC provider's, set `icon` to show one |
| `{ type: 'divider' }` | A divider that affects only how the list looks. With a `label`, it holds the label | `label` |
| `{ id: 'magic-link' }` | An email form, instead of a button. Needs the magic link provider on the backend | `label`, `placeholder` and `submitLabel`. See [Providers](/docs/providers/#magic-link) |
| `{ id: 'sso' }` | **Sign in with SSO**: an address field whose domain picks the SAML provider, from the backend's settings or added in its admin area, and a submit that goes to its sign-in. Beside a `magic-link` item it starts as a button that opens its field, so the page asks for one address at a time | `label`, `placeholder` and `submitLabel`. See [Sign in with SSO](/docs/saml/#sign-in-with-sso) |
| `{ id: 'passkey' }` | A **Sign in with a passkey** button. With a `magic-link` item, the link's email field also offers passkeys in its autofill. Goes beside another item, since a person adds a passkey once signed in another way. Needs the passkey provider on the backend | `label` and `prfOutputHandler`. See [Passkey sign-in](/docs/passkeys/sign-in/) |

## Vite dev proxy

Proxy `/authstack` to the API as well as your own `/api`. Without it the refresh request is answered by Vite, and
the session never comes back on page load:

```ts
server: {
    proxy: {
        '/api': 'http://localhost:5047',
        '/authstack': 'http://localhost:5047',
    },
},
```

## In an app built with a framework

The components are custom elements, so they go wherever the app renders HTML
elements. What the package needs from the app is the same whatever builds
it. For React, Vue and Angular, tested code is on
[React, Vue and Angular](/docs/frontend/frameworks/).

- **Import each component for its effect**, once, where the app starts:
  `import '@authstackid/authstack-ui/sign-in';`. The import registers the
  element; see [Exports](/docs/frontend/reference/#the-component-imports).
- **Call `configure()` before the first render.** A component reads the
  configuration when it renders, and does not draw again when `configure()`
  runs later, so one that renders first keeps its "AuthStack.configure() has
  not been called." state.
- **Set `config` and `prfOutputHandler` as properties.** They take an
  object and a function, and have no attribute: `config` and
  `prfOutputHandler` on `<authstack-passkey-sign-in>`, and
  `prfOutputHandler` on `<authstack-passkey-register>`. Bind them as
  properties in your templates, or set them on the element from script,
  which React 18 needs. `no-redirect` and `label` are attributes.
- **Listen for the events on the element or above it.**
  `authstack-passkey-added` and `authstack-passkey-removed` bubble and are
  composed, so they also reach a listener outside a shadow root the element
  sits in.
- **Keep the router in step.** In `spa` mode the components change the
  address with `history.pushState` or `history.replaceState`, then fire
  `popstate` on `window`, which is the event a router listens for. See
  [Routing and redirects](/docs/frontend/routing/).
- **Read the session from `authManager`.** Its `change` event fires on every
  change of the session: re-render what depends on `isAuthenticated` and
  `user` there. `user` is a new object on every read, so compare
  `isAuthenticated` or the email, not the object.
- **In TypeScript**, each component import declares its tag in
  `HTMLElementTagNameMap`, so
  `document.querySelector('authstack-passkey-register')` is typed as
  `AuthStackPasskeyRegister`. The package declares the tags for the DOM
  only: a template syntax that checks element names needs a declaration of
  its own.

```ts
import { configure, authManager } from '@authstackid/authstack-ui';
import '@authstackid/authstack-ui/sign-in';
import '@authstackid/authstack-ui/passkey-register';

configure({ /* … */ });                            // before the app's first render
void authManager.refreshTokens().catch(() => {});

authManager.addEventListener('change', () => {
    // re-render what depends on authManager.isAuthenticated and authManager.user
});

const add = document.querySelector('authstack-passkey-register');
if (add) add.prfOutputHandler = async (output, credentialId) => { /* your own code */ };
```

## Lock when the user leaves

With `reauthOnResume: true`, AuthStack checks the session each time the page comes back to the foreground, such as a
phone app reopened or a tab switched back to. For an app that should not stay open for someone who walked away.

- A session that is still good is renewed, and nothing shows.
- A session that has expired is answered with the passkey prompt, if the last sign-in in this browser was by passkey.
  The prompt offers that passkey only, so on a shared device another person's passkey cannot unlock a page that is
  still showing the first person's data. If the person cancels it or it fails, or if they signed in another way, they
  go to `redirects.signedOut`, which is where your sign-in screen is.
- The unlock is a passkey sign-in like the one on the page, so the passkey
  item's `prfOutputHandler` is called with its output too, and an app that
  seals a key with PRF gets the key back. If that handler throws after the
  unlock completed, the page keeps its session.
- Only a session the backend refuses with a `401` from `/refresh` counts as
  expired. A phone that is offline, a backend that is down, or any other
  answer says nothing about the session, so it does not send the person to
  sign in.
- The check runs only while the page holds a session: one `refreshTokens()`
  restored, or a sign-in on the page. A page where nobody is signed in has
  nothing to lock, so on a multi-page site each page calls `refreshTokens()`
  for the check to run there.

How long a session lasts is the backend's `SessionIdleMinutes` and `SessionAbsoluteMinutes`, for every sign-in method.
For an app that locks after 5 minutes away, set `SessionIdleMinutes` to 5.

## The session

`authManager` holds the session and tells you when it changes. The components use it, and you can too, for anything
the components do not cover: whether the person is signed in, their claims, signing out, and your own authenticated
requests. It is documented on [authManager](/docs/frontend/auth-manager/).

`signOut()`, `getUser()` and the package's other functions are on
[Exports](/docs/frontend/reference/).

## Where the tokens live

The access token is held in memory only: never in `localStorage` or `sessionStorage`. The refresh token is an
HttpOnly cookie that script cannot read. With `UseAccessTokenCookie` the access token is a cookie as well, and
`authManager` has no token to show; set it on both sides or neither.

AuthStack keeps two other things in the browser's storage, and neither
grants access:

- In `localStorage`, under `authstack_passkey_sign_in`, the ID of the
  passkey the last sign-in in this browser used, while that sign-in was by
  passkey. It chooses which prompt a lost session opens, and the one passkey
  that prompt offers.
- In `sessionStorage`, under `authstack_reg_info`, a new user's email
  address and name, which `<authstack-callback>` leaves for
  `<authstack-register>`. The register page reads the entry once and removes
  it. The registration's state is never kept there.
