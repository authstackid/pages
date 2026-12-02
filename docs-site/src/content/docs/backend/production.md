---
title: Going to production
description: "What to set and check before AuthStack's backend serves real users: the store, secrets, addresses, several instances, email, logging and the log lines to watch."
---

## The store

The in-memory store forgets every user and session on a restart, and
each instance has its own. Choose a store that keeps them; see
[Storage](/docs/backend/storage/). Each needs something of you:

- **DynamoDB:** the nine tables, and time to live on five of them; see
  [DynamoDB](/docs/backend/storage/dynamodb/).
- **EF Core:** the schema, made with migrations in a shared database, and
  a scheduled delete of expired rows; see
  [EF Core](/docs/backend/storage/ef-core/).
- **Redis:** version 6.2 or later, without cluster mode; see
  [Redis](/docs/backend/storage/redis/).

## Secrets

- **`JwtSecret`**: at least 32 characters from a random source, such as
  `openssl rand -base64 32`, and the same on every instance. Keep it, and
  every `ClientSecret`, out of the files you commit: environment variables
  or a secret store, as for any ASP.NET Core setting.
- **Changing `JwtSecret`** ends every access token and every sign-in
  through a provider that is in progress: a key derived from it signs the
  state tokens.
  Sessions survive, so a signed-in person gets a new access token at the
  next `/refresh`.
- **`LicenseKey`**: the key from the portal; see
  [License](/docs/license/#setting-the-license-key).

## Addresses

- **`BackendUrl` and `FrontendUrl`** are the public origins, on `https`,
  and `BackendUrl` has no path. Register
  `{BackendUrl}/{prefix}/oauth/callback` with each provider exactly as it
  comes out. An app on several sites sets them for each site in `Sites`,
  and registers each site's callback; see
  [Several sites, one backend](/docs/backend/hosting/#several-sites-one-backend).
- **HTTPS**: the cookies are `Secure`, so the browser must reach the site
  over it.
- **One site**: the frontend and the API on the same registrable domain,
  since the cookies are `SameSite=Lax`, and a CORS policy with credentials
  when they are on two origins. See
  [Origins, proxies and path bases](/docs/backend/hosting/).

## Several instances

Every record is in the store and every token is checked with `JwtSecret`,
so any instance can serve any request: a sign-in can start on one and
come back to another, with no sticky sessions. Three things are kept per
process:

- the [lock gate](/docs/backend/hooks/#the-lock-gate)'s "not locked"
  answers, for 15 seconds;
- each provider's discovery document and signing keys;
- how long an email takes to send, which a locked address waits instead
  of getting one.

## Email

- **Send a real email** from the deployed app before going live: the
  sender's settings are checked only as far as `Host` or `Region`.
- **A failed delivery answers `200`** like a sent one, so the log is the
  only sign of it; see [Email](/docs/backend/email/#when-a-send-fails).
- **The magic link's send limit** counts per address. Add a limit per client
  in your gateway or middleware; see [Limits](/docs/backend/email/#limits).

## Logging

- Leave `Microsoft.AspNetCore` at `Warning`, as the default template sets
  it, and turn off `EnableSensitiveDataLogging()` and
  `IdentityModelEventSource.ShowPII`; see
  [Your logs](/docs/concepts/security/#your-logs).
- These lines are worth an alert:

| Level | Line starts | Means |
|---|---|---|
| Warning | `AuthStack license:` | The license key is missing, wrong or expired. Logged at startup, and once when a key runs out |
| Error | `Magic-link email delivery failed` | An email was not sent, and the person was told it was |
| Error | `Magic-link template build failed` | Your template threw; the request answered `500` |
| Error | `OAuth provider error during code exchange`, `OIDC id_token validation failed` | Sign-ins with that provider fail with `provider_error` |
| Warning | `Could not start a sign-in with provider` | The provider's discovery document could not be fetched |
| Warning | `[refresh] 401 reason=session_rotated_replayed` | An old refresh cookie came back after the grace period, and the user's sessions were revoked as stolen |
| Warning | `Provider identity changed for user` | A verified address arrived from a different provider account than before |
| Warning | `Stats counter update failed`, `Audit log write failed` | The statistics or audit store could not be written; sign-in went on |
| Warning | `Could not record the start of a SAML sign-in`, `Could not record the answer to a SAML sign-in` | The SAML attempts store could not be written, such as a DynamoDB table not created; sign-in went on, unrecorded |

## Before you go live

- [ ] A store that keeps its records, set up as its page says.
- [ ] `JwtSecret` random, the same on every instance, out of the repository.
- [ ] `LicenseKey` set.
- [ ] `BackendUrl` and `FrontendUrl` the public `https` origins, or each
  site's in `Sites`, and each provider's callback registered.
- [ ] CORS with credentials, if the frontend is on another origin.
- [ ] A real email sent and received, if magic link is on.
- [ ] A rate limit per client on the sign-in routes.
- [ ] `AllowAccess` names your staff, if the admin area is on.
- [ ] `UseAuthStackLockGate()` on your own routes, if a lock must take
  effect before access tokens run out.
