---
title: Security
description: "What AuthStack does to keep a sign-in safe, from the email-as-identity rule to token handling and sessions, and what it leaves to your app."
---

This page lists what AuthStack does for each part of a sign-in, so you know what you can rely on and what you still
own. Each point links to the page with the settings.

## The email address is the identity

A person is one user however they sign in: the same address from Google, from GitHub or from a magic link is one
account. That is only safe if the address is proven, so **a provider either returns a verified address or the
sign-in fails**, and nothing is created. Microsoft, whose tokens carry no plain "verified" flag, has to be told
which proof you accept. See [Email verification](/docs/providers/#email-verification).

## Tokens and cookies

- **Tokens never appear in a URL.** After a provider or a magic link, the browser arrives with a one-time nonce
  that the frontend redeems with a request of its own. The nonce lives 10 minutes and works once.
- **The access token is a short-lived JWT**, 15 minutes by default, with `sub`, `email` and `name` claims. The
  frontend keeps it in memory only: never in `localStorage` or `sessionStorage`.
- **The refresh token is an HttpOnly cookie**: `Secure`, `SameSite=Lax`, and scoped to the route prefix, so the
  browser sends it only to AuthStack's routes and script cannot read it.
- **Only an access token passes as one.** It is of type `at+jwt` and names a user, and the short-lived token that
  carries a sign-in to the provider and back is signed with a key of its own, derived from `JwtSecret`. Check the
  access token on your own routes with [`AddAuthStackJwtBearer()`](/docs/backend/setup/#your-own-routes), which
  checks it as AuthStack does.
- **The claims in the token are for display.** Check authorization on the server, from your own data.

See [Sessions and tokens](/docs/concepts/auth-flow/#sessions-and-tokens).

## OAuth and OIDC

| Protection | What it stops |
|---|---|
| PKCE (S256) on every authorization request | A stolen authorization code being redeemed by someone else |
| A signed `state` token, valid for 5 minutes and accepted once | A replayed or forged callback |
| A cookie bound to the `state` token, checked by hash | Login CSRF: an attacker sending the victim a callback from the attacker's own sign-in |
| An OIDC nonce, checked against the `id_token` | A replayed `id_token` |
| `FrontendUrl` or `BackendUrl` required at startup | Redirects built from a spoofed `Host` header |
| `BackendUrl` required at startup with an OAuth or OIDC provider | A callback address built from a spoofed `Host` header |

A failed callback always redirects to the frontend with an error code. No message text is put in the URL, so a
link cannot be made to say anything on your domain. See [Failed sign-ins](/docs/frontend/components/#failed-sign-ins).

## Magic link

- The link carries 32 random bytes. Only a hash of the token is stored, so a copy of the table cannot sign anyone in.
- A token works once and expires after 15 minutes by default.
- The link is built on `BackendUrl`, which the app does not start without, never on the request's `Host` header. A
  request with a forged `Host` cannot have a genuine email carry someone's token to another site.
- The send endpoint answers the same whether or not the address has an account, so it cannot be used to find out
  who does.
- **Sends are limited per address**: 3 links per 10 minutes by default, so one address cannot be flooded with email.
  See [Limits](/docs/backend/email/#limits). A limit per client is yours to add.

## Passkeys

- A passkey is bound to your relying party id and works nowhere else, which is what makes it phishing-resistant.
- Passkeys are discoverable and always ask for the device's own check (a fingerprint, a face or a PIN).
- Sign-in asks for no identifier, and its first answer is the same for everyone, so it reveals nothing about which
  addresses have accounts.
- A passkey whose signature counter does not rise is refused, as a possible copy, and the attempt is recorded.
- Sign-up proves the address with a 6-digit code: single use, 10 minutes, void after 5 wrong tries, at most 3 codes
  per address per hour by default. A wrong, expired or used code all answer with one code, so a guess learns nothing.
- Removing a passkey ends the sessions it signed in, so a lost device is cut off at its next refresh.

See [Passkey sign-in](/docs/passkeys/sign-in/) and [Manage passkeys](/docs/passkeys/manage/).

## Sessions

- **Every refresh replaces the session.** The old cookie becomes a marker that is kept for a short time.
- **A replayed old cookie is treated as stolen.** After a grace period of 10 seconds, which covers two tabs refreshing
  at once, using a replaced cookie again revokes all of that user's sessions.
- **A session has an idle limit** (30 days by default) and can have an **absolute limit** from the first sign-in.
- **A user can be locked.** A locked user is refused at every sign-in and at refresh, and their sessions are deleted.
  Access tokens already issued last until they expire, unless you turn on the lock gate. See
  [Hooks and the lock](/docs/backend/hooks/#the-lock).

## What AuthStack leaves to you

- **Authorization.** AuthStack says who the person is, not what they may do.
- **Rate limiting per client**, of the sign-in routes and of anything else you expose. AuthStack limits only how many
  emails one address is sent.
- **CORS**, when the frontend is on another origin than the API. See [Backend setup](/docs/backend/setup/#cors).
- **HTTPS.** The cookies are `Secure`, so the app has to be served over it. Browsers treat `localhost` as secure.
- **Your secrets.** Keep `JwtSecret` and every `ClientSecret` out of the files you commit.
