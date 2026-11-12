---
title: Storage
description: "Where AuthStack keeps users, sessions and short-lived sign-in state: in memory, DynamoDB, EF Core, Redis or your own store, with the schema for each."
---

AuthStack keeps its records in a store you choose when you register it. A store is a set of small interfaces, and the
package ships four implementations of them.

| Record | Lives how long | Used for |
|---|---|---|
| Users | Permanent | Who has an account |
| Passkey credentials | Permanent | The public key of each passkey |
| Sessions | Until idle or absolute expiry | One per signed-in device, and a short marker after each rotation |
| States | 10 minutes | A sign-in through a provider: its PKCE verifier, then the finished sign-in or the new person's registration until the frontend takes it |
| Magic link tokens | The token's lifetime | The hash of each link sent, and a count of links per address for the send limit |
| Passkey challenges and email codes | 5 and 10 minutes | A sign-in or sign-up in progress, and the count of codes per address |
| Statistics | Permanent | Counters for the admin dashboard |
| Audit entries | Permanent | What admins did to a user |

What each registration covers:

| Registration | Users and passkeys | Sessions, states, magic links, challenges | Statistics and audit |
|---|---|---|---|
| `AddInMemoryStores()` | yes | yes | yes |
| `AddDynamoStores(…)` | yes | yes | yes |
| `AddAllStoresEfCore(…)` | yes | yes | yes |
| `AddUserStoreEfCore(…)` | yes | no | no |
| `AddEphemeralStoresEfCore(…)` | no | yes | no |
| `AddEphemeralStoresRedis(…)` | no | yes | no |

You can pair a user store with an ephemeral one, such as `AddUserStoreEfCore()` with `AddEphemeralStoresRedis()`.
Statistics and the audit log then go nowhere, and the [admin area](/docs/backend/admin/) shows no counters and no
activity; use `AddAllStoresEfCore` or `AddDynamoStores` to keep them.

## In memory

```csharp
builder.Services.AddAuthStack(builder.Configuration)
    .AddInMemoryStores();
```

Everything lives in the process, so a restart signs everyone out and forgets every user. It is for development and
tests, and it does not work across more than one instance.

## DynamoDB

```csharp
builder.Services.AddAuthStack(builder.Configuration)
    .AddDynamoStores(o => o.TablePrefix = "myapp-");
```

`AddDynamoStores` creates its own DynamoDB client, with credentials from the standard AWS chain (environment
variables, the shared credentials file, an instance role) and the region from the same chain.

| Option | What it does |
|---|---|
| `TablePrefix` | In front of every table name. Include the separator: `"myapp-"`, not `"myapp"` |
| `ServiceUrl` | Points the client at DynamoDB Local, with placeholder credentials. Leave it empty in production |

You create the tables, and the app does not. With the prefix `myapp-`, these are the tables, and `ttl` below is the
attribute name for DynamoDB's time to live:

| Table | Partition key | Sort key | Index | TTL |
|---|---|---|---|---|
| `authstack-users` | `userId` (S) | none | `email-index` on `email` (S); `created-index` on `kind` (S) and `createdAt` (S) | no |
| `authstack-sessions` | `sessionId` (S) | none | `userId-index` on `userId` (S) | `ttl` |
| `authstack-states` | `stateToken` (S) | none | none | `ttl` |
| `authstack-magic-tokens` | `tokenHash` (S) | none | none | `ttl` |
| `authstack-passkey-credentials` | `credentialId` (S) | none | `userId-index` on `userId` (S) | no |
| `authstack-passkey-challenges` | `challengeId` (S) | none | none | `ttl` |
| `authstack-passkey-email-codes` | `email` (S) | none | none | `ttl` |
| `authstack-stats` | `period` (S) | none | none | `ttl` |
| `authstack-audit` | `userId` (S) | `auditId` (S) | none | no |

`authstack-magic-tokens` also holds one item per address for the send limit, under a key that starts `send#` and
carries a hash of the address. Its `ttl` is the end of the window, so it needs no table of its own. The three passkey
tables are needed only when passkeys are configured. The statistics and audit tables are written
on every sign-in and every admin action whether or not the admin area is on, so create them with the rest.

`authstack-stats` holds one item per period for the counters, and one item per user and period, with a key that
starts `au#`, recording that the user was active in it. A period's active-user count is a counter on its own item,
so it does not grow with the number of users. Only the per-user items for a day or a week carry a `ttl`.

Turn on DynamoDB's time to live on `ttl` for the six tables marked above, or expired records pile up. Users,
passkey credentials and audit entries have no TTL and are permanent, and so are the statistics counters: only the
day and week per-user items expire.

The users, sessions, states and passkey credentials are read by key with a consistent read, so a read right after a
write to the same item sees the write. The `email-index` on the users table is a global secondary index, which is
always eventually consistent. Each address has an item of its own in the users table, under a key that starts `uhash#`,
which `CreateAsync` writes with the user to keep two sign-ins from making one address two users. When the index lists
no user for an address, `GetByEmailAsync` reads that item and finds a user created a moment ago.

The AWS CLI creates them like this (shown for the users and sessions tables; the others follow the same shape from the
table above):

```bash
aws dynamodb create-table \
  --table-name myapp-authstack-users \
  --attribute-definitions AttributeName=userId,AttributeType=S AttributeName=email,AttributeType=S \
                          AttributeName=kind,AttributeType=S AttributeName=createdAt,AttributeType=S \
  --key-schema AttributeName=userId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --global-secondary-indexes '[
    {"IndexName":"email-index","KeySchema":[{"AttributeName":"email","KeyType":"HASH"}],"Projection":{"ProjectionType":"ALL"}},
    {"IndexName":"created-index","KeySchema":[{"AttributeName":"kind","KeyType":"HASH"},{"AttributeName":"createdAt","KeyType":"RANGE"}],"Projection":{"ProjectionType":"ALL"}}]'

aws dynamodb create-table \
  --table-name myapp-authstack-sessions \
  --attribute-definitions AttributeName=sessionId,AttributeType=S AttributeName=userId,AttributeType=S \
  --key-schema AttributeName=sessionId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --global-secondary-indexes '[{"IndexName":"userId-index","KeySchema":[{"AttributeName":"userId","KeyType":"HASH"}],"Projection":{"ProjectionType":"ALL"}}]'

aws dynamodb update-time-to-live \
  --table-name myapp-authstack-sessions \
  --time-to-live-specification "Enabled=true, AttributeName=ttl"
```

### The created index

`created-index` is what lets the admin Users page list newest first. Every user row carries `kind`, set to `user`,
which is the index's one partition. A user saved before the index existed has no `kind`, and the index cannot see
them until they sign in again or an admin runs the one-time setup on the dashboard; see
[Admin area](/docs/backend/admin/#what-it-shows). A new deployment has none of those rows.

## EF Core

EF Core keeps the records in any relational database you have an EF Core provider for. The package brings
EF Core's relational library and no provider: you add the one you use. The package's own tests run on SQLite.

```csharp
builder.Services.AddDbContextFactory<AuthStackDbContext>(o => o.UseNpgsql(connectionString));

builder.Services.AddAuthStack(builder.Configuration)
    .AddAllStoresEfCore(o => o.TablePrefix = "authstack_");
```

Register the context factory yourself; without it the first store that needs it fails with
`No service for type IDbContextFactory<AuthStackDbContext>`.

| Method | Registers |
|---|---|
| `AddAllStoresEfCore` | Every store: users, sessions, states, magic links, passkey credentials, challenges, statistics and audit |
| `AddUserStoreEfCore` | The user store and the passkey credential store, which must outlive a session |
| `AddEphemeralStoresEfCore` | Sessions, states, magic links, challenges and email codes |

Each takes an optional `Action<EfCoreOptions>`:

| Option | Default | What it does |
|---|---|---|
| `TablePrefix` | `authstack_` | In front of every table name. Include the separator |
| `RotationTombstoneTtl` | 60 seconds | How long the marker left by a rotated session is kept. Not shorter than `RotationGraceSeconds`: startup refuses it |

The tables are `users`, `sessions`, `states`, `magic_link_tokens`, `jti_nonces`, `stats`, `stats_active_users`,
`audit_entries`, `passkey_credentials`, `passkey_challenges` and `passkey_email_codes`, each with the prefix, and
`magic_link_sends`, which counts links per address. A database made before that table existed needs it added:
`EnsureCreated` only creates a database that is not there yet.

**You create the schema.** The package ships no migrations. For a new database, call `EnsureCreated` once at
startup:

```csharp
await using (var db = await app.Services
    .GetRequiredService<IDbContextFactory<AuthStackDbContext>>().CreateDbContextAsync())
{
    await db.Database.EnsureCreatedAsync();
}
```

Or add `AuthStackDbContext` to your own migrations. Expired short-lived rows are not deleted for you: sweep the
`states`, `magic_link_tokens`, `magic_link_sends`, `passkey_challenges`, `passkey_email_codes`, `jti_nonces` and `sessions` tables on a
schedule by their expiry columns, or use Redis for the short-lived records.

`stats_active_users` has one row for each user and each period they sign in during, and no expiry column. A row for a
day (`Period` like `2026-11-09`) or a week (`2026-W45`) matters only while that period is current, so delete the ones
more than a week old. DynamoDB's time to live expires them a day after the period ends. Keep the rows for a month, a
year and `all-time`: they are what those periods count. A period's active-user figure is a count of its rows, so
sweeping an old day or week lowers that period's figure, which the dashboard does not show: it reads the current period.

## Redis

Redis keeps the short-lived records and lets them expire on their own.

```csharp
builder.Services.AddSingleton<IConnectionMultiplexer>(ConnectionMultiplexer.Connect("localhost:6379"));

builder.Services.AddDbContextFactory<AuthStackDbContext>(o => o.UseNpgsql(connectionString));
builder.Services.AddAuthStack(builder.Configuration)
    .AddUserStoreEfCore()
    .AddEphemeralStoresRedis();
```

Register `IConnectionMultiplexer` yourself. Redis 6.2 or later is required. It covers sessions, states, magic links and
passkey challenges, never users, so pair it with a user store.

A session is stored under a key with the SHA-256 of its id, and a state under one with the SHA-256 of its kind and nonce, and the
user's index of sessions lists the same hashes. The id is the refresh cookie and the nonce stands in for a sign-in, and
StackExchange.Redis keeps the key of a failed command in `Exception.Data`, so neither is in a key. The session record
still holds its id, where the store reads it back; a state's record holds no nonce.

| Option | Default | What it does |
|---|---|---|
| `KeyPrefix` | `authstack:` | In front of every key. Include the separator |
| `RotationTombstoneTtl` | 60 seconds | How long the marker left by a rotated session is kept. Not shorter than `RotationGraceSeconds`: startup refuses it |

## Your own store

Each record type has its own interface in `AuthStackId.AuthStack.Storage`. Implement the ones you need and register
them after the built-in call, so yours is the registration that wins.

| Interface | Holds |
|---|---|
| `IAuthStackUserStore` | Users: `GetAsync`, `GetByEmailAsync`, `CreateAsync`, `SaveAsync`, and `RecordSignInAsync` |
| `IAuthStackSessionStore` | Sessions: create, get, mark rotated, and delete by session, by user, or by passkey (`DeleteAllForCredentialAsync`) |
| `IAuthStackStateStore` | A sign-in through a provider, in four kinds with operations of their own: the PKCE verifier (`SaveCodeVerifierAsync`, `TakeCodeVerifierAsync`), the finished sign-in (`SaveSignInAsync`, `TakeSignInAsync`), the same for a browser extension (`SaveExtensionSignInAsync`, `TakeExtensionSignInAsync`) and the new person's registration (`SaveRegistrationAsync`, `GetRegistrationAsync`, `MarkEmailRevealedAsync`, `TakeRegistrationAsync`). Also the spent state token ids (`TryMarkStateJtiConsumedAsync`) |
| `IAuthStackMagicLinkStore` | Magic link tokens and sends: `StoreAsync`; `ConsumeAsync`, which must be atomic so a link works once; and `TryCountSendAsync`, which must be atomic too, counts one send per address and says no once the limit is reached |
| `IAuthStackCredentialStore` | Passkey credentials, including `RenameAsync` and `DeleteAsync` |
| `IAuthStackChallengeStore` | Passkey challenges and email codes |
| `IAuthStackStatsStore` | The dashboard's counters |
| `IAuthStackAuditStore` | Admin actions against a user |
| `IAuthStackUserQuery` | Listing and finding users, for the admin Users page |
| `IAuthStackSessionQuery` | A user's active sessions, for the admin User page |
| `IAuthStackUserReindex` | Optional. A store whose newest-first listing depends on an index some rows lack |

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

A state store keeps two records, beside the PKCE verifier, which is a string:

| Record | Properties |
|---|---|
| `CompletedSignIn` | A finished sign-in, the web flow's or an extension's: `UserId`; `SessionId`, the session the refresh cookie gets; `RedirectUrl`, the hook's destination or `null` |
| `PendingRegistration` | `Provider`; `Identity`, the `AuthStackUserInfo` the provider returned (`Email`, `Name`, `VerifiedBy`, `Subject`); `IsEmailRevealed`, set once `/exchange` has answered with the address |

Things a store has to get right:

- A session store keeps the optional `credentialId` that `CreateAsync` receives for a passkey session, on rotated
  markers too, and `DeleteAllForCredentialAsync` deletes every session that passkey signed in, markers included.
- Consuming a magic link token or a challenge, and taking a state, is atomic: two requests with the same value cannot
  both win. For a state that is each `Take` operation: of two calls for one key, only the one that removes it gets the
  value back, and the other gets `null`, as does a key that is unknown or past its expiry. A read followed by a delete
  is not that, since two requests can both read before either deletes. Redis does it with `GETDEL`, DynamoDB with a
  conditional `DeleteItem` that returns the old item, and a SQL store with a delete whose row count says who won.
- A state store keeps its four kinds apart: a key saved as a verifier, a sign-in, an extension's sign-in or a
  registration is found only as that kind. An extension's key can be worked out from its nonce and its PKCE challenge,
  neither of them secret, so a store that took it for a web sign-in would hand the sign-in to anyone with both,
  without the extension's verifier. The built-in stores put each kind under a key prefix of its own. A state lives 10 minutes, and one past
  that is not handed out, however late the store deletes it.
- Counting a magic link send is atomic too. `TryCountSendAsync` counts one send for the address and returns `false`,
  counting nothing, once the address has had `MaxSends` within the window, which starts at the first send in it. Two
  requests at the limit cannot both get a `true`. The address is counted whether or not it has an account.
- A sign-in is recorded with `RecordSignInAsync`, which writes the user's last login and provider identities and nothing
  else, and does nothing for an id that is not stored. `SaveAsync` writes the whole record, so a sign-in that used it
  would put back a lock that an admin set while the sign-in waited on its provider.
- The two query interfaces are needed only for the admin area. Turning it on without them stops the app at startup,
  with a message that names the missing one.
- Statistics and audit have default no-op implementations. A store that does not provide them leaves the admin area
  without counters and activity, and nothing else.
