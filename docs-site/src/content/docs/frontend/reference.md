---
title: Exports
description: "Everything @authstackid/authstack-ui exports: the main import's functions, classes and types, each component's import path and class, and window.AuthStack."
---

## The main import

`@authstackid/authstack-ui` has the functions, classes and types. It
registers no element: each component has an import of its own,
[below](#the-component-imports).

```ts
import { configure, authManager, createAuthenticatedFetch } from '@authstackid/authstack-ui';
```

### Functions

| Function | What it does |
|---|---|
| `configure(config)` | Sets up the components and `authManager`. Call it once, when the app starts; see [Frontend setup](/docs/frontend/setup/) |
| `getConfig()` | The configuration `configure()` was given, with `baseUrl` trimmed of a trailing slash and `mode` filled in, or `null` before `configure()` |
| `getUser()` | The same as `authManager.user`: the access token's claims, for display, or `null` |
| `redirectIfSignedIn()` | Sends a person who is signed in to `redirects.signedIn`, replacing the history entry. Does nothing before `configure()` or when nobody is signed in |
| `signOut()` | Calls `authManager.logout()`, then goes to `redirects.signedOut`, `/` if it is not set, with a new history entry |
| `createAuthenticatedFetch(manager?)` | A `fetch` that sends the access token and renews it once on a `401`; see [authManager](/docs/frontend/auth-manager/#calling-your-api) |
| `passkeysSupported()` | Whether this browser can use passkeys |
| `conditionalMediationSupported()` | A promise of whether this browser can offer passkeys in the autofill of a field |
| `prfSupported()`, `createPrfCredential()`, `getPrfOutput()` | The PRF functions; see [Unlock with a passkey](/docs/frontend/prf/) |

`redirectIfSignedIn()` reads the session as it is when it is called, which
is not known on a page that has just loaded until its refresh has settled.
Call it after `authManager.ready`, as `<authstack-sign-in>` does:

```ts
void authManager.refreshTokens().catch(() => {});
await authManager.ready;
redirectIfSignedIn();
```

It reads `isAuthenticated`, not the user, so it works in cookie mode too.

### Objects and classes

| Name | What it is |
|---|---|
| `authManager` | The one object that holds the session; see [authManager](/docs/frontend/auth-manager/) |
| `AuthManager` | Its class. `createAuthenticatedFetch()` takes an instance in place of the shared `authManager` |
| `AuthStack` | Every function and class above on one object: `AuthStack.configure(…)`, `AuthStack.authManager`. It is the object the [script-tag build](/docs/frontend/script-tag/) puts on `window.AuthStack` |
| `RefreshError`, `MagicLinkError`, `PasskeyError` | The errors `authManager` and the PRF functions throw; see [Errors](/docs/frontend/errors/) |

### Types

| Type | What it is |
|---|---|
| `AuthStackConfig` | The argument of `configure()` |
| `ProviderConfig` | A provider item of `signInItems`: `{ id, label, icon? }` |
| `MagicLinkConfig` | The magic link item: `{ id: 'magic-link', label?, placeholder?, submitLabel? }` |
| `PasskeyConfig` | The passkey item, and the `config` property of `<authstack-passkey-sign-in>`: `{ id: 'passkey', label?, emailLabel?, placeholder?, continueLabel?, prfOutputHandler? }` |
| `Messages`, `MessageKey` | The `messages` option, and its keys; see [Change the wording](/docs/frontend/wording/) |
| `AuthUser` | The claims of `authManager.user`: `sub`, `email?`, `name?`, and any other claim |
| `AuthState` | `{ status, accessToken, accessTokenInCookie, error }`, as `authManager.state` holds them |
| `TokenPair` | `{ accessToken }`, the argument of `setTokens()` |
| `RegistrationInfo` | `{ email, name? }` of a pending registration |
| `ExchangeResult` | What `exchangeNonce()` resolves with: `{ status: 'ok' }`, or `{ status: 'registration_required', info, state }` |
| `LicenseStatus` | `'ok'`, `'unregistered'` or `'expired'` |
| `PasskeyRegistration` | What `registerPasskey()` resolves with: `'signed-in'` or `'added'` |
| `PasskeyDevice` | One passkey of the list: `{ credentialId, name, createdAt, lastUsedAt }` |
| `PrfCredential` | What `createPrfCredential()` resolves with: `{ credentialId, output }` |
| `PrfUser` | The `user` argument of `createPrfCredential()`: `{ id, name, displayName }` |
| `PrfOptions` | The `options` of the PRF functions: `{ rpId? }` |
| `PrfOutputHandler` | A `prfOutputHandler` function: `(output, credentialId) => void \| Promise<void>` |

## The component imports

Each path registers its element and exports the element's class. Import it
for its effect: TypeScript can drop an import whose names are used only as
types, and the element is then never registered.

| Import | Registers | Exports |
|---|---|---|
| `@authstackid/authstack-ui/sign-in` | `<authstack-sign-in>`, and the `<authstack-passkey-sign-in>` it draws for a `passkey` item | `AuthStackSignIn` |
| `@authstackid/authstack-ui/callback` | `<authstack-callback>` | `AuthStackCallback` |
| `@authstackid/authstack-ui/register` | `<authstack-register>` | `AuthStackRegister` |
| `@authstackid/authstack-ui/passkey-sign-in` | `<authstack-passkey-sign-in>` | `AuthStackPasskeySignIn` |
| `@authstackid/authstack-ui/passkey-register` | `<authstack-passkey-register>` | `AuthStackPasskeyRegister` |
| `@authstackid/authstack-ui/device-manager` | `<authstack-device-manager>` | `AuthStackDeviceManager` |
| `@authstackid/authstack-ui/admin-open` | `<authstack-admin-open>` | `AuthStackAdminOpen` |

Each also declares its tag in `HTMLElementTagNameMap`, so
`document.querySelector('authstack-sign-in')` is typed as `AuthStackSignIn`.
The attributes, properties and events of each element are on
[Components](/docs/frontend/components/).

## `window.AuthStack`

The [script-tag build](/docs/frontend/script-tag/) registers every element
and puts the `AuthStack` object on `window`. It has the functions and
classes of the main import, not the types.
