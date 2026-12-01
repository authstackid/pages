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

- **Access and refresh tokens never appear in a URL.** After a provider, the browser arrives with a one-time nonce that the frontend
  redeems with a request of its own. The nonce lives 10 minutes and works once. A magic link's token and the
  nonce travel in the URL fragment, which a browser never sends to a server, and in request bodies, so no request
  log holds them. See [Your logs](#your-logs).
- **The access token is a short-lived JWT**, 15 minutes by default, with `sub`, `email` and `name` claims. The
  frontend keeps it in memory only: never in `localStorage` or `sessionStorage`.
- **The refresh token is an HttpOnly cookie**: `Secure`, `SameSite=Lax`, and scoped to the route prefix, so the
  browser sends it only to AuthStack's routes and script cannot read it.
- **A new person's registration belongs to the browser that signed in.** The backend sets a registration cookie, with
  the same attributes, and finds the pending registration only with it, so the state in a URL that leaked is of no
  use in another browser. See [Exchange](/docs/backend/endpoints/).
- **Where a hook sends the person is checked.** A `redirectUrl` from `OnSignedInAsync` is followed only when it is a
  path on your app or a URL on its own origin, by the backend and again by the components, so a `returnTo` parameter
  cannot become an open redirect. An email address is taken only on its own: a display name around it, or more
  than 254 characters, is refused.
- **Only an access token passes as one.** It is of type `at+jwt` and names a user, and the short-lived token that
  carries a sign-in to the provider and back is signed with a key of its own, derived from `JwtSecret`. Check the
  access token on your own routes with
  [`AddAuthStackJwtBearer()`](/docs/backend/protect-api/), which checks it
  as AuthStack does.
- **The claims in the token are for display.** Check authorization on the server, from your own data.
- **With `UseAccessTokenCookie`, your routes are cookie-authenticated.**
  The access token is then a cookie on the path `/`, `SameSite=Lax`, which
  `AddAuthStackJwtBearer` reads, so a route of yours that changes state
  needs antiforgery protection. See
  [Cookie mode](/docs/backend/protect-api/#cookie-mode).

See [Sessions and tokens](/docs/concepts/auth-flow/#sessions-and-tokens).

## OAuth and OIDC

| Protection | What it stops |
|---|---|
| PKCE (S256) on every authorization request | A stolen authorization code being redeemed by someone else |
| A signed `state` token, valid for 5 minutes and accepted once | A replayed or forged callback |
| A cookie bound to the `state` token, checked by hash | Login CSRF: an attacker sending the victim a callback from the attacker's own sign-in |
| An OIDC nonce, checked against the `id_token` | A replayed `id_token` |
| `FrontendUrl` or `BackendUrl` required at startup, or each site's `BackendUrl` with `Sites` | Redirects built from a spoofed `Host` header |
| `BackendUrl` required at startup with an OAuth, OIDC or SAML provider, or each site's with `Sites` | A callback address built from a spoofed `Host` header |

A failed callback redirects to the frontend with an error code. On an app with `Sites`, a callback on an address no
site names has no frontend to go to, and answers `400`. No message text is put in the URL, so a link cannot be made
to say anything on your domain. See [Failed sign-ins](/docs/frontend/components/#failed-sign-ins).


## SAML

| Protection | What it stops |
|---|---|
| A signature over the response or the assertion, by a certificate you configured or the IdP's metadata names, with SHA-256 or stronger; the signature's reference must be the element read | A forged response, and signature wrapping: a valid signature over a decoy while another element is read |
| XML read with DTDs prohibited, and exactly one assertion directly in the response | XML external entities, and a second assertion slipped in |
| The AuthnRequest's id, which comes back inside the signed response, taken once, and a `SameSite=None` cookie bound to it, checked by hash | A replayed response, and login CSRF |
| A response nobody asked for signs no one in: the sign-in restarts from your app | Login CSRF through an IdP's tile: someone at the same IdP having their own response posted from a victim's browser |
| Audience, destination, recipient and times checked against your setup | A response meant for another app or site, or an old one |
| `EmailDomains` on each entry | One company's IdP signing in as another company's people |

See [SAML single sign-on](/docs/saml/).
## Magic link

- The link carries 32 random bytes. Only a hash of the token is stored, so a copy of the table cannot sign anyone in.
- A token works once and expires after 15 minutes by default.
- The link is built on `FrontendUrl`, or `BackendUrl` when that is empty, never on the request's `Host` header. A
  request with a forged `Host` cannot have a genuine email carry someone's token to another site. With `Sites`, the
  request's address only picks one of the sites you configured, so a forged `Host` can at most pick another of yours.
- The token is in the link's URL fragment, and the page posts it to the backend. No request log holds it, and a mail
  scanner that opens the link without running script does not use it up.
- The send endpoint answers the same whether or not the address has an account, so it cannot be used to find out
  who does. A locked address gets no email, and its answer comes after a
  wait as long as a send takes, so the time does not tell it apart.
- **Sends are limited per address**: 3 links per 10 minutes by default, so one address cannot be flooded with email.
  See [Limits](/docs/backend/email/#limits). A limit per client is yours to add.

## Passkeys

- A passkey is bound to your relying party id and works nowhere else, which is what makes it phishing-resistant.
- Passkeys are discoverable and always ask for the device's own check (a fingerprint, a face or a PIN).
- Sign-in asks for no identifier, and its first answer is the same for everyone, so it reveals nothing about which
  addresses have accounts.
- A passkey that keeps a signature counter must report a higher one at each
  sign-in, or it is refused as a possible copy, and the attempt is recorded.
  Synced passkeys report 0 throughout, which is accepted.
- A passkey is added only to an account that is signed in, by magic link
  or a provider, which proved the address. Nobody can register a passkey
  under an address they don't hold.
- Removing a passkey ends the sessions it signed in, so a lost device is cut off at its next refresh.

See [Passkey sign-in](/docs/passkeys/sign-in/) and [Manage passkeys](/docs/passkeys/manage/).

## Sessions

- **Every refresh replaces the session.** The old cookie becomes a marker that is kept for a short time.
- **A replayed old cookie is treated as stolen.** After a grace period of 10 seconds, which covers two tabs refreshing
  at once, using a replaced cookie again revokes all of that user's sessions.
- **A session has an idle limit** (30 days by default) and can have an **absolute limit** from the first sign-in.
- **A user can be locked.** A locked user is refused at every sign-in and at refresh, and their sessions are deleted.
  Access tokens already issued last until they expire, and 5 minutes more
  by the clock skew, unless you turn on the lock gate. See
  [Hooks and the lock](/docs/backend/hooks/#the-lock).

## Your logs

AuthStack's own log lines carry no token, nonce or session id. What your app's logging writes is your setting:

- **Request logging.** At `Information`, ASP.NET Core writes each request's full URL, query string included, and the
  destination of each redirect. The nonce, a magic link's token and the registration state are in no query string that reaches
  your server (an extension's redirect goes to the extension's own page, with `?nonce=`), and the redirects that carry
  a nonce are written to log nothing. The default app template sets `Microsoft.AspNetCore` to
  `Warning`, which writes none of this: leave it there.
- **`/oauth/callback`.** The provider builds this URL, so its `state` and `code` are in its query string, and the
  `state` is also in the redirect that sends the browser to the provider. The `state` is a signed token that the
  first request to carry it spends, and it is bound to a cookie in the browser that began the sign-in, so a copy from
  a log can't complete a callback. The `code` is bound to a PKCE verifier that only the backend holds. A copy of
  either is worth nothing.
- **HTTP logging.** `AddHttpLogging` logs the `Location` header of a redirect, which carries the nonce, in its
  fragment or, for an extension's redirect, its query. It redacts cookies and logs no query string by default. Take `Location` out:

  ```csharp
  builder.Services.AddHttpLogging(o => o.ResponseHeaders.Remove("Location"));
  ```

- **Sensitive data.** `EnableSensitiveDataLogging()` on the EF Core stores writes the values of every query, session
  ids included, and `IdentityModelEventSource.ShowPII` makes the token libraries write token text into their errors.
  Both are for development: leave them off in production.
- **Redis.** A session and a state are stored under the SHA-256 of their id
  and nonce, so a Redis exception that carries a key carries no secret. The
  key of a send count names an address, and a passkey challenge's key its
  challenge id. DynamoDB's error messages do not carry an item's key.

## What AuthStack leaves to you

- **Authorization.** AuthStack says who the person is, not what they may do.
- **Rate limiting per client**, of the sign-in routes and of anything else you expose. AuthStack limits only how many
  emails one address is sent.
- **CORS**, when the frontend is on another origin than the API, and one
  site for both, since the cookies are `SameSite=Lax`. See
  [Origins, proxies and path bases](/docs/backend/hosting/).
- **HTTPS.** The cookies are `Secure`, so the app has to be served over it. Browsers treat `localhost` as secure.
- **Your secrets.** Keep `JwtSecret` and every `ClientSecret` out of the files you commit.
- **Your logging settings.** See [Your logs](#your-logs).
