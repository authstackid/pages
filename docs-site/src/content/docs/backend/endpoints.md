---
title: Endpoints
description: "Every route AuthStack mounts under its prefix, what each takes and returns, and the error codes the backend answers with and the callback redirects with."
---

`MapOAuthRoutes(prefix)` mounts these routes under the prefix, `authstack` if you leave it out. The frontend components
call them for you; this page is for when you call them yourself, write your own frontend or run behind a gateway. The
contract in full is `spec/openapi.yaml` in the AuthStack repository.

Some routes exist only when what they need is configured: the passkey routes with a `passkey` entry under
`Providers`, `/passkey/register/code` and the magic link routes with a `magic-link` entry, `/oauth/ext-connect` with
`Flows` set to `Extension`, and `/admin` with `AddAdmin`.

## Routes

### Sign-in with a provider

| Method | Path | What it does |
|---|---|---|
| GET | `/providers` | Lists the configured providers as `[{ "id": "github", "type": "oauth" }]`. `type` is `oauth`, `oidc`, `magic-link` or `passkey`. Public |
| GET | `/oauth/login?provider=` | Redirects to the provider. A missing or unknown `provider` answers `400` with a `message` |
| GET | `/oauth/callback` | The provider's return address. Always answers with a redirect to the frontend: `/auth/callback?nonce=…` when it worked, `?error=<code>` when it did not. A sign-in an extension started goes to the extension's redirect URI instead, unless its state token can't be read. Never a body |
| GET | `/oauth/ext-connect?provider=&state=&redirect_uri=` | Starts a sign-in for a browser extension, when `Flows` includes `Extension`. `state` is the S256 challenge of the extension's PKCE verifier, 43 base64url characters, and `redirect_uri` one of `ExtensionRedirectUris`, exactly. The callback then redirects to `redirect_uri` with `?nonce=` or `?error=<code>`, except `token_invalid`: a state token it can't read names no redirect URI, so that one goes to the frontend. A `state` or `redirect_uri` that doesn't fit answers `400` with `validation_error`, and an unknown provider `400` with `provider_unknown`. See [Browser extensions](/docs/concepts/auth-flow/#browser-extensions) |
| GET | `/exchange?state=` | Redeems the nonce, once, for the result below. An extension adds `&verifier=`, the PKCE verifier it started with |
| POST | `/register` | Confirms a new user. Body `{ "state": "…", "name": "…" }`; answers like a sign-in |

`/exchange` answers `200` with a `status`:

| `status` | Meaning | Also in the body |
|---|---|---|
| `ok` | Signed in. The refresh cookie is set, and the nonce is spent | `accessToken`, or `accessTokenInCookie: true` when the token is a cookie; `redirectUrl` when a hook chose one |
| `registration_required` | A new user | `email` and `name` to prefill the form, on the first call only; later calls carry the status alone. The nonce stays valid until `/register` |

An unknown or expired nonce answers `404` with `token_invalid`, and so does an extension's nonce without its verifier
or with a wrong one. That leaves the nonce for the extension. `/register` answers `400` with `token_invalid` when
the state is missing or gone, `400` with `validation_error` when `name` is empty, `409` with `registration_conflict`
when the address gained an account meanwhile, and `403` with `user_locked`.

### Magic link

| Method | Path | What it does |
|---|---|---|
| POST | `/magic-link/send` | Body `{ "email": "…" }`. Emails a single-use link. Answers `200` the same whether or not the address has an account; `400` with `invalid_email` when it is not an address; `429` `rate_limited` once the address has had its links for the window (3 per 10 minutes by default) |
| GET | `/magic-link/verify?token=` | Opens a link. Consumes the token and redirects to `/auth/callback?nonce=…`. A token that is missing answers `400` with `token_invalid`; one that is spent or expired redirects with `?error=link_expired`; a locked user with `?error=user_locked` |

### Sessions

| Method | Path | What it does |
|---|---|---|
| POST | `/refresh` | Rotates the session from the refresh cookie and answers `{ "accessToken": "…" }`, or `{ "accessTokenInCookie": true }`. A session that is gone, expired, replaced past the grace period, locked or whose passkey was removed answers `401` with no body |
| POST | `/logout` | Revokes the session and clears the cookie |

### Passkeys

All of these answer failures with a body, `{ "error": "<code>", "message": "…" }`, since the frontend calls them with
`fetch`. The steps they make up are on [Passkey sign-in](/docs/passkeys/sign-in/).

| Method | Path | Takes | Answers |
|---|---|---|---|
| POST | `/passkey/register/code` | `{ "email" }` | `200` always, once the address is valid. `429` `rate_limited` once the address has had its codes for the window (3 per hour by default) |
| POST | `/passkey/register/begin` | `{ "email", "code" }` for a sign-up, or nothing for a signed-in user | `{ "challengeId", "options" }`: the options for `navigator.credentials.create()` |
| POST | `/passkey/register/complete` | `{ "challengeId", "credential" }` | `200` with tokens for a sign-up, `204` when added to a signed-in user |
| POST | `/passkey/login/begin` | nothing | `{ "challengeId", "options" }` for `navigator.credentials.get()`. The same for everyone |
| POST | `/passkey/login/complete` | `{ "challengeId", "credential" }` | `200` with tokens |
| GET | `/passkey/devices` | the signed-in user | `{ "devices": [{ "credentialId", "name", "createdAt", "lastUsedAt" }] }`, oldest first |
| PATCH | `/passkey/devices/{credentialId}` | `{ "name" }`, 1 to 64 characters | The renamed device |
| DELETE | `/passkey/devices/{credentialId}` | nothing | `204`. Also deletes the sessions that passkey signed in |

Binary fields in the options and the credentials, such as the challenge, the user id and credential ids, are base64url
strings. The options are valid for 5 minutes by default (`ChallengeTtlMinutes`). A challenge and a code each work once.

The signed-in user for `register/begin` without a code, and for the devices routes, is named by the access token: the
`Authorization: Bearer` header, or the access-token cookie in cookie mode.

## Error codes

A failed passkey call answers `{ "error", "message" }`. A failed callback redirects with `?error=<code>`, to the
frontend, or to the extension's redirect URI for a sign-in an extension started (all but `token_invalid`), and the
code is turned into wording there. The `message` is for logs: do not show it.

| Code | Status | Where | Meaning |
|---|---|---|---|
| `token_invalid` | 400, 404 | `/exchange`, `/register`, magic link verify | The nonce or state is missing, malformed, expired or not ours, or an extension's nonce came without its verifier or with a wrong one. In the callback redirect: the `state` token failed the same way |
| `state_replayed` | redirect | callback | A valid `state` token used twice |
| `csrf_missing`, `csrf_invalid` | redirect | callback | The cookie that ties the callback to the browser that began the sign-in was absent or did not match |
| `provider_unknown` | 400, redirect | `/oauth/ext-connect`, callback | The provider is not registered. In the callback redirect: the `state` token named one |
| `provider_error` | redirect | callback | The code exchange failed |
| `email_unverified` | redirect | callback | The provider could not prove the address. Terminal for that provider |
| `email_unverified_action_required` | redirect | callback | The same, and the person can fix it on their own account |
| `link_expired` | redirect | magic link verify | The link was spent or has expired |
| `user_locked` | 403, redirect | every sign-in, the passkey routes, `/register` | The user is locked |
| `invalid_email` | 400 | `/magic-link/send`, `/passkey/register/code` | Not an email address |
| `validation_error` | 400 | `/register`, `/oauth/ext-connect` | The name is empty; or `state` is not an S256 challenge, or `redirect_uri` is not one of `ExtensionRedirectUris` |
| `registration_conflict` | 409 | `/register`, `/passkey/register/complete` | The address gained another account meanwhile. Start again |
| `rate_limited` | 429 | `/magic-link/send`, `/passkey/register/code` | Too many emails for this address in the window. The same answer for every address |
| `code_invalid` | 400 | `/passkey/register/begin` | The email code was wrong, expired, used, or void after 5 wrong tries. One code for all four |
| `challenge_invalid` | 400 | passkey `complete` | The challenge is unknown, expired, used, or for the other ceremony. Start again |
| `passkey_invalid` | 401 | passkey `complete` | The authenticator's response did not verify, including a signature counter that went backwards |
| `passkey_unknown` | 401 | `/passkey/login/complete` | The passkey is not registered here, usually one removed on the server but still on the device |
| `sign_in_required` | 401 | passkey routes | A route that needs a signed-in user had none |
| `passkey_not_found` | 404 | the devices routes | No such passkey, or it belongs to another user. One code for both |
| `invalid_name` | 400 | rename | The name is empty, over 64 characters or has a control character |

`link_expired` has no wording of its own in `<authstack-callback>` yet, so it shows the same message as
`provider_error`.

The constants are in `AuthStackErrorCodes` in the `AuthStackId.AuthStack.Endpoints` namespace.
