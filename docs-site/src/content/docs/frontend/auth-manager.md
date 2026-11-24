---
title: authManager
description: "The authManager that holds the session in authstack-ui: its properties, methods and events, the authenticated fetch for your own API, and the errors it throws."
---

`authManager` is the one object that holds the session. The components use it, and you can too, for anything they do
not cover: whether the person is signed in, who they are, signing out, and calling your own API with their token.

```ts
import { authManager } from '@authstackid/authstack-ui';

authManager.addEventListener('change', () => {
    console.log(authManager.isAuthenticated, authManager.user);
});

await authManager.logout();
```

On a page loaded without a bundler it is `AuthStack.authManager`.

The package's other functions, such as `signOut()`, `getUser()` and
`redirectIfSignedIn()`, are on [Exports](/docs/frontend/reference/).

## Properties

| Property | Type | What it is |
|---|---|---|
| `status` | `'idle' \| 'pending' \| 'authenticated' \| 'error'` | `idle` before a session is known, including while a refresh is in flight; `pending` while a sign-in is being redeemed; `error` after a refresh the backend refused (no session, and the token is cleared) or a sign-in step that failed (`exchangeNonce`, `verifyMagicLink`), a network error included. A refresh that never reaches the backend, or whose answer is not a session, leaves `status` and the token as they were |
| `isAuthenticated` | `boolean` | `true` when `status` is `'authenticated'` |
| `user` | `AuthUser \| null` | The access token's claims: `sub`, `email`, `name`, and the token's own such as `exp`. `null` with no token or an expired one, and so always `null` in cookie mode, where the page holds no token: read `isAuthenticated` there. For display only, never for authorization |
| `accessToken` | `string \| null` | The raw access token. `null` in cookie mode |
| `accessTokenInCookie` | `boolean` | `true` when the backend keeps the access token in a cookie (`UseAccessTokenCookie`) |
| `error` | `string \| null` | The last error message |
| `state` | `Readonly<AuthState>` | A copy of `status`, `accessToken`, `accessTokenInCookie` and `error` together |
| `ready` | `Promise<void>` | Settles when the most recent `refreshTokens()` has. Never rejects. Await it on a page that has just loaded, before reading the user |
| `lastSignInWasPasskey` | `boolean` | A hint kept in `localStorage` that the last sign-in in this browser used a passkey. `false` when storage is blocked. It only chooses which prompt [locking on resume](/docs/frontend/setup/#lock-when-the-user-leaves) opens |
| `lastPasskeyCredentialId` | `string \| null` | The id of that passkey, kept with the hint, or `null`. [Locking on resume](/docs/frontend/setup/#lock-when-the-user-leaves) offers this passkey only, so another person's passkey on a shared device cannot unlock the page |
| `licenseStatus` | `'ok' \| 'unregistered' \| 'expired' \| undefined` | What the backend last reported; see [License](/docs/license/) |

```ts
void authManager.refreshTokens().catch(() => {});
await authManager.ready;           // after this, `user` and `isAuthenticated` are settled
if (!authManager.isAuthenticated) location.assign('/sign-in');
```

## Methods

### The session

| Method | What it does |
|---|---|
| `refreshTokens()` | Rotates the session through `POST /refresh` and loads the new access token. Rejects with a `RefreshError` when the backend refuses it, or with the browser's own error when the request never arrived, or with an `Error` when the answer is not a session (not JSON, or no token). In the last two cases the state and the token stay as they were, so a phone that went offline stays signed in. Call it once when the app loads. One refresh runs at a time: a call made while one is in flight gets its result, so four requests that all get a `401` cost one `POST /refresh`. A call made after the state has changed, by a sign-out or a sign-in, starts a refresh of its own instead. A refresh whose answer arrives after such a change is dropped, and its call resolves without changing the state |
| `logout()` | Revokes the session through `POST /logout`, and clears the local state whatever the server answers. A refresh in flight settles first, and is aborted if it takes more than 5 seconds, so the sign-out carries the cookie that refresh set and ends the session it made. Its answer is dropped, so it cannot sign the person in again |
| `clearAuth()` | Clears the local state without calling the server |
| `setTokens({ accessToken })` | Sets the access token yourself, for an app that gets one some other way |
| `restoreSession({ accessToken })` | Restores an access token you kept. Keep the token in memory only, never in storage a script can read; a multi-page app calls `refreshTokens()` on each page instead |
| `configure(baseUrl)` | Sets the base URL, given as a string or as `{ baseUrl }`. `configure()` from the package does it for you |

### Sign-in steps the components perform

You rarely call these: `<authstack-callback>` and `<authstack-register>` do.

| Method | What it does |
|---|---|
| `exchangeNonce(nonce)` | Redeems the one-time nonce from the callback URL's fragment through `POST /exchange`, with the nonce in the body. Returns `{ status: 'ok' }`, or `{ status: 'registration_required', info, state }` for a new user. Throws on a failure, and `status` is then `error`, never left at `pending`. An answer that is not a completed sign-in, such as a `200` with no token, is a failure too |
| `takeRedirectUrl()` | The `redirectUrl` a sign-in hook chose for the sign-in that just completed, or `undefined`. It is read once. The components use it to navigate after a sign-in, but only a path on the app or a URL on the page's own origin; an app that navigates itself should check it the same way. The rule, and a function that applies it, are on [Where a sign-in lands](/docs/frontend/routing/#where-a-sign-in-lands) |
| `verifyMagicLink(token)` | Signs in with the token from a magic link's URL fragment through `POST /magic-link/verify`, with the token in the body. Throws a `MagicLinkError`, whose `code` is the backend's (`link_expired`, `user_locked`), when the link is refused, and a plain `Error` for a `2xx` answer that is not a completed sign-in (not JSON, or no token); `status` is `error` either way |
| `getRegistrationInfo(state)` | The email and name for a pending registration. They are given only once, so a reloaded registration page throws and asks the person to sign in again |
| `register(state, name)` | Confirms a new user through `POST /register` and signs them in |

### Passkeys

| Method | What it does |
|---|---|
| `requestPasskeyCode(email)` | Emails the 6-digit code that proves an address for passkey sign-up |
| `registerPasskey(proof?, options?)` | Registers a passkey on this device. With `{ email, code }` it signs the person in; with nothing it adds the passkey to the signed-in user. Returns `'signed-in'` or `'added'`. `options.prfOutputHandler` receives the passkey's PRF output |
| `signInWithPasskey(options?)` | Signs in with a passkey. `options.conditional` waits in the background for the autofill, and `options.signal` aborts it. `options.prfOutputHandler` receives the PRF output. `options.credentialId` offers that passkey only and refuses another before the sign-in completes, with a `PasskeyError` whose code is `wrong_passkey`. A `passkey_unknown` answer also tells the browser that passkey is unknown, so it stops offering it |
| `listPasskeys()` | The signed-in person's passkeys, as `{ credentialId, name, createdAt, lastUsedAt }`, oldest first. Where the browser has the WebAuthn signal API, it also tells the browser which passkeys the backend holds, so one that was removed stops being offered |
| `renamePasskey(credentialId, name)` | Renames one. 1 to 64 characters. Returns the passkey |
| `removePasskey(credentialId)` | Removes one, and the sessions it signed in. Tells the browser again, from a fresh read of the list |

These throw `PasskeyError`. See [Passkey sign-in](/docs/passkeys/sign-in/) and [Manage passkeys](/docs/passkeys/manage/).
`passkeysSupported()` and `conditionalMediationSupported()`, both exported, say whether this browser can use passkeys
and offer them in autofill.

The calls made as the signed-in person, `registerPasskey()` without a proof,
`listPasskeys()`, `renamePasskey()` and `removePasskey()`, renew an access
token that expired while the page sat open: on a `401` they refresh the
session once and send the request again.

### The license

`resolveLicenseStatus()` returns the status the backend reports, asking `GET /providers` when no response has reported
it yet. It never rejects: an unreachable backend resolves `undefined`.

## Events

`authManager` is an `EventTarget`.

| Event | Fires | Use it for |
|---|---|---|
| `change` | Whenever the session state changes: a sign-in, a refresh, a sign-out | Re-rendering your UI |
| `license` | When the reported license status changes | Rarely; the sign-in component listens to it |

## Calling your API

`createAuthenticatedFetch()` returns a `fetch` that adds the access token as a `Bearer` header and, on a `401`,
refreshes the session once and retries. Use it in place of `fetch` for your own authenticated calls. It takes a
`Request` as well as a URL: the request's headers are kept and its body is replayed on the retry. In cookie mode it
sends `credentials: 'include'` unless you pass `credentials` in the second argument, or the `Request` was built with
a `credentials` value other than the default `same-origin` (a `Request` cannot say whether `same-origin` was chosen
or just not set):

```ts
import { createAuthenticatedFetch } from '@authstackid/authstack-ui';

const apiFetch = createAuthenticatedFetch();
const res = await apiFetch('/api/me');
```

If the refresh fails too, you get the original `401` back, so handle it as "send the person to sign in". It takes an
optional `AuthManager` to use instead of the shared one.

## Errors

| Error | Thrown when | Carries |
|---|---|---|
| `RefreshError` | `refreshTokens()` is refused by the backend | `status`, the HTTP status. `401` means the session is gone (expired, revoked, locked, or its passkey was removed); anything else is a fault that says nothing about the session |
| `MagicLinkError` | `verifyMagicLink()` is refused by the backend. A `2xx` answer that is not a sign-in throws a plain `Error` instead | `code`, the backend's error code (`link_expired`, `user_locked`), when the answer had one |
| `PasskeyError` | A passkey step fails | `code`, one of the backend's passkey codes or `cancelled`, `already_registered`, `not_supported`, `security`, `request_pending`, `passkey_invalid`, `prf_unavailable`, `wrong_passkey` (a sign-in limited to one passkey with `credentialId` was answered by another), or `passkey_failed` when the backend answered with an error and no code |

```ts
try {
    await authManager.refreshTokens();
} catch (err) {
    if (err instanceof RefreshError && err.status === 401) {
        // really signed out: go to sign-in
    }
}
```

Every error, with each code and what the components show for it, is on
[Errors](/docs/frontend/errors/).

## Types

`AuthUser`, `AuthState`, `TokenPair`, `RegistrationInfo`, `ExchangeResult`,
`LicenseStatus`, `PasskeyRegistration` and `PasskeyDevice` are exported as
types from the package. Every exported type, with its shape, is on
[Exports](/docs/frontend/reference/#types).
