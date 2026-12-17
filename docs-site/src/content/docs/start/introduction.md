---
title: Introduction
description: "What AuthStack does for an ASP.NET Core backend and its web frontend: the two packages, the ways to sign in, the sessions, storage and the admin area."
---

AuthStack adds sign-in to an ASP.NET Core backend and a web frontend. You
list your providers in `appsettings.json`. The backend runs the sign-in,
issues the sessions and keeps the users. Web components give the frontend
its sign-in, callback and registration screens, and its controls for
passkeys.

It comes as two packages:

| Package | Where | What it is |
|---|---|---|
| `AuthStackId.AuthStack` | NuGet | The backend, for .NET 10: provider flows, sessions, JWT access tokens, storage, the admin area and the endpoints under `/authstack` |
| `@authstackid/authstack-ui` | npm | The frontend: the web components, `authManager`, and the functions for passkeys |

`authstack-ui` depends on AuthStack's endpoint contract, not on .NET, so the
two are documented as layers: backend pages and frontend pages, with the
auth flow between them on its own page.

## Ways to sign in

| Method | Needs | Page |
|---|---|---|
| Google, Microsoft and other OpenID Connect providers | A client id and secret from the provider | [Providers](/docs/providers/) |
| GitHub | A client id and secret from GitHub | [Providers](/docs/providers/) |
| SAML 2.0 identity providers, such as Okta and Entra ID | The IdP's metadata URL and the email domains it signs in | [SAML single sign-on](/docs/saml/) |
| Magic link | A way to send email | [Providers](/docs/providers/#magic-link), [Email](/docs/backend/email/) |
| Passkeys | A relying party id, and magic link or a provider beside them | [Passkey sign-in](/docs/passkeys/sign-in/) |

Whichever way a person signs in, they end up in the same place: the same
user, found by their verified email address, and the same kind of session.

## What else it does

- **Sessions you can end.** Rotating refresh cookies, an access token held
  only in memory, and a lock that stops a user at every sign-in. See
  [Auth flow](/docs/concepts/auth-flow/) and
  [Security](/docs/concepts/security/).
- **Storage of your choice.** DynamoDB, EF Core, Redis for short-lived
  state, or your own. See [Storage](/docs/backend/storage/).
- **An admin area.** Sign-in statistics, a user list, each user's sessions,
  and a lock button. See [Admin area](/docs/backend/admin/).

Next, the [quick start](/docs/start/quick-start/) sets up a working GitHub
sign-in: the backend, then the frontend.
