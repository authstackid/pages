---
title: Redis storage
description: "Keep AuthStack's sessions, sign-in states, magic links and passkey challenges in Redis beside a user store: what it needs, its options and its keys."
---

## Registration

Redis keeps the short-lived records and lets them expire on their own.

```csharp
builder.Services.AddSingleton<IConnectionMultiplexer>(ConnectionMultiplexer.Connect("localhost:6379"));

builder.Services.AddDbContextFactory<AuthStackDbContext>(o => o.UseNpgsql(connectionString));
builder.Services.AddAuthStack(builder.Configuration)
    .AddUserStoreEfCore()
    .AddEphemeralStoresRedis();
```

Register `IConnectionMultiplexer` yourself. `AddEphemeralStoresRedis` covers
sessions, states, magic links, passkey challenges and the record of SAML
attempts, never users, so pair
it with a user store: `AddUserStoreEfCore`, as above, or your own. It keeps
the SAML providers added in the admin area only when no store call before it
registered a store for them; `AddUserStoreEfCore` registers one, so above
they go in EF Core, whichever is called first.
Statistics and the audit log go nowhere in this pairing; see
[Storage](/docs/backend/storage/).

| Option | Default | What it does |
|---|---|---|
| `KeyPrefix` | `authstack:` | In front of every key. Include the separator |
| `RotationTombstoneTtl` | 60 seconds | How long the marker left by a rotated session is kept. Not shorter than `RotationGraceSeconds`: startup refuses it |

## What it needs

- **Redis 6.2 or later.** The stores take a value and delete it in one
  step with `GETDEL`.
- **Redis without cluster mode.** A session and the user's index of
  sessions are written by one script, and their keys carry no hash tag,
  so Redis Cluster would put them in different slots and refuse the
  script.
- **The records stay in Redis only.** A session lasts as long as Redis
  keeps its key, so a Redis that loses its data on a restart signs
  everyone out. When Redis keeps the SAML providers added in the admin
  area, it must persist its data, or a restart loses them.

## Keys

A session is stored under a key with the SHA-256 of its id, and a state
under one with the SHA-256 of its kind and nonce, and the user's index of
sessions lists the same hashes. The id is the refresh cookie and the nonce
stands in for a sign-in, and StackExchange.Redis keeps the key of a failed
command in `Exception.Data`, so neither is in a key. The session record
still holds its id, where the store reads it back; a state's record holds no
nonce.

| Key, after `KeyPrefix` | Holds |
|---|---|
| `session:<hash>` | A session or a rotation marker |
| `user_sessions:<userId>` | The hashes of the user's sessions |
| `state:<hash>` | A PKCE verifier, a finished sign-in, an extension's finished sign-in or a pending registration |
| `jti:<id>` | A spent state token's id, for 5 minutes |
| `magiclink:<tokenHash>` | A magic link token, until it is used or expires |
| `magiclink_sends:<email>` | The count of links sent to an address |
| `passkey_challenge:<challengeId>` | A passkey challenge |
| `saml_attempts:<provider>` | A SAML provider's last 200 sign-in attempts, with the admin area on: a hash with three fields per slot. It never grows past that, so it has no expiry |
| `saml_attempts_next:<provider>` | The counter that picks the next slot |
| `saml_providers` | The SAML providers added in the admin area, when Redis keeps them: a hash with two fields per provider, `<id>` with the provider as JSON and `<id>:version`. No expiry |

The `magiclink_sends:` key carries an address, and a
`passkey_challenge:` key its challenge id; see
[Your logs](/docs/concepts/security/#your-logs).
