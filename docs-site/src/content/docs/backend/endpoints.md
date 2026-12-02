---
title: Endpoints
description: "Every route AuthStack mounts under its prefix, what each takes and returns, and the error codes the backend answers with and the callback redirects with."
---

`MapOAuthRoutes(prefix)` mounts these routes under the prefix, `authstack` if you leave it out. The frontend components
call them for you; this page is for when you call them yourself, write your own frontend or run behind a gateway. The
contract in full is `spec/openapi.yaml` in the AuthStack repository.

Some routes exist only when what they need is configured: the passkey routes
with a `passkey` entry under `Providers`, the magic link routes with a
`magic-link` entry, `/oauth/ext-connect` with `Flows` set to `Extension`,
and `/admin` with `AddAdmin`.

Each route in the tables below that takes a JSON body reads it only when
it is sent as JSON: `application/json`, or a `+json` type. A body that is
missing, sent as anything else, or not one the route can read answers
`400` with `validation_error`, and the message says which. A body over
the server's request size limit answers `413` with the same code. The
body is read as UTF-8, whatever charset the content type names.

## Routes

### Sign-in with a provider

| Method | Path | What it does |
|---|---|---|
| GET | `/providers` | Lists the providers a sign-in can use as `[{ "id": "github", "type": "oauth" }]`: the configured providers the library could build. An entry the library could not build a provider for is not listed, and neither is a SAML provider that is turned off in the admin area. With any SAML provider listed, `{ "id": "sso", "type": "sso" }` is too: sign-in by address, through `/saml/discover`. `type` is `oauth`, `oidc`, `saml`, `sso`, `magic-link` or `passkey`. Public |
| GET | `/oauth/login?provider=` | Redirects to the provider, or for a SAML provider's id to its `/saml/{id}/login`. Reached by a navigation, so a request it can't serve redirects to the frontend's callback route too: `?error=validation_error` without a `provider`, `?error=provider_unknown` for one that isn't configured, and `?error=provider_error` when the provider can't be reached to start the sign-in. On an app with `Sites`, a request on an address no site names answers `400` with `validation_error` instead, since there is no frontend to send it to; see [Several sites, one backend](/docs/backend/hosting/#several-sites-one-backend) |
| GET | `/oauth/callback` | The provider's return address. Answers with a redirect to the frontend's callback route (`FrontendCallbackPath`, `/auth/callback` by default): the nonce in the URL fragment (`#nonce=…`) when it worked, `?error=<code>` when it did not, a sign-in cancelled at the provider included (`provider_denied`), with `&provider=<id>` once the provider is known. A sign-in an extension started goes to the extension's redirect URI instead, unless its state token can't be read. On an app with `Sites`, a callback on an address no site names has no frontend to go to, and answers `400` with `validation_error` instead |
| GET | `/oauth/ext-connect?provider=&state=&redirect_uri=` | Starts a sign-in for a browser extension, when `Flows` includes `Extension`. `state` is the S256 challenge of the extension's PKCE verifier, 43 base64url characters, and `redirect_uri` one of `ExtensionRedirectUris`, exactly. The callback then redirects to `redirect_uri` with `?nonce=` or `?error=<code>`, except `token_invalid`: a state token it can't read names no redirect URI, so that one goes to the frontend. A `state` or `redirect_uri` that doesn't fit, or with `Sites` a request on an address no site names, answers `400` with `validation_error`, and an unknown provider, a SAML one included, `400` with `provider_unknown`. A provider that can't be reached to start the sign-in redirects to `redirect_uri` with `?error=provider_error`. See [Browser extensions](/docs/concepts/auth-flow/#browser-extensions) |
| POST | `/exchange` | Redeems the nonce, once, for the result below. Body `{ "state": "…", "verifier": "…" }`: `verifier` is for an extension, the PKCE verifier it started with. Without `state` it answers `400` with `validation_error`. The nonce is in the body, never a query string |
| POST | `/register` | Confirms a new user, once, from the browser that signed in: the request carries the registration cookie `/oauth/callback` set. Body `{ "state": "…", "name": "…" }`, with a name of at most 256 characters: a longer one answers `400` `validation_error` and leaves the registration open. The callback cuts a provider's name for the person to 256 characters too. Answers `200` with `accessToken`, or `accessTokenInCookie: true`, and `redirectUrl` when a hook chose one, and sets the refresh cookie. Unlike `/exchange`, the body has no `status` |

### SAML single sign-on

Mapped whatever is configured: a SAML provider is looked up when the request comes, from the settings or among those
added in the admin area. Setup is on [SAML single sign-on](/docs/saml/).

| Method | Path | What it does |
|---|---|---|
| POST | `/saml/discover` | Sign-in by address. Body `{ "email": "…" }`; answers `200` with `{ "provider": "acme" }`, the SAML provider that is on and lists the address's domain, or `404` with `sso_not_found` when none does, and `400` with `invalid_email` for an address that isn't one. A POST, so the address is in no request log. It says only whether a domain has single sign-on, a fact about a company, not about a person |
| GET | `/saml/{id}/login` | Sends the browser to the IdP with an AuthnRequest, and sets the request's CSRF cookie. A request it can't serve redirects to the frontend's callback route: `?error=provider_unknown` for an id with no SAML provider, or one turned off, `?error=provider_error&provider={id}` when the IdP's metadata can't be fetched. On an app with `Sites`, a request on an address no site names answers `400` with `validation_error` |
| POST | `/saml/{id}/callback` | Where the IdP posts its response, the assertion consumer service. Answers as `/oauth/callback` does: the nonce in the URL fragment when it worked, `?error=<code>&provider={id}` when it did not, and for a setup that doesn't match, `?error=provider_setup_error` with `&reason=` naming the check. A response nobody asked for, from a tile in the IdP's dashboard, redirects to `/saml/{id}/login` instead. On an app with `Sites`, a callback on an address no site names answers `400` with `validation_error` |
| GET | `/saml/{id}/metadata` | The SP metadata XML the IdP imports, `application/samlmetadata+xml`, for a provider that is turned off too. An id with no SAML provider answers `404` with `provider_unknown` |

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
| POST | `/magic-link/send` | Body `{ "email": "…" }`. Emails a single-use link. Answers `200` the same whether or not the address has an account; `400` with `invalid_email` when it is not an address on its own, which a display name around it (`Ada <ada@example.com>`), a domain that ends in a dot or more than 254 characters is not; `429` `rate_limited` once the address has had its links for the window (3 per 10 minutes by default); with `Sites`, `400` with `validation_error` for a request on an address no site names, which sends nothing and counts nothing. A delivery that fails answers `200` as well; only the log says so |
| POST | `/magic-link/verify` | Body `{ "token": "…" }`, the token from the link's URL fragment. Consumes the token and answers as a completed `/exchange` does: the refresh cookie is set, and the body has `status: "ok"` with `accessToken` or `accessTokenInCookie: true`, and `redirectUrl` when a hook chose one. `404` with `link_expired` for a link that is spent, expired or unknown, `400` with `validation_error` without a token, `403` with `user_locked` for a locked user |

The link in the email opens the frontend's callback route with the token in the URL fragment, `{FrontendUrl}/auth/callback#token=…` (with `Sites`, on the frontend of the site the link was asked for on), and `<authstack-callback>` posts it. A fragment is never sent to a server, so no request log holds the token, and a mail scanner that opens the link without running script does not use it up.

### Sessions

| Method | Path | What it does |
|---|---|---|
| POST | `/refresh` | Rotates the session from the refresh cookie and answers `{ "accessToken": "…" }`, or `{ "accessTokenInCookie": true }`. No request body: the cookie is the only credential. When there is no session to refresh it answers `401`, and the code says why: `sign_in_required` for no cookie or a session that is gone or expired, including one whose passkey was removed, `session_revoked` for one replayed past the grace period or written by a sign-in or refresh that crossed its passkey's removal, `user_locked` for a locked user. Two requests with the same cookie within the grace period, such as two tabs, both succeed and end on the same new session |
| POST | `/logout` | Revokes the session and clears the cookie. No request body. A cookie from before a rotation ends the session that replaced it too, so a tab that never received its refresh still signs the person out. Answers `204` whether or not there was a session |

### Passkeys

All of these answer failures with a body, `{ "error": "<code>", "message": "…" }`, since the frontend calls them with
`fetch`. The two `begin` routes take no body.
The steps they make up are on [Passkey sign-in](/docs/passkeys/sign-in/).

| Method | Path | Takes | Answers |
|---|---|---|---|
| POST | `/passkey/register/begin` | the signed-in user | `{ "challengeId", "options" }`: the options for `navigator.credentials.create()`. `401` `sign_in_required` with no signed-in user, `403` `user_locked` |
| POST | `/passkey/register/complete` | `{ "challengeId", "credential" }` | `204`: the passkey is on the account of the user `begin` named. The session stays as it is |
| POST | `/passkey/login/begin` | nothing | `{ "challengeId", "options" }` for `navigator.credentials.get()`. The same for everyone |
| POST | `/passkey/login/complete` | `{ "challengeId", "credential" }` | `200` with tokens |
| GET | `/passkey/devices` | the signed-in user | `{ "devices": [{ "credentialId", "name", "createdAt", "lastUsedAt" }], "rpId", "userId" }`, oldest first |
| PATCH | `/passkey/devices/{credentialId}` | `{ "name" }`, 1 to 64 characters | The renamed device |
| DELETE | `/passkey/devices/{credentialId}` | nothing | `204`. Also deletes the sessions that passkey signed in |

Binary fields in the options and the credentials, such as the challenge, the
user id and credential ids, are base64url strings. The options are valid for
5 minutes by default (`ChallengeTtlMinutes`). A challenge works once.

A person adds a passkey once signed in another way: there is no sign-up
by passkey. The signed-in user for `register/begin` and for the devices
routes is named by the access token: the `Authorization: Bearer` header,
or the access-token cookie in cookie mode.

`rpId` and `userId`, next to the list, are what a browser needs to be told which passkeys the server still holds
(`PublicKeyCredential.signalAllAcceptedCredentials()`). `rpId` is the configured relying party ID. `userId` is the user
handle, base64url: the exact bytes `register/begin` sends as `user.id`. It is the same for every passkey of the user, and
both come with an empty list too. authstack-ui skips the signal when a backend from before sends neither.

## Error codes

Every code, its status and the routes that answer with it, the
`provider` that a failure redirect carries, and the answers that carry no
code are on [Error codes](/docs/backend/errors/). The constants are in
`AuthStackErrorCodes` in the `AuthStackId.AuthStack.Endpoints` namespace.
