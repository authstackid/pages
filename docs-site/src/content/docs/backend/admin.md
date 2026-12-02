---
title: Admin area
description: "Turn on AuthStack's built-in admin page for sign-in statistics, a user list, each user's sessions and a lock button, and choose who may open it."
---

The admin area is a page AuthStack serves for you, at `{prefix}/admin` (`/authstack/admin` with the default prefix). It
shows who has signed up and signed in, lists the users and their sessions, and lets an admin lock a user or end their
sessions. It is built from data AuthStack already keeps, and it is off until you turn it on.

## Turn it on

```csharp
builder.Services.AddAuthStack(builder.Configuration)
    .AddDynamoStores(o => o.TablePrefix = "myapp-")
    .AddAdmin(a => a.AllowAccess(ctx =>
        ValueTask.FromResult(ctx.User.FindFirst("email")?.Value == "you@example.com")));
```

`AllowAccess` is the one thing you must supply: a function that gets the request and answers whether this person may
use the area. AuthStack has already checked the person's access token, with its own key, and put its claims on
`ctx.User` (`sub`, `email` and `name`) before it asks, so the function does not depend on your own JWT setup. Answer
from those claims, from a role you look up, or from an allow list.

Without `AllowAccess`, nothing is mapped and the app logs a warning that says so.

For an app with no staff roster of its own, `AccessChecks.LocalRequestsOnly` allows only requests from the machine
itself, so an operator reaches the page through an SSH tunnel or a development box:

```csharp
.AddAdmin(a => a.AllowAccess(AccessChecks.LocalRequestsOnly))
```

A reverse proxy on the same machine connects from the machine too, so every request it passes on would look local.
`LocalRequestsOnly` refuses a request that carries `Forwarded`, `X-Real-IP` or any `X-Forwarded-` header, the headers
a proxy adds to say who it is forwarding for. It also refuses one that carries an `X-Original-` header: an app on
[several sites](/docs/backend/hosting/#several-sites-one-backend) reads the scheme and host with ASP.NET Core's
forwarded headers, which leave one in place of each `X-Forwarded-` header they read. Caddy adds `X-Forwarded-For` by
default; nginx adds one only when its configuration sets it with `proxy_set_header`. A proxy that adds none of them
can't be told apart from a local request, so behind one, write a check of your own.

### Requirements

- **A store that can list users and sessions.** The Users and User pages need `IAuthStackUserQuery` and
  `IAuthStackSessionQuery`. DynamoDB, EF Core (`AddAllStoresEfCore`) and the in-memory stores provide both. With a split
  setup, the user store provides the first (`AddUserStoreEfCore`) and the ephemeral store the second
  (`AddEphemeralStoresEfCore` or `AddEphemeralStoresRedis`). A custom store that lacks one stops the app at startup with
  a message naming it.
- **A store that keeps statistics and the audit log**, for the dashboard's numbers and the User page's activity.
  `AddDynamoStores`, `AddAllStoresEfCore` and `AddInMemoryStores` do. Without one the pages still open, with no
  counters and no activity. See [Storage](/docs/backend/storage/).
- **A store that keeps the record of SAML attempts**, for a SAML provider's page. Every built-in registration but
  `AddUserStoreEfCore` alone does. Without one the page shows the provider's setup and no attempts.
- **A store that keeps SAML providers**, for adding them on the SAML page. `AddDynamoStores`, `AddInMemoryStores`,
  `AddUserStoreEfCore` and `AddAllStoresEfCore` do, and `AddEphemeralStoresRedis` when no store call before it
  registered one. Without one the page lists the providers of your settings only.
- **Bearer tokens.** The page reads the access token from the response to `/refresh`, so `UseAccessTokenCookie`, which
  keeps the token out of the response body, makes the area unusable.

## Signing in to it

There is no separate login. The page calls `{prefix}/refresh` with the person's own session cookie and uses the access
token it gets back, so the person has to be signed in to your app first, in the same browser. If they are not, the
page tells them to sign in to the app and reopen it, and links to your app's address (`FrontendUrl`, or `BackendUrl`
when that is empty; with `Sites`, the frontend of the site the page is served on, or of the first site). If they
are signed in and `AllowAccess` says no, the page says the account has no access, and the API answers `403`.

A locked person is refused before `AllowAccess` is asked: the API answers
`403` with `{ "status": "user_locked" }`. It reads the user on every call,
so an admin who is locked loses the area at their next call, although
their access token is still valid. On a page already open, that call
fails with the page's usual error, such as "Could not load users (403)."
Opened again, the page tells them to sign in to the app, since `/refresh`
refuses a locked user.

The page itself is code with no data, so anyone can load it. Everything it shows comes from the API behind the check.
Every admin response is sent with security headers.

## What it shows

**Dashboard.** Total users, active users for a period you choose (today, this week, this month, this year or all
time) and the number of locked users. An active user is one who signed in during the period; a refresh does not count.
Periods are UTC days, ISO weeks, months and years.

When the area is turned on against users that already exist, the dashboard offers **Rebuild sign-up history**. It
reads every user once and sets the sign-up counts from their creation dates and the number of locked users from
their locks. On DynamoDB it also gives older user rows the attribute the
[created index](/docs/backend/storage/dynamodb/#the-created-index) needs.
Running it again changes nothing. It does not rebuild
the active users: only a user's latest sign-in is stored, so no scan can recover the periods they were active in, and
active-user history starts when the counters do.

**Users.** The newest first, 25 to a page, and a search for an exact email address or user id.

**A user.** The profile, whether they are locked and why, and the provider identities they have signed in with.
Their active sessions, each with a short fingerprint (the session id itself is never shown), the method it signed in
with, when it started and when it expires, and a **Revoke** button. Their activity: what admins did to them. Three
actions:

- **Lock account**, with an optional reason, and **Unlock**. The same lock as `IAuthStackUserAdmin`; see
  [Hooks and the lock](/docs/backend/hooks/#the-lock). Cancelling the reason prompt locks nothing. A reason longer
  than 500 characters is cut. Locking an account that is locked, or unlocking one that is not, changes nothing that is
  recorded: the count of locked users, and who locked the account and when, stay as they were. Locking again does end
  the account's sessions again.
- **Sign out everywhere**, which deletes all the user's sessions without locking them. It asks for confirmation first.
- **Revoke**, which ends one session. It asks for confirmation first.

Each action is recorded: `lock`, `unlock`, `sign_out_everywhere` and `revoke_session`, with who did it and when.
The activity list also shows `passkey_removed`, when a person removes one of their own passkeys, and
`passkey_counter_rejected`, when a passkey that keeps a signature counter
reported one no higher than before.

**Config.** The providers this deployment has set up, with their client ids and whether each is active, a short
fingerprint of each client secret and never the secret, and the session and token settings. Compare a fingerprint
across two environments to tell whether they load the same secret, without either showing it. A provider shown as
*Configured, not active* has credentials but a `Type` AuthStack does not recognise.

**SAML.** Every SAML provider: those from your settings, and those added here, with their email domains, whether
they are on, and how their last sign-in attempt went. **Add a SAML provider** shows the values to give the IdP, then
the provider's fields, and checks a save in full, the IdP's metadata fetched; a provider added here takes effect at
the next sign-in on every instance of your app. See
[Add a provider in the admin area](/docs/saml/#add-a-provider-in-the-admin-area).

A provider's page has the values to give the IdP, what the app trusts, and its last 200 sign-in attempts, each refused
or unanswered one with the side to fix and what to change, and a form that finds an attempt by the reference its error
screen showed; see [Finding the misconfigured side](/docs/saml/#finding-the-misconfigured-side). For a provider added
here it also offers **Edit**, **Turn off** and **Delete**. A provider's name on the Config page opens its page too.

## Linking to it

`<authstack-admin-open>` is a small button that opens `{baseUrl}/admin` in a new tab. It styles itself, so it fits in
a sidebar or settings page without CSS, and takes a `label` (`AuthStack Admin` by default). It draws nothing until
`configure()` has run. See [Components](/docs/frontend/components/#authstack-admin-open).

```ts
import '@authstackid/authstack-ui/admin-open';
```

```html
<authstack-admin-open label="Sign-in admin"></authstack-admin-open>
```
