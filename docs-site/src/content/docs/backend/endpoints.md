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
| GET | `/providers` | Lists the providers a sign-in can use as `[{ "id": "github", "type": "oauth" }]`: the configured providers the library could build, and any you registered yourself. An entry the library could not build a provider for is not listed. `type` is `oauth`, `oidc`, `magic-link` or `passkey`. Public |
| GET | `/oauth/login?provider=` | Redirects to the provider. Reached by a navigation, so a request it can't serve redirects to the frontend's callback route too: `?error=validation_error` without a `provider`, `?error=provider_unknown` for one that isn't configured, and `?error=provider_error` when the provider can't be reached to start the sign-in |
| GET | `/oauth/callback` | The provider's return address. Always answers with a redirect to the frontend's callback route (`FrontendCallbackPath`, `/auth/callback` by default): the nonce in the URL fragment (`#nonce=…`) when it worked, `?error=<code>` when it did not, a sign-in cancelled at the provider included (`provider_denied`). A sign-in an extension started goes to the extension's redirect URI instead, unless its state token can't be read. Never a body |
| GET | `/oauth/ext-connect?provider=&state=&redirect_uri=` | Starts a sign-in for a browser extension, when `Flows` includes `Extension`. `state` is the S256 challenge of the extension's PKCE verifier, 43 base64url characters, and `redirect_uri` one of `ExtensionRedirectUris`, exactly. The callback then redirects to `redirect_uri` with `?nonce=` or `?error=<code>`, except `token_invalid`: a state token it can't read names no redirect URI, so that one goes to the frontend. A `state` or `redirect_uri` that doesn't fit answers `400` with `validation_error`, and an unknown provider `400` with `provider_unknown`. A provider that can't be reached to start the sign-in redirects to `redirect_uri` with `?error=provider_error`. See [Browser extensions](/docs/concepts/auth-flow/#browser-extensions) |
| POST | `/exchange` | Redeems the nonce, once, for the result below. Body `{ "state": "…", "verifier": "…" }`: `verifier` is for an extension, the PKCE verifier it started with. Without `state` it answers `400` with `validation_error`. The nonce is in the body, never a query string |
| POST | `/register` | Confirms a new user, once, from the browser that signed in: the request carries the registration cookie `/oauth/callback` set. Body `{ "state": "…", "name": "…" }`, with a name of at most 256 characters: a longer one answers `400` `validation_error` and leaves the registration open. The callback cuts a provider's name for the person to 256 characters too. Answers like a sign-in |

`/exchange` answers `200` with a `status`:

| `status` | Meaning | Also in the body |
|---|---|---|
| `ok` | Signed in. The refresh cookie is set, and the nonce is spent | `accessToken`, or `accessTokenInCookie: true` when the token is a cookie; `redirectUrl` when a hook chose one |
| `registration_required` | A new user | `email` and `name` to prefill the form, on the first call only; later calls carry the status alone. The nonce stays valid until `/register`, for the browser that signed in. Both answers are sent with `Cache-Control: no-store` |

An unknown, expired or already redeemed nonce answers `404` with `token_invalid`, and so does an extension's nonce
without its verifier or with a wrong one. That leaves the nonce for the extension. Two requests with the same nonce at
the same moment get one sign-in and one `404`.

A new person's registration is tied to the browser that signed in. `/oauth/callback` sets the registration cookie
(`RegistrationCookieName`, HttpOnly, as long as the registration lasts, 10 minutes), and `/exchange` and `/register`
find the registration only with that cookie. The nonce travels in a URL fragment, which can leak: an analytics script
on the callback page, a screen share, a link pasted into a chat. From any other browser the nonce gets the same `404`
at `/exchange` as an unknown one, and `/register` answers `400` with `token_invalid`. Neither uses the registration up, so the person it belongs to can still finish. The
frontend sends the cookie with `credentials: 'include'`, as it does for the refresh cookie. Two registrations
started in one browser within the 10 minutes share the cookie, so the second replaces the first.

A nonce whose user was locked or removed, or whose session ended, after the callback and before the exchange gets the
same `404`, and the nonce is spent.

`/register` takes its `state` once as well. Two confirmations of one state at the same moment, such as a double click,
get one sign-in and one `400` with `token_invalid`. It answers `400` with `token_invalid` when the state is missing,
gone or already used, `400` with `validation_error` when `name` is empty, and `403` with `user_locked` for a locked
user. When the address gained an account since the callback, the person is signed in to that one, and `409` with
`registration_conflict` is for another sign-up making the account at the same moment. Once the name is accepted the
state is spent whatever the answer, so after a `409` or a `403` the person starts again from the sign-in.

### Magic link

| Method | Path | What it does |
|---|---|---|
| POST | `/magic-link/send` | Body `{ "email": "…" }`. Emails a single-use link. Answers `200` the same whether or not the address has an account; `400` with `invalid_email` when it is not an address on its own, which a display name around it (`Ada <ada@example.com>`) or more than 254 characters is not; `429` `rate_limited` once the address has had its links for the window (3 per 10 minutes by default) |
| POST | `/magic-link/verify` | Body `{ "token": "…" }`, the token from the link's URL fragment. Consumes the token and answers as a completed `/exchange` does: the refresh cookie is set, and the body has `status: "ok"` with `accessToken` or `accessTokenInCookie: true`, and `redirectUrl` when a hook chose one. `404` with `link_expired` for a link that is spent, expired or unknown, `400` with `validation_error` without a token, `403` with `user_locked` for a locked user |

The link in the email opens the frontend's callback route with the token in the URL fragment, `{FrontendUrl}/auth/callback#token=…`, and `<authstack-callback>` posts it. A fragment is never sent to a server, so no request log holds the token, and a mail scanner that opens the link without running script does not use it up.

### Sessions

| Method | Path | What it does |
|---|---|---|
| POST | `/refresh` | Rotates the session from the refresh cookie and answers `{ "accessToken": "…" }`, or `{ "accessTokenInCookie": true }`. No request body: the cookie is the only credential. When there is no session to refresh it answers `401`, and the code says why: `sign_in_required` for no cookie or a session that is gone or expired, `session_revoked` for one replayed past the grace period or whose passkey was removed, `user_locked` for a locked user. Two requests with the same cookie within the grace period, such as two tabs, both succeed and end on the same new session |
| POST | `/logout` | Revokes the session and clears the cookie. No request body. A cookie from before a rotation ends the session that replaced it too, so a tab that never received its refresh still signs the person out. Answers `204` whether or not there was a session |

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
| GET | `/passkey/devices` | the signed-in user | `{ "devices": [{ "credentialId", "name", "createdAt", "lastUsedAt" }], "rpId", "userId" }`, oldest first |
| PATCH | `/passkey/devices/{credentialId}` | `{ "name" }`, 1 to 64 characters | The renamed device |
| DELETE | `/passkey/devices/{credentialId}` | nothing | `204`. Also deletes the sessions that passkey signed in |

Binary fields in the options and the credentials, such as the challenge, the user id and credential ids, are base64url
strings. The options are valid for 5 minutes by default (`ChallengeTtlMinutes`). A challenge and a code each work once.

The signed-in user for `register/begin` without a code, and for the devices routes, is named by the access token: the
`Authorization: Bearer` header, or the access-token cookie in cookie mode.

`rpId` and `userId`, next to the list, are what a browser needs to be told which passkeys the server still holds
(`PublicKeyCredential.signalAllAcceptedCredentials()`). `rpId` is the configured relying party ID. `userId` is the user
handle, base64url: the exact bytes `register/begin` sends as `user.id`. It is the same for every passkey of the user, and
both come with an empty list too. authstack-ui skips the signal when a backend from before sends neither.

## Error codes

Every failure a `fetch` gets from the routes on this page answers `{ "error", "message" }`. The routes a browser
navigates to, `/oauth/login` and `/oauth/callback`, redirect with `?error=<code>` instead, to the
frontend's callback route, where the code is turned into wording. A sign-in an extension started is sent to the
extension's redirect URI instead: by the callback for every code but `token_invalid`, and by `/oauth/ext-connect` for
`provider_error`. The `message` is for logs: do not show it.

| Code | Status | Where | Meaning |
|---|---|---|---|
| `token_invalid` | 400, 404, redirect | `/exchange`, `/register`, callback | The nonce or state is unknown, malformed, expired or not ours, or `/register`'s state is missing or already used, or an extension's nonce came without its verifier or with a wrong one, or the nonce was already redeemed, or its user was locked or removed, or its session ended, between the callback and `/exchange`. In the callback redirect: the `state` token failed the same way |
| `state_replayed` | redirect | callback | A valid `state` token used twice |
| `csrf_missing`, `csrf_invalid` | redirect | callback | The cookie that ties the callback to the browser that began the sign-in was absent or did not match |
| `provider_unknown` | 400, redirect | `/oauth/ext-connect`, `/oauth/login`, callback | The provider is not registered. In the callback redirect: the `state` token named one |
| `provider_error` | redirect | callback, `/oauth/login`, `/oauth/ext-connect` | The code exchange failed, or the provider came back with an error other than `access_denied`, or with no code. From `/oauth/login` and `/oauth/ext-connect`: the provider could not be reached to start the sign-in, such as an OpenID Connect provider whose discovery document could not be fetched |
| `provider_denied` | redirect | callback | The provider came back with `access_denied`: the person cancelled there, or the provider refused |
| `email_unverified` | redirect | callback | The provider could not prove the address. Terminal for that provider |
| `email_unverified_action_required` | redirect | callback | The same, and the person can fix it on their own account |
| `link_expired` | 404 | `/magic-link/verify` | The link was spent, has expired, or is unknown |
| `user_locked` | 401, 403, redirect | every sign-in, the passkey routes, `/register`, `/refresh` | The user is locked. `/refresh` answers `401`, and deletes the user's sessions |
| `invalid_email` | 400 | `/magic-link/send`, `/passkey/register/code` | Not an email address, or not one on its own: a display name around it (`Ada <ada@example.com>`), or more than 254 characters |
| `validation_error` | 400, redirect | `/register`, `/oauth/ext-connect`, `/exchange`, `/magic-link/verify`, `/oauth/login` | The name is empty or longer than 256 characters; or `state` is not an S256 challenge, or `redirect_uri` is not one of `ExtensionRedirectUris`; or `/exchange` had no `state`, `/magic-link/verify` no `token`, or `/oauth/login` no `provider` |
| `registration_conflict` | 409 | `/register`, `/passkey/register/complete` | At `/register`, another sign-up made the account for the address at the same moment. At a passkey sign-up, the address gained another account since the options were issued. Start again |
| `rate_limited` | 429 | `/magic-link/send`, `/passkey/register/code` | Too many emails for this address in the window. The same answer for every address |
| `code_invalid` | 400 | `/passkey/register/begin` | The email code was wrong, expired, used, or void after 5 wrong tries. One code for all four |
| `challenge_invalid` | 400 | passkey `complete` | The challenge is unknown, expired, used, or for the other ceremony. Start again |
| `passkey_invalid` | 401 | passkey `complete` | The authenticator's response did not verify, including a signature counter that went backwards |
| `passkey_unknown` | 401 | `/passkey/login/complete` | The passkey is not registered here, usually one removed on the server but still on the device |
| `sign_in_required` | 401 | passkey routes, `/refresh` | A route that needs a signed-in user had none. From `/refresh`: no cookie, or its session is gone or expired |
| `session_revoked` | 401 | `/refresh` | The session was ended: a rotated cookie used again after the grace period, taken as stolen, or the passkey that signed it in was removed |
| `passkey_not_found` | 404 | the devices routes | No such passkey, or it belongs to another user. One code for both |
| `invalid_name` | 400 | rename | The name is empty, over 64 characters or has a control character |
| `server_error` | 500 | `/magic-link/send`, `/passkey/register/code` | The backend failed, such as an email it could not build. Nothing is wrong with the request |

The constants are in `AuthStackErrorCodes` in the `AuthStackId.AuthStack.Endpoints` namespace.
