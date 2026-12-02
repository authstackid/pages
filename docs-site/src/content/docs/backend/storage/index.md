---
title: Storage
description: "Choose where AuthStack keeps users, sessions and short-lived sign-in state: in memory, DynamoDB, EF Core, Redis or your own store, and what each needs."
---

AuthStack keeps its records in a store you choose when you register it. A
store is a set of small interfaces, and the package ships four
implementations of them.

| Record | Lives how long | Used for |
|---|---|---|
| Users | Permanent | Who has an account |
| Passkey credentials | Permanent | The public key of each passkey |
| Sessions | Until idle or absolute expiry | One per signed-in device, and a short marker after each rotation |
| States | 10 minutes | A sign-in through a provider: its PKCE verifier, then the finished sign-in or the new person's registration until the frontend takes it |
| Magic link tokens | The token's lifetime | The hash of each link sent, and a count of links per address for the send limit |
| Passkey challenges | 5 minutes | A passkey sign-in, or the adding of a passkey, in progress |
| Statistics | Permanent | Counters for the admin dashboard |
| Audit entries | Permanent | What admins did to a user |
| SAML attempts | The last 200 per SAML provider | What the admin area's SAML page reads to say which side of a setup is wrong |
| SAML providers | Permanent | The SAML providers added in the admin area |

What each registration covers:

| Registration | Users and passkeys | Sessions, states, magic links, challenges | Statistics and audit | SAML attempts | SAML providers |
|---|---|---|---|---|---|
| `AddInMemoryStores()` | yes | yes | yes | yes | yes |
| `AddDynamoStores(…)` | yes | yes | yes | yes | yes |
| `AddAllStoresEfCore(…)` | yes | yes | yes | yes | yes |
| `AddUserStoreEfCore(…)` | yes | no | no | no | yes |
| `AddEphemeralStoresEfCore(…)` | no | yes | no | yes | no |
| `AddEphemeralStoresRedis(…)` | no | yes | no | yes | when no store call before it registered one |

SAML attempts are written, and SAML providers read, only with the admin area on. The providers are kept for good, so
with `AddUserStoreEfCore()` beside `AddEphemeralStoresRedis()` they go in EF Core, whichever is called first.

You can pair a user store with an ephemeral one, such as
`AddUserStoreEfCore()` with `AddEphemeralStoresRedis()`. Statistics and the
audit log then go nowhere, and the [admin area](/docs/backend/admin/) shows
no counters and no activity; use `AddAllStoresEfCore` or `AddDynamoStores`
to keep them.

## Choosing one

| Store | Several instances | What you look after |
|---|---|---|
| In memory | No: each process has its own, and a restart forgets it all | Nothing |
| DynamoDB | Yes | Ten tables you create, and time to live on five of them |
| EF Core, every store | Yes | The schema, and a scheduled delete of expired rows |
| EF Core users, Redis for the rest | Yes | The user tables, and a Redis 6.2 or later that is not a cluster |
| Your own | As you build it | Each interface's contract |

With a shared store, every instance of the app reads and writes the same
records, so any number of them serve the same users. Every built-in
registration, alone or paired as above, gives the
[admin area](/docs/backend/admin/) the listings it needs.

## In memory

```csharp
builder.Services.AddAuthStack(builder.Configuration)
    .AddInMemoryStores();
```

Everything lives in the process, so a restart signs everyone out and forgets
every user. It is for development and tests, and it does not work across
more than one instance.

## DynamoDB

`AddDynamoStores` keeps every record in DynamoDB, in nine tables you
create. The tables, the commands that create them and the time to live
they need are on [DynamoDB](/docs/backend/storage/dynamodb/).

## EF Core

`AddAllStoresEfCore` keeps every record in SQLite, PostgreSQL or SQL
Server through EF Core, and `AddUserStoreEfCore` and
`AddEphemeralStoresEfCore` keep a part of them. The schema, migrations
and the rows to delete on a schedule are on
[EF Core](/docs/backend/storage/ef-core/).

## Redis

`AddEphemeralStoresRedis` keeps the short-lived records in Redis, where
they expire on their own, beside a user store. What it needs is on
[Redis](/docs/backend/storage/redis/).

## Your own store

Each record type has an interface of its own, and you can implement any of
them. What each one has to do is on
[Your own store](/docs/backend/storage/custom/).
