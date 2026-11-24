---
title: Without a bundler
description: "Load the AuthStack components with one script tag: the browser build's file, what it puts on window.AuthStack, and where configure() goes on the page."
---

## The browser build

For a page without a bundler, the package has a browser build: one script,
`dist/umd/authstack-ui.js`, with its source map, `authstack-ui.js.map`,
beside it. Copy it from `node_modules/@authstackid/authstack-ui/dist/umd/`
to where your pages are served from.

- **It holds Lit.** The page needs no other script and no `lit` package.
- **It is minified.** The source map lets the browser's developer tools show
  the source.
- **It registers all seven elements** as it runs: `<authstack-sign-in>`,
  `<authstack-callback>`, `<authstack-register>`,
  `<authstack-passkey-sign-in>`, `<authstack-passkey-register>`,
  `<authstack-device-manager>` and `<authstack-admin-open>`.
- **It puts `window.AuthStack` on the page**, with the package's functions
  and classes. If the page has a `window.AuthStack` already, from a second
  copy of the script or another library, it keeps that one and logs a
  warning in the console.

## The order on the page

`configure()` has to run before an element renders. The elements already in
the page render as soon as the script registers them, and a component that
rendered before `configure()` stays as it was: `<authstack-sign-in>` says
"AuthStack.configure() has not been called." and does not draw again. So put
the script first, the `configure()` call right after it, and the elements
after both:

```html
<body>
    <script src="/js/authstack-ui.js"></script>
    <script>
        AuthStack.configure({
            baseUrl: '/authstack',
            mode: 'mpa',
            redirects: { signedIn: '/', register: '/register.html', registered: '/', signedOut: '/sign-in.html' },
            signInItems: [{ id: 'github', label: 'Continue with GitHub' }],
        });
        AuthStack.authManager.refreshTokens().catch(() => {});
    </script>

    <authstack-sign-in></authstack-sign-in>
</body>
```

Each page of a site without a client-side router is a page load, so `mode:
'mpa'` fits, and each page calls `refreshTokens()` to turn the session
cookie back into an access token. See [Routing and
redirects](/docs/frontend/routing/).

## `window.AuthStack`

`window.AuthStack` has the package's functions and classes, so a page
without a bundler reads from it what other pages import. The components are
not on it: the script registers them as elements. It is the same object the
main import exports as `AuthStack`.

| Name | What it is |
|---|---|
| `configure`, `getConfig` | Set up the package, and read the configuration back |
| `getUser`, `redirectIfSignedIn`, `signOut` | The signed-in person's claims, sending on a person who is signed in, and signing out |
| `authManager`, `AuthManager` | The session, and its class; see [authManager](/docs/frontend/auth-manager/) |
| `createAuthenticatedFetch` | A `fetch` for your own API that sends the access token |
| `RefreshError`, `MagicLinkError`, `PasskeyError` | The errors `authManager` throws; see [Errors](/docs/frontend/errors/) |
| `passkeysSupported`, `conditionalMediationSupported` | Whether this browser can use passkeys, and offer them in autofill |
| `prfSupported`, `createPrfCredential`, `getPrfOutput` | The functions of [Unlock with a passkey](/docs/frontend/prf/) |

Each is described on [Exports](/docs/frontend/reference/).

```js
AuthStack.authManager.addEventListener('change', () => {
    document.body.classList.toggle('signed-in', AuthStack.authManager.isAuthenticated);
});
```
