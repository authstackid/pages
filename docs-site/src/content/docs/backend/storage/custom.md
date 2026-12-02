---
title: Your own store
description: "Implement AuthStack's storage interfaces yourself: which ones each feature needs, and what each method must do, atomically, for sign-in to stay safe."
---

## Registering it

Each record type has its own interface in `AuthStackId.AuthStack.Storage`.
Implement the ones you need and register them after the built-in call, so
yours is the registration that wins.

```csharp
builder.Services.AddAuthStack(builder.Configuration)
    .AddEphemeralStoresRedis();
builder.Services.AddSingleton<IAuthStackUserStore, AppUserStore>();
builder.Services.AddSingleton<IAuthStackUserQuery, AppUserStore>();
builder.Services.AddSingleton<IAuthStackCredentialStore, AppCredentialStore>();
```

A registration replaces one interface only. A built-in call registers
several, so a store of yours that replaces `IAuthStackUserStore` after
`AddInMemoryStores()` leaves the in-memory `IAuthStackUserQuery` in place,
and the two answer from different records. Register every interface your
records back.

| Interface | Holds | Needed for |
|---|---|---|
| `IAuthStackUserStore` | Users | Every sign-in |
| `IAuthStackUserQuery` | Listing and finding users | Magic link, which finds a locked address with it, and the admin area |
| `IAuthStackSessionStore` | Sessions and rotation markers | Every sign-in |
| `IAuthStackSessionQuery` | A user's active sessions | The admin area |
| `IAuthStackStateStore` | A sign-in through a provider, and spent state token ids | OAuth, OIDC and SAML. Register one in every app: their routes are always mapped |
| `IAuthStackMagicLinkStore` | Magic link tokens and send counts | Magic link |
| `IAuthStackCredentialStore` | Passkey credentials | Passkeys |
| `IAuthStackChallengeStore` | Passkey challenges | Passkeys |
| `IAuthStackStatsStore` | The dashboard's counters | Optional |
| `IAuthStackAuditStore` | Admin actions against a user | Optional |
| `IAuthStackSamlAttemptStore` | Each SAML provider's last 200 sign-in attempts | Optional; the admin area's SAML page |
| `IAuthStackSamlProviderStore` | The SAML providers added in the admin area | Optional; adding SAML providers in the admin area |
| `IAuthStackUserReindex` | Fixing rows an index can't see | Optional; only a store whose newest-first listing depends on an index some rows lack |

The two query interfaces are part of every built-in user and session
store. Turning on the admin area without them stops the app at startup,
with a message that names the missing one. Statistics, audit and SAML
attempts have default no-op implementations: a store that does not provide
them leaves the admin area without counters, activity and attempts, and
nothing else. Without an `IAuthStackSamlProviderStore`, which has no
default, the admin area lists the SAML providers of your settings and adds
none.

## Atomic steps

Several methods decide which of two concurrent requests wins, and must do
it in one atomic step: a conditional write, a delete whose row count says
who won, or a script. A read followed by a write is not that, since two
requests can both read before either writes.

| Method | The one request that wins |
|---|---|
| `IAuthStackUserStore.CreateAsync` | Makes the user; any other for the same address throws |
| `IAuthStackSessionStore.MarkRotatedAsync` | Rotates the session and gets `true` |
| Each `Take` of `IAuthStackStateStore` | Removes the value and gets it; the other gets `null` |
| `IAuthStackStateStore.TryMarkStateJtiConsumedAsync` | Gets `true`; a second call for the id gets `false` |
| `IAuthStackMagicLinkStore.ConsumeAsync`, `IAuthStackChallengeStore.ConsumeAsync` | Gets the token or challenge; the other gets `null` |
| `IAuthStackMagicLinkStore.TryCountSendAsync` | Is counted while the address is under its limit; past it, every request gets `false` |
| `IAuthStackCredentialStore.CreateAsync` | Stores the credential; any other with the same id throws |
| `IAuthStackSamlAttemptStore.NextSlotAsync` | Moves the provider's counter on and gets its own slot: two calls never get the same one until the counter has gone round |
| `IAuthStackSamlAttemptStore.AnswerAsync` | Puts its answer on the attempt and gets `true`, only while the slot holds that attempt and it has no answer; the other gets `false` |
| `IAuthStackSamlProviderStore.CreateAsync` | Stores the provider at version 1 and gets it; another with the same id gets `null` |
| `IAuthStackSamlProviderStore.UpdateAsync` | Stores its change at the next version and gets it, only while the stored provider is at the version the change was made on; the other gets `null` |

## Users

- **Addresses.** An address reaches the store as the sign-in method gives
  it, and a provider can send capitals. `GetByEmailAsync` and
  `CreateAsync` compare and store it lower-cased, as the built-in stores
  do, or the same person becomes two users.
- **`CreateAsync`** throws `InvalidOperationException` when the address
  already has a user, also when another create for it is running. That is
  how a sign-up that loses the race answers `409` with
  `registration_conflict`, and how two clicks of one magic link end in one
  account.
- **`RecordSignInAsync`** writes the user's `LastLoginAt` and `Identities`
  and nothing else, and does nothing for an id that is not stored.
  `SaveAsync` writes the whole record, which a lock and an unlock use; a
  sign-in that used it would put back a lock that an admin set while the
  sign-in waited on its provider.
- **`IAuthStackUserQuery`**: `ListNewestFirstAsync` gives a page of
  `pageSize` users, 25 by default, newest first, with a cursor for the
  next page and `null` on the last.
  `FindByEmailAsync` matches the address exactly, without regard to case.

## Sessions

- **`CreateAsync`** makes a live session whose `ExpiresAt` is
  `SessionIdleMinutes` from now, and keeps the `loginAt` and the optional
  `credentialId` it receives. A refresh makes a new session each time, so
  the idle limit moves forward with use.
- **`MarkRotatedAsync`** turns a live session into a marker, recording
  `SuccessorSessionId` and `RotatedAt`, in one conditional write. It
  returns `false` when the session is already a marker or is gone. Keep
  the marker at least `RotationGraceSeconds`: a replay inside the grace is
  forwarded to the successor through it.
- **`DeleteAllForUserAsync`** deletes the user's sessions and markers, and
  **`DeleteAllForCredentialAsync`** those a passkey signed in, markers
  included, and leaves the user's other sessions.
- **`IAuthStackSessionQuery.GetActiveSessionsAsync`** lists the sessions
  that are neither markers nor expired, newest sign-in first.

A session is an `AuthStackSession`, which a store reads and writes:

| Property | What it is |
|---|---|
| `SessionId` | The opaque random id the refresh cookie holds |
| `UserId`, `Provider` | Whose it is, and the method that signed it in: a provider id, `magic-link` or `passkey` |
| `CreatedAt`, `ExpiresAt` | ISO 8601. `ExpiresAt` moves forward with each refresh, within the absolute limit |
| `LoginAt` | The original sign-in, carried through every rotation, so the absolute limit can be enforced |
| `CredentialId` | The passkey that signed it in, or `null`. Carried through every rotation |
| `IsRotated` | `true` for the marker a rotation leaves behind, kept briefly so reuse of the old cookie can be told from a replay |
| `SuccessorSessionId`, `RotatedAt` | On a marker: the session that replaced it and when, so a replay inside the grace period is forwarded to it |

## States

`IAuthStackStateStore` keeps a sign-in through a provider, in five kinds
with operations of their own: the PKCE verifier (`SaveCodeVerifierAsync`,
`TakeCodeVerifierAsync`), the SAML request sent to an IdP
(`SaveSamlRequestAsync`, `TakeSamlRequestAsync`), the finished sign-in
(`SaveSignInAsync`, `TakeSignInAsync`), the same for a browser extension
(`SaveExtensionSignInAsync`, `TakeExtensionSignInAsync`) and the new
person's registration (`SaveRegistrationAsync`, `GetRegistrationAsync`,
`MarkEmailRevealedAsync`, `TakeRegistrationAsync`).

- A state store keeps its five kinds apart: a key saved as a verifier, a
  SAML request, a sign-in, an extension's sign-in or a registration is found
  only as that kind. An extension's key can be worked out from its nonce and
  its PKCE challenge, neither of them secret, so a store that took it for a
  web sign-in would hand the sign-in to anyone with both, without the
  extension's verifier. The built-in stores put each kind under a key prefix
  of its own.
- A state lives 10 minutes, and one past that is not handed out, however
  late the store deletes it.
- `GetRegistrationAsync` reads a registration and leaves it, since
  `/exchange` answers with it before `/register` takes it.
- `TryMarkStateJtiConsumedAsync` records a spent state token's id for the 5
  minutes the token is valid.

A state store keeps three records, beside the PKCE verifier, which is a string:

| Record | Properties |
|---|---|
| `CompletedSignIn` | A finished sign-in, the web flow's or an extension's: `UserId`; `SessionId`, the session the refresh cookie gets; `RedirectUrl`, the hook's destination or `null` |
| `PendingSamlRequest` | `Provider`, the SAML provider the request went to; `CsrfHash`, the SHA-256 in hex of the token in the request's CSRF cookie. Kept under the AuthnRequest's id |
| `PendingRegistration` | `Provider`; `Identity`, the `AuthStackUserInfo` the provider returned (`Email`, `Name`, `VerifiedBy`, `Subject`); `IsEmailRevealed`, set once `/exchange` has answered with the address |

## Magic links

- `StoreAsync` keeps a token under its `TokenHash`, the SHA-256 of the
  token in the link; the token itself is never stored.
- `ConsumeAsync` returns the token once, and `null` for one that is
  unknown, used or past its `ExpiresAt`.
- `TryCountSendAsync` counts one send for the address and returns `false`,
  counting nothing, once the address has had `MaxSends` within the window,
  which starts at the first send in it. The address is counted whether or
  not it has an account.

## Passkeys

- **`IAuthStackCredentialStore.CreateAsync`** throws
  `InvalidOperationException` for a credential id that is already stored.
  `GetForUserAsync` lists a user's passkeys oldest first. `RenameAsync`
  and `DeleteAsync` do nothing for a passkey that is gone.
- **`IAuthStackChallengeStore.ConsumeAsync`** returns a challenge once,
  and `null` for one that is unknown, used or expired.

## Statistics and audit

- `IAuthStackStatsStore.IncrementAsync` adds to a counter of a period, and
  `SetAsync` overwrites one, for the dashboard's one-time rebuild.
  `RecordActiveUserAsync` marks a user active in each period it is given,
  once however often it is called, and `GetAsync` reports a period's
  `ActiveUsers` as the number of users marked in it.
- `IAuthStackAuditStore.GetForUserAsync` lists a user's entries newest
  first, 50 at most by default.
- A write that fails in either is logged, and the sign-in or the admin
  action that made it goes on.

## SAML attempts

- `IAuthStackSamlAttemptStore.NextSlotAsync` moves the provider's counter
  on by one and returns it modulo `SamlAttemptRing.Size`: a slot from 0 to
  199. The attempt's id carries that slot, and is found by it again.
- `WriteAsync` replaces whatever the slot held, and `GetAsync` returns
  `null` for an empty slot.
- `AnswerAsync` puts the answer on the attempt only while the slot still
  holds that attempt's id and it has no answer, in one atomic step (see
  [Atomic steps](#atomic-steps)).
- `ListAsync` returns a provider's attempts in any order.
- `DeleteAsync` removes a provider's attempts and its counter, when the
  provider is deleted in the admin area; a provider added later under the
  same id starts from slot 0.
- A write that fails is logged, and the sign-in goes on.

## SAML providers

- `IAuthStackSamlProviderStore` keeps each `StoredSamlProvider` whole, by
  its id, which is lower case. Nothing in it is secret.
- `CreateAsync` stores a provider at `Version` 1, and `UpdateAsync` a
  changed copy at the next version, only while the stored one is at the
  copy's `Version`, in one atomic step (see [Atomic steps](#atomic-steps)).
  The store sets the version: a sign-in rebuilds a provider only when its
  version, or its `CreatedAt`, has changed.
- `GetAsync` returns `null` for an id it doesn't have, and `ListAsync`
  returns every provider, those turned off included, in any order.
- `DeleteAsync` returns whether there was a provider to remove.
- With the admin area on, a sign-in through a provider added there reads it
  by id at its start and at its callback, and `/providers` and sign-in by
  address read the list. A store that can't be read fails those requests.
