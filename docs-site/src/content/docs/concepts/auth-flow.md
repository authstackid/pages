---
title: Auth flow
description: What happens between the sign-in button and a session in AuthStack, for OAuth or OIDC providers and for magic link.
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
5. The backend redirects the browser to `{FrontendUrl}/auth/callback?nonce=…`, for a returning user and a new one
   alike. No token is ever put in a URL: the nonce is a one-time handle.
6. `<authstack-callback>`, mounted on that route, redeems the nonce with `GET {baseUrl}/exchange`.
   - A **returning user** gets an access token in the response, and the backend sets the refresh cookie. The
     browser goes to `redirects.signedIn`.
   - A **new user** gets a registration step instead: the browser goes to `redirects.register` with `?state=`.
7. `<authstack-register>` shows the verified email and the name the provider gave, and the person confirms. The
   frontend posts to `/register`, which creates the user and issues the tokens, then the browser goes to
   `redirects.registered`.

A sign-in that fails arrives at the same `/auth/callback` route with `?error=<code>` in place of `?nonce=`, and
creates no account and no session. `<authstack-callback>` draws the failure itself; the codes are on the
[Components](/docs/frontend/components/#failed-sign-ins) page.

Registration is opt-in for OAuth and OIDC: no user record exists until the person confirms. Your
[`OnSignedInAsync` hook](/docs/backend/setup/#hooks) runs after that, with `isNew` set to `true`.

## Magic link

1. The person enters an email address in the magic link form of `<authstack-sign-in>`. The frontend posts it to
   `{baseUrl}/magic-link/send`, which answers `200` with the same message whether or not the address is known, so
   the endpoint cannot be used to find out who has an account.
2. The backend emails a single-use link, valid for 15 minutes by default.
3. The person opens the link: `{baseUrl}/magic-link/verify?token=…`. The backend consumes the token, so a second
   click fails.
4. The backend redirects to `/auth/callback?nonce=…`, and the flow continues at step 6 above.

Opening the link proves the address, so a new person is created on the spot, with no registration step; their
name starts out as their email address. The backend does not rate-limit `/magic-link/send`. Add that in your own
middleware.

## Sessions and tokens

- The **access token** is a JWT, valid for 15 minutes by default (`AccessTokenMinutes`). The frontend holds it in
  memory only, never in `localStorage` or `sessionStorage`, and sends it as `Authorization: Bearer`.
- The **refresh token** is an HttpOnly cookie, `auth_rt` unless you rename it. Script cannot read it.
- Every call to `/refresh` rotates the session: a new cookie and a fresh access token. On every page load the
  frontend calls `authManager.refreshTokens()` to turn the cookie back into an access token.
- A session lasts 30 days after its last use by default (`SessionIdleMinutes`), and can have a hard limit from
  the first sign-in (`SessionAbsoluteMinutes`).
- A rotated cookie that is used again after a short grace period (`RotationGraceSeconds`, 10 by default) is
  treated as stolen, and the user's sessions are revoked. The grace period covers two tabs refreshing at once.

The options are in [Backend setup](/docs/backend/setup/#configuration).
