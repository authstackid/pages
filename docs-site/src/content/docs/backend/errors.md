---
title: Error codes
description: "Every error code AuthStack's backend answers or redirects with, its HTTP status and routes, and the answers that carry no code, for clients and gateways."
---

## How a failure arrives

**From a route the frontend calls with `fetch`**, a failure is a status
and a body:

```json
{ "error": "rate_limited", "message": "Too many sign-in links for this address. Try again later." }
```

`error` is one of the codes below. The `message` is for logs: do not show
it. The constants are in `AuthStackErrorCodes` in the
`AuthStackId.AuthStack.Endpoints` namespace.

**From a route a browser navigates to**, `/oauth/login`,
`/oauth/callback`, `/saml/{id}/login` and `/saml/{id}/callback`, a
failure is a redirect to the frontend's callback route
(`FrontendCallbackPath`) with the code in the query string:

```text
https://app.example.com/auth/callback?error=provider_denied&provider=github
```

`provider` is there when the failure comes after the provider is known:
`provider_error`, `provider_denied`, `email_unverified`,
`email_unverified_action_required` and `user_locked`. It is left out of
`token_invalid`, `state_replayed`, `csrf_missing`, `csrf_invalid`,
`provider_unknown` and `validation_error`, where the provider is unknown
or came from the request. A sign-in an extension started goes to the
extension's redirect URI with the same parameters, from the callback for
every code but `token_invalid`, and from `/oauth/ext-connect` for
`provider_error`. The SAML callback adds `provider` to every code but
`provider_unknown`, and `provider_setup_error` adds `reason`, the check
that failed (see [SAML single sign-on](/docs/saml/#when-the-setup-doesnt-match)).
With the admin area on, it may add `ref` too, the attempt's reference,
which finds the attempt on the provider's admin page. There is none when
the attempt couldn't be kept. A redirect with one:

```text
https://app.example.com/auth/callback?error=provider_setup_error&provider=acme&reason=audience&ref=042Xk3ab
```

The wording the components show for each code is on
[Wording](/docs/frontend/wording/), and the errors `authManager` throws
are on [Errors](/docs/frontend/errors/).

## Answers with no code

Some answers carry no `error` body:

- **A failure the route does not handle**, such as a store that cannot be
  reached, is a `500` with no body.
- **A route that is not mapped** is a `404`: the magic link routes without
  a `magic-link` entry, the passkey routes without a `passkey` entry,
  `/oauth/ext-connect` without `Extension` in `Flows`.

## The codes

| Code | Status | Where | Meaning |
|---|---|---|---|
| `token_invalid` | 400, 404, redirect | `/exchange`, `/register`, callback, SAML callback | The nonce or state is unknown, malformed, expired or not ours, or `/register`'s state is missing or already used, or an extension's nonce came without its verifier or with a wrong one, or the nonce was already redeemed, or its user was locked or removed, or its session ended, between the callback and `/exchange`. In the callback redirect: the `state` token failed the same way. From the SAML callback: no `SAMLResponse` or one that can't be read, a DOCTYPE, not exactly one assertion directly in the response, no bearer confirmation, a time that isn't one, a request id outside what the signature covers, or a response and its assertion that answer different requests |
| `state_replayed` | redirect | callback, SAML callback | A valid `state` token used twice. From the SAML callback: the request the response answers is unknown, expired, answered already, or another provider's |
| `csrf_missing`, `csrf_invalid` | redirect | callback, SAML callback | The cookie that ties the callback to the browser that began the sign-in was absent or did not match |
| `provider_unknown` | 400, 404, redirect | `/oauth/ext-connect`, `/oauth/login`, callback, the SAML routes | The provider is not registered. In the callback redirect: the `state` token named one. From the SAML routes: no SAML provider has the id in the path, a redirect from `/saml/{id}/login` and the callback, a `404` from `/saml/{id}/metadata`; and a provider turned off in the admin area, a redirect from the login and the callback only, since its metadata is still served |
| `provider_error` | redirect | callback, `/oauth/login`, `/oauth/ext-connect`, `/saml/{id}/login`, SAML callback | The code exchange failed, or the provider came back with an error other than `access_denied`, or with no code. From `/oauth/login` and `/oauth/ext-connect`: the provider could not be reached to start the sign-in, such as an OpenID Connect provider whose discovery document could not be fetched. From the SAML routes: the IdP's metadata could not be fetched, the IdP answered with a status other than Success (and not a denial or a refused NameID format), or it encrypted the assertion |
| `provider_denied` | redirect | callback | The provider came back with `access_denied`: the person cancelled there, or the provider refused. From the SAML callback: the IdP answered `RequestDenied` or `AuthnFailed` |
| `provider_setup_error` | redirect | SAML callback | A SAML provider's setup and the app's don't match, on either side. `reason` names the check: `audience`, `recipient`, `issuer`, `signature`, `clock`, `name_id` or `request`, and `ref`, the attempt's reference when the admin area kept the attempt; see [SAML single sign-on](/docs/saml/#when-the-setup-doesnt-match) |
| `email_unverified` | redirect | callback, SAML callback | The provider could not prove the address. Terminal for that provider. From the SAML callback: the address is outside the entry's `EmailDomains` |
| `email_unverified_action_required` | redirect | callback | The same, and the person can fix it on their own account, such as a GitHub account with no verified primary address |
| `link_expired` | 404 | `/magic-link/verify` | The link was spent, has expired, or is unknown |
| `sso_not_found` | 404 | `/saml/discover` | No SAML provider that is on lists the address's domain, so there is no single sign-on for it |
| `user_locked` | 401, 403, redirect | `/refresh` and the lock gate (401); `/register`, `/magic-link/verify` and the passkey routes (403); callback, SAML callback | The user is locked. `/refresh` deletes the user's sessions |
| `invalid_email` | 400 | `/magic-link/send`, `/saml/discover` | Not an email address, or not one on its own: a display name around it (`Ada <ada@example.com>`), a domain that ends in a dot, or more than 254 characters. The address is trimmed and lower-cased first |
| `validation_error` | 400, 413, redirect | the [routes](/docs/backend/endpoints/) that take a JSON body, `/oauth/ext-connect`, `/oauth/login`, the SAML login and callback | The JSON body is missing, not sent as JSON, or not one the route can read, or (`413`) over the server's request size limit; or `/register`'s name is empty or longer than 256 characters; or `state` is not an S256 challenge, or `redirect_uri` is not one of `ExtensionRedirectUris`; or `/exchange` had no `state`, `/magic-link/verify` no `token`, or `/oauth/login` no `provider`; or, with `Sites`, a request on an address no site names |
| `registration_conflict` | 409 | `/register` | Another sign-up made the account for the address at the same moment. Start again |
| `rate_limited` | 429 | `/magic-link/send` | Too many sign-in links for this address in the window. The same answer for every address |
| `challenge_invalid` | 400 | passkey `complete` | The challenge is unknown, expired, used, or for the other ceremony. Start again |
| `passkey_invalid` | 401 | passkey `complete` | The authenticator's response did not verify, including a passkey that keeps a signature counter reporting one no higher than before |
| `passkey_unknown` | 401 | `/passkey/login/complete` | The passkey is not registered here, usually one removed on the server but still on the device |
| `sign_in_required` | 401 | `/passkey/register/begin`, `/passkey/register/complete`, the devices routes, `/refresh` | A route that needs a signed-in user had none. From `/passkey/register/complete`: the user `begin` named was deleted since. From `/refresh`: no cookie, or its session is gone or expired, including one whose passkey was removed |
| `session_revoked` | 401 | `/refresh` | The session was ended: a rotated cookie used again after the grace period, taken as stolen, or a session that a sign-in or refresh wrote while the passkey that signed it in was being removed |
| `passkey_not_found` | 404 | the devices routes | No such passkey, or it belongs to another user. One code for both |
| `invalid_name` | 400 | rename | The name is empty, over 64 characters or has a control character |
| `server_error` | 500 | `/magic-link/send` | The email template threw, so there was no message to send. A failed delivery is not this: it answers `200`, and only the log says so; see [Email](/docs/backend/email/#when-a-send-fails) |

## By route

| Route | Codes |
|---|---|
| `GET /oauth/login` | redirect: `validation_error`, `provider_unknown`, `provider_error` |
| `GET /oauth/callback` | redirect: `token_invalid`, `state_replayed`, `csrf_missing`, `csrf_invalid`, `provider_unknown`, `provider_error`, `provider_denied`, `email_unverified`, `email_unverified_action_required`, `user_locked` |
| `GET /oauth/ext-connect` | 400: `validation_error`, `provider_unknown`; redirect: `provider_error` |
| `POST /saml/discover` | 400: `invalid_email`, `validation_error`; 404: `sso_not_found`; 413: `validation_error` |
| `GET /saml/{id}/login` | 400: `validation_error`; redirect: `provider_unknown`, `provider_error` |
| `POST /saml/{id}/callback` | 400: `validation_error`; redirect: `token_invalid`, `state_replayed`, `csrf_missing`, `csrf_invalid`, `provider_unknown`, `provider_error`, `provider_denied`, `provider_setup_error`, `email_unverified`, `user_locked` |
| `GET /saml/{id}/metadata` | 404: `provider_unknown` |
| `POST /exchange` | 400: `validation_error`; 404: `token_invalid`; 413: `validation_error` |
| `POST /register` | 400: `token_invalid`, `validation_error`; 403: `user_locked`; 409: `registration_conflict`; 413: `validation_error` |
| `POST /refresh` | 401: `sign_in_required`, `session_revoked`, `user_locked` |
| `POST /logout` | none: `204` whether or not there was a session |
| `POST /magic-link/send` | 400: `invalid_email`, `validation_error`; 413: `validation_error`; 429: `rate_limited`; 500: `server_error` |
| `POST /magic-link/verify` | 400: `validation_error`; 403: `user_locked`; 404: `link_expired`; 413: `validation_error` |
| `POST /passkey/register/begin` | 401: `sign_in_required`; 403: `user_locked` |
| `POST /passkey/register/complete` | 400: `challenge_invalid`, `validation_error`; 401: `passkey_invalid`, `sign_in_required`; 403: `user_locked`; 413: `validation_error` |
| `POST /passkey/login/begin` | none |
| `POST /passkey/login/complete` | 400: `challenge_invalid`, `validation_error`; 401: `passkey_invalid`, `passkey_unknown`; 403: `user_locked`; 413: `validation_error` |
| `GET /passkey/devices` | 401: `sign_in_required`; 403: `user_locked` |
| `PATCH /passkey/devices/{credentialId}` | 400: `invalid_name`, `validation_error`; 401: `sign_in_required`; 403: `user_locked`; 404: `passkey_not_found`; 413: `validation_error` |
| `DELETE /passkey/devices/{credentialId}` | 401: `sign_in_required`; 403: `user_locked`; 404: `passkey_not_found` |

On your own routes, the [lock gate](/docs/backend/hooks/#the-lock-gate)
answers a locked user with `401` and `user_locked`.
