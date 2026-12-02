---
title: Auth flow
description: "What happens between the sign-in button and a session in AuthStack, for OAuth and OIDC, SAML, magic link, passkeys and extensions, and how sessions last."
---

Every sign-in ends the same way: the frontend holds a short-lived access token in memory, and the backend holds a
session that a cookie in the browser refers to. What differs is how the person proves who they are.

## OAuth and OIDC sign-in

Here `{baseUrl}` is the `baseUrl` you pass to `configure()` on the frontend, such as `/authstack`.

1. The person clicks a provider button in `<authstack-sign-in>`. The browser navigates to
   `{baseUrl}/oauth/login?provider=github`.
2. The backend redirects to the provider's authorization page.
3. The provider redirects back to `{BackendUrl}/authstack/oauth/callback` with a code. That address is the one you
   register with the provider.
4. The backend exchanges the code, proves the person's email address (see
   [Email verification](/docs/providers/#email-verification)), and looks the person up by email.
5. The backend redirects the browser to `{FrontendUrl}/auth/callback#nonce=…`, for a returning user and a new one
   alike (the route is the backend's `FrontendCallbackPath`; with `UseHashCallback` it is
   `{FrontendUrl}/#/auth/callback?nonce=…`). No token is ever put in a URL: the nonce is a one-time handle, and it
   sits in the fragment, which a browser never sends to a server.
6. `<authstack-callback>`, mounted on that route, redeems the nonce with `POST {baseUrl}/exchange`, the nonce in the
   body.
   - A **returning user** gets an access token in the response, and the backend sets the refresh cookie. The
     browser goes to `redirects.signedIn`, or to the `redirectUrl` your `OnSignedInAsync` hook chose, when that is a
     path on your app or a URL on its own origin.
   - A **new user** gets a registration step instead: the browser goes to `redirects.register` with the state in the fragment, `#state=`.
7. `<authstack-register>` shows the verified email and the name the provider gave, and the person confirms. The
   frontend posts to `/register`, which creates the user and issues the tokens, then the browser goes to
   `redirects.registered`, or to the hook's `redirectUrl`.

   A new user's registration belongs to the browser that signed in. In step 5 the backend also set a registration
   cookie, and `/exchange` and `/register` find the registration only with it, so a copy of the URL, from a log or a
   screen share, cannot finish the registration or read the address from another browser. The page keeps the state
   in memory only, never in storage, so a refresh of the register page starts the sign-in again.

A sign-in that fails arrives at the same `/auth/callback` route with
`?error=<code>` in place of the nonce, and `&provider=<id>` once the
provider is known, and creates no account and no session.
`<authstack-callback>` draws the failure itself; the codes are on the
[Components](/docs/frontend/components/#failed-sign-ins) page.

Registration is opt-in for OAuth, OIDC and SAML: no user record exists until the person confirms. Your
[`OnSignedInAsync` hook](/docs/backend/hooks/) runs after that, with `isNew` set to `true`.

## SAML single sign-on

1. The person clicks the SAML provider's button, and the browser navigates to `{baseUrl}/oauth/login?provider=acme`,
   which forwards to `{BackendUrl}/authstack/saml/acme/login`. Or they type their address in
   [Sign in with SSO](/docs/saml/#sign-in-with-sso), which posts it to `{baseUrl}/saml/discover`. That answers
   `acme`, the provider that lists its domain, and the browser navigates to `{baseUrl}/saml/acme/login`.
2. The backend sends the browser to the IdP with an AuthnRequest, and sets a CSRF cookie named after the request.
3. The person signs in at the IdP, which posts the browser to `{BackendUrl}/authstack/saml/acme/callback` with a
   signed response. That post comes from another site, so the CSRF cookie is `SameSite=None`.
4. The backend checks the response, takes the request it answers, once, and checks the cookie. The address must be
   in one of the entry's `EmailDomains`.
5. From here it goes as an OAuth sign-in from step 5: the nonce, `/exchange`, and registration for a new person.

A tile in the IdP's dashboard posts a response nobody asked for. The backend signs no one in from it: it restarts
the sign-in at step 2, and the IdP, where the person already has a session, answers at once. Setup is on
[SAML single sign-on](/docs/saml/).

## Magic link

1. The person enters an email address in the magic link form of `<authstack-sign-in>`. The frontend posts it to
   `{baseUrl}/magic-link/send`, which answers `200` with the same message whether or not the address is known, so
   the endpoint cannot be used to find out who has an account.
2. The backend emails a single-use link, valid for 15 minutes by default.
3. The person opens the link: `{FrontendUrl}/auth/callback#token=…`. The token is in the fragment, so no server
   receives it, and `<authstack-callback>` posts it to `{baseUrl}/magic-link/verify`. The backend consumes the token,
   so a second click fails.
4. The backend answers as a completed exchange does: it sets the refresh cookie and returns the access token, and the
   browser goes to `redirects.signedIn`, or to the `redirectUrl` your
   `OnSignedInAsync` hook chose, when that is a path on your app or a URL
   on its own origin, as after a provider. There is no nonce to redeem.

Opening the link proves the address, so a new person is created on the spot, with no registration step; their
name starts out as their email address. The backend limits how many links one address is sent: 3 per 10 minutes by
default, then `429` with `rate_limited`. See [Limits](/docs/backend/email/#limits). A limit per client is yours to add
in your own middleware or gateway.

## Passkeys

A passkey signs in with the device's own check (a fingerprint, a face, a PIN) and no password or email round trip.
The browser and the backend run a short exchange, and no redirect is involved: the frontend calls the backend
directly and gets the tokens back in the response.

- **Adding one.** A person never signs up with a passkey. They sign in by
  magic link or a provider, which proves their address, then add a passkey
  from a page of yours. The browser creates it, and the backend stores it
  on their account. From then on they can sign in either way, to the same
  account, so a `passkey` entry always goes beside another sign-in method.
- **Sign-in.** No email and no name: the browser offers whichever passkeys
  it holds for the site, in the autofill of the magic link's email field or
  in its own prompt. The backend checks the signature and signs the person
  in.

The same session follows, with the provider recorded as `passkey`. The steps, the settings and the components are on
[Passkey sign-in](/docs/passkeys/sign-in/).

## Browser extensions

A browser extension signs in with an OAuth or OIDC provider too, but the result goes to the extension rather than
to your frontend. It needs `Flows` to include `Extension` and the extension's redirect URI in
`ExtensionRedirectUris` (see [Setup](/docs/backend/setup/#browser-extensions)). There is no component for it: the
extension makes the calls.

1. The extension makes a PKCE code verifier: 32 random bytes, base64url, as in
   [RFC 7636](https://www.rfc-editor.org/rfc/rfc7636#section-4.1). Its challenge is the base64url SHA-256 of the
   verifier.
2. It opens
   `{BackendUrl}/{prefix}/oauth/ext-connect?provider=github&state=<challenge>&redirect_uri=<its redirect URI>` with
   `chrome.identity.launchWebAuthFlow`, or `browser.identity.launchWebAuthFlow` in Firefox. The redirect URI is
   the one `chrome.identity.getRedirectURL()` gives, such as `https://<extension-id>.chromiumapp.org/`.
3. The person signs in with the provider, as in steps 2 to 4 above. An extension's sign-in creates the user
   straight away, with no registration step.
4. The backend redirects to the extension's redirect URI with `?nonce=…`, or `?error=<code>` when the sign-in
   failed, with `&provider=<id>` once the provider is known.
   `launchWebAuthFlow` hands that URL to the extension, and no server
   receives it. The one failure that can't reach it is
   `token_invalid`: the redirect URI travels inside the state token, so when that token can't be read, such as
   after its 5 minutes run out at the provider, the backend can't tell whose sign-in it was and sends the browser to
   your frontend's `/auth/callback?error=token_invalid`. `launchWebAuthFlow` then rejects once the person closes
   the window.
5. The extension redeems the nonce with `POST {BackendUrl}/{prefix}/exchange`, the body
   `{ "state": "<nonce>", "verifier": "<verifier>" }`, and gets the same answer as the frontend does. The nonce works once, and only with the verifier.

The two together are what make this safe. Anyone can send a signed-in person a link to `ext-connect`, and a
provider signs a returning user in without asking again, so the link's author must not get the result. They chose
the challenge, so they hold its verifier. But the nonce goes only to a redirect URI you listed, which is your
extension's, in the person's own browser, and the link's author never sees it.

## Sessions and tokens

- The **access token** is a JWT, valid for 15 minutes by default (`AccessTokenMinutes`). The frontend holds it in
  memory only, never in `localStorage` or `sessionStorage`, and sends it
  as `Authorization: Bearer`. The backend accepts it for 5 minutes past
  its expiry, the default clock skew.
- The **refresh token** is an HttpOnly cookie, `auth_rt` unless you rename it. Script cannot read it. It is
  `Secure` and `SameSite=Lax`, and its path is the route prefix (`/authstack/`), so the browser sends it only to
  AuthStack's own routes. Browsers treat `localhost` as secure, so development over plain HTTP still works there.
- Every call to `/refresh` rotates the session: a new cookie and a fresh access token. On every page load the
  frontend calls `authManager.refreshTokens()` to turn the cookie back into an access token.
- A session lasts 30 days after its last use by default (`SessionIdleMinutes`), and can have a hard limit from
  the first sign-in (`SessionAbsoluteMinutes`).
- A rotated cookie that is used again after a short grace period (`RotationGraceSeconds`, 10 by default) is
  treated as stolen, and the user's sessions are revoked. The grace period covers two tabs refreshing at once.
  Inside it, an old cookie is forwarded through at most five rotations to
  the live session; one further back is treated as stolen too.

- A **locked** user is refused at every sign-in, and at `/refresh`, where their sessions are deleted; see
  [Hooks and the lock](/docs/backend/hooks/#the-lock).

The options are in [Configuration reference](/docs/backend/configuration/),
and every lifetime is on [Limits and lifetimes](/docs/backend/limits/).
What each part protects against is on [Security](/docs/concepts/security/).
