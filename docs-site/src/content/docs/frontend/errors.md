---
title: Errors
description: "Every error authstack-ui throws, in one place: configure(), the auth manager's calls, the passkey and PRF codes, and what each component shows for a failure."
---

## What each call throws

| Call | Throws or rejects with |
|---|---|
| `configure()` | A `TypeError`, at once, for a missing `baseUrl` or a `messages` map that is not flat; see [below](#configure) |
| `authManager.refreshTokens()` | A `RefreshError` when the backend refuses the session. An `Error` when the answer is not a session. The browser's own error when the request never reached the backend |
| `authManager.exchangeNonce()`, `register()`, `getRegistrationInfo()` | An `Error` whose message is the backend's, or a [`server.*` text](/docs/frontend/wording/#text-of-the-auth-managers-errors) when the backend sent none. From `getRegistrationInfo()`, also the [`register.not_found` or `register.refreshed` text](/docs/frontend/wording/#text-of-authstack-register) when there is no registration to finish, or the page was refreshed. The browser's own error when the request never arrived |
| `authManager.verifyMagicLink()` | A `MagicLinkError` when the backend refuses the link. An `Error` for a `2xx` answer that is not a sign-in. The browser's own error when the request never arrived |
| The passkey calls of `authManager` | A `PasskeyError`, or the browser's own error when the request never arrived. An error your `prfOutputHandler` throws comes through as it is |
| `createPrfCredential()`, `getPrfOutput()` | A `PasskeyError` |
| The `fetch` of `createAuthenticatedFetch()` | Nothing for a `401`: when the refresh fails too, it returns the original `401`. The browser's own error when the request never arrived |
| `authManager.logout()`, `signOut()`, `resolveLicenseStatus()`, `prfSupported()`, `authManager.ready` | Never reject |

The browser's own error for a request that never arrived is what `fetch`
rejects with, such as a `TypeError` with "Failed to fetch". It says nothing
about the session, so `refreshTokens()` leaves the state and the token as
they were.

## `configure()`

`configure()` throws a `TypeError` whose message names the setting, since a
page without TypeScript gets no compile error for a misspelled or missing
one:

| When | The message |
|---|---|
| `baseUrl` is missing or not a string | `AuthStack.configure: baseUrl is required. Give the route prefix the backend maps its AuthStack endpoints to, such as { baseUrl: "/authstack" }.` |
| `messages` is not an object | `AuthStack.configure: messages must be an object of wording by key, such as { link_expired: "This link has expired." }.` |
| A value in `messages` is not a string, such as a nested object | `AuthStack.configure: messages.<key> must be a string. The keys are flat, such as "callback.back", not nested objects.` |

## The error classes

All three are exported by name, and are on `window.AuthStack` in the
[script-tag build](/docs/frontend/script-tag/).

| Error | Thrown when | Carries |
|---|---|---|
| `RefreshError` | `refreshTokens()` is refused by the backend | `status`, the HTTP status. `401` means the session is gone: it expired, was revoked or locked, or its passkey was removed. Anything else is a fault that says nothing about the session |
| `MagicLinkError` | `verifyMagicLink()` is refused by the backend | `code`, the backend's error code, such as `link_expired` for a link that is spent, expired or unknown, or `user_locked`. `undefined` when the answer had none |
| `PasskeyError` | A passkey step fails, at the browser or at the backend | `code`; see [below](#passkeyerror-codes) |

Each has the text in `message`, and its own name in `name`.

```ts
import { authManager, RefreshError } from '@authstackid/authstack-ui';

try {
    await authManager.refreshTokens();
} catch (err) {
    if (err instanceof RefreshError && err.status === 401) {
        // really signed out: go to sign-in
    }
    // anything else: offline, or the backend is down; the person stays signed in
}
```

An `Error` with "The server sent an answer this page could not read. Check
that baseUrl points at AuthStack." means the answer was not AuthStack's
JSON, such as a development server's HTML page for a route it does not know.
From a passkey call it is a `PasskeyError` whose code is `passkey_failed`.
Check `baseUrl` and the [development
proxy](/docs/frontend/setup/#vite-dev-proxy). This note stays in English: it
is for you, not the person signing in.

## `PasskeyError` codes

The browser's outcomes, the same from every passkey call and from the PRF
functions:

| Code | When |
|---|---|
| `cancelled` | The person dismissed the prompt or it timed out. For `getPrfOutput()`, also a passkey that is gone from the device |
| `not_supported` | The browser has no passkeys, or does not support what was asked. `registerPasskey()` and `signInWithPasskey()` check before they call the backend, so no challenge is stored for a browser that can't finish |
| `security` | Passkeys are not available on this address, or the RP ID does not fit it |
| `already_registered` | The authenticator already holds a passkey for this account |
| `request_pending` | Another passkey prompt on the page is still open ("A request is already pending.") |
| `passkey_invalid` | The browser failed the ceremony for another reason |
| `wrong_passkey` | `signInWithPasskey({ credentialId })` was answered by another passkey. Nothing is signed in |
| `prf_unavailable` | The authenticator gave no PRF output, from `createPrfCredential()` or `getPrfOutput()` |

The backend's codes, which the passkey calls carry as the backend sent them:
`challenge_invalid`, `passkey_invalid`, `passkey_unknown`,
`sign_in_required`, `passkey_not_found`, `invalid_name` and `user_locked`,
among others. What each means is on [Passkey
sign-in](/docs/passkeys/sign-in/#when-it-fails) and on
[Endpoints](/docs/backend/endpoints/).

`passkey_failed` is the code when the backend answered with an error and no
code of its own, such as a `404` for a route that is not configured or a
proxy's `502`. It is also the code when a `2xx` answer was not a JSON
object, with the [note about `baseUrl`](#the-error-classes) as its message,
and when a sign-in's answer was not a completed sign-in, with the
[`server.incomplete`
text](/docs/frontend/wording/#text-of-the-auth-managers-errors).

## What the components show

The components catch their own errors and show them. Each text comes from a
key you can [replace](/docs/frontend/wording/), unless it is the backend's
own message.

| Component | It shows |
|---|---|
| `<authstack-callback>` | For a failure code, on the URL or in a refused magic link: the code's wording and a link back to sign in, with a retry of the same provider for `email_unverified_action_required`. For any other error: its message, in the error state. With no nonce or token in the URL: `callback.no_token` |
| `<authstack-register>` | A registration it can't load: the error's message, with a link back to sign in. A registration that fails on submit: the message under the form, which stays |
| `<authstack-sign-in>`, the magic link form | `invalid_email` and `magic_link.rate_limited` for those answers, and `magic_link.failed` for anything else, a request that never arrived included |
| `<authstack-sign-in>`, the Sign in with SSO form | `sso_not_found` and `invalid_email` for those answers, and `sso.failed` for anything else, a request that never arrived included |
| The passkey components | The key of the `PasskeyError`'s code, or `passkey.failed` for a code with no key and for any other error. `cancelled` shows nothing |
| `<authstack-device-manager>` | As the passkey components. After `passkey_not_found` it also reloads the list |

Before `configure()` has run, `<authstack-sign-in>`, `<authstack-callback>`
and `<authstack-register>` say "AuthStack.configure() has not been called."
in English, and `<authstack-admin-open>` draws nothing.
