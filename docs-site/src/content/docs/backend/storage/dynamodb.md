---
title: DynamoDB storage
description: "Keep AuthStack's users, sessions and sign-in state in DynamoDB: the options, the ten tables with their keys and indexes, and the commands that create them."
---

## Registration

```csharp
builder.Services.AddAuthStack(builder.Configuration)
    .AddDynamoStores(o => o.TablePrefix = "myapp-");
```

`AddDynamoStores` keeps every record in DynamoDB: users, passkeys,
sessions, states, magic links, challenges, statistics, audit, SAML
attempts and the SAML providers added in the admin area. It
creates its own DynamoDB client, with credentials from the standard AWS
chain (environment variables, the shared credentials file, an instance
role) and the region from the same chain.

| Option | What it does |
|---|---|
| `TablePrefix` | In front of every table name. Include the separator: `"myapp-"`, not `"myapp"`. Empty by default |
| `ServiceUrl` | Points the client at DynamoDB Local, with placeholder credentials. Leave it empty in production |

## The tables

You create the tables, and the app does not. With the prefix `myapp-`, the
users table is `myapp-authstack-users`, and so on. `ttl` below is the
attribute name for DynamoDB's time to live. Every attribute in a key is a
string (`S`), and every index projects all attributes.

| Table | Partition key | Sort key | Index | TTL |
|---|---|---|---|---|
| `authstack-users` | `userId` (S) | none | `email-index` on `email` (S); `created-index` on `kind` (S) and `createdAt` (S) | no |
| `authstack-sessions` | `sessionId` (S) | none | `userId-index` on `userId` (S) | `ttl` |
| `authstack-states` | `stateToken` (S) | none | none | `ttl` |
| `authstack-magic-tokens` | `tokenHash` (S) | none | none | `ttl` |
| `authstack-passkey-credentials` | `credentialId` (S) | none | `userId-index` on `userId` (S) | no |
| `authstack-passkey-challenges` | `challengeId` (S) | none | none | `ttl` |
| `authstack-stats` | `period` (S) | none | none | `ttl` |
| `authstack-audit` | `userId` (S) | `auditId` (S) | none | no |
| `authstack-saml-attempts` | `provider` (S) | `slot` (S) | none | no |
| `authstack-saml-providers` | `id` (S) | none | none | no |

`authstack-magic-tokens` also holds one item per address for the send limit,
under a key that starts `send#` and carries a hash of the address. Its `ttl`
is the end of the window, so it needs no table of its own. The two passkey
tables are needed only when passkeys are configured. Create the statistics
and audit tables with the rest, whether or not the admin area is on. Every
sign-in adds to the statistics. The audit records each lock and unlock, each
session an admin ends, each passkey a user removes, and each passkey refused
as a possible copy.

`authstack-stats` holds one item per period for the counters, and one item
per user and period, with a key that starts `au#`, recording that the user
was active in it. A period's active-user count is a counter on its own item,
so it does not grow with the number of users. Only the per-user items for a
day or a week carry a `ttl`.

`authstack-saml-attempts` holds each SAML provider's last 200 sign-in
attempts, one item per slot (`000` to `199`), and its counter, the item
with slot `next`. It never grows past that, so it needs no TTL. It is
written only with the [admin area](/docs/backend/admin/) on.

`authstack-saml-providers` holds the SAML providers added in the admin area,
one item each, with its version as a number and the provider as JSON. They
are permanent. Create it with the rest: with the admin area on, the app reads
it at startup and for `/providers` and sign-in by address.

Turn on DynamoDB's time to live on `ttl` for the five tables marked above, or
expired records pile up. Users, passkey credentials and audit entries have
no TTL and are permanent, and so are the statistics counters: only the day
and week per-user items expire.

The users, sessions, states and passkey credentials are read by key with a
consistent read, so a read right after a write to the same item sees the
write. The `email-index` on the users table is a global secondary index,
which is always eventually consistent. Each address has an item of its own
in the users table, under a key that starts `uhash#`, which `CreateAsync`
writes with the user to keep two sign-ins from making one address two users.
When the index lists no user for an address, `GetByEmailAsync` reads that
item and finds a user created a moment ago.

DynamoDB deletes an expired item some time after its `ttl`, not at once.
AuthStack does not use a record past its expiry however late it goes, so
the time to live only clears out old items.

## Creating them

The AWS CLI creates all ten with these commands, set for the prefix
`myapp-` and on-demand capacity. The five tables with an index or a sort
key come first:

```bash
P=myapp-

aws dynamodb create-table \
  --table-name ${P}authstack-users \
  --attribute-definitions AttributeName=userId,AttributeType=S AttributeName=email,AttributeType=S \
                          AttributeName=kind,AttributeType=S AttributeName=createdAt,AttributeType=S \
  --key-schema AttributeName=userId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --global-secondary-indexes '[
    {"IndexName":"email-index","KeySchema":[{"AttributeName":"email","KeyType":"HASH"}],"Projection":{"ProjectionType":"ALL"}},
    {"IndexName":"created-index","KeySchema":[{"AttributeName":"kind","KeyType":"HASH"},{"AttributeName":"createdAt","KeyType":"RANGE"}],"Projection":{"ProjectionType":"ALL"}}]'

aws dynamodb create-table \
  --table-name ${P}authstack-sessions \
  --attribute-definitions AttributeName=sessionId,AttributeType=S AttributeName=userId,AttributeType=S \
  --key-schema AttributeName=sessionId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --global-secondary-indexes '[{"IndexName":"userId-index","KeySchema":[{"AttributeName":"userId","KeyType":"HASH"}],"Projection":{"ProjectionType":"ALL"}}]'

aws dynamodb create-table \
  --table-name ${P}authstack-passkey-credentials \
  --attribute-definitions AttributeName=credentialId,AttributeType=S AttributeName=userId,AttributeType=S \
  --key-schema AttributeName=credentialId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --global-secondary-indexes '[{"IndexName":"userId-index","KeySchema":[{"AttributeName":"userId","KeyType":"HASH"}],"Projection":{"ProjectionType":"ALL"}}]'

aws dynamodb create-table \
  --table-name ${P}authstack-audit \
  --attribute-definitions AttributeName=userId,AttributeType=S AttributeName=auditId,AttributeType=S \
  --key-schema AttributeName=userId,KeyType=HASH AttributeName=auditId,KeyType=RANGE \
  --billing-mode PAY_PER_REQUEST

aws dynamodb create-table \
  --table-name ${P}authstack-saml-attempts \
  --attribute-definitions AttributeName=provider,AttributeType=S AttributeName=slot,AttributeType=S \
  --key-schema AttributeName=provider,KeyType=HASH AttributeName=slot,KeyType=RANGE \
  --billing-mode PAY_PER_REQUEST
```

The other five have a partition key and nothing else:

```bash
for table in states:stateToken magic-tokens:tokenHash passkey-challenges:challengeId \
             stats:period saml-providers:id; do
  name=${table%%:*}; key=${table#*:}
  aws dynamodb create-table \
    --table-name ${P}authstack-$name \
    --attribute-definitions AttributeName=$key,AttributeType=S \
    --key-schema AttributeName=$key,KeyType=HASH \
    --billing-mode PAY_PER_REQUEST
done
```

Then turn on time to live for the five tables that carry `ttl`, once each
table is active:

```bash
for name in sessions states magic-tokens passkey-challenges stats; do
  aws dynamodb wait table-exists --table-name ${P}authstack-$name
  aws dynamodb update-time-to-live \
    --table-name ${P}authstack-$name \
    --time-to-live-specification "Enabled=true, AttributeName=ttl"
done
```

Drop the two passkey tables from the commands when the app has no
passkeys.

## The created index

`created-index` is what lets the admin Users page list newest first. Every
user row carries `kind`, set to `user`, which is the index's one partition.
A user saved before the index existed has no `kind`, and the index cannot
see them until an admin runs the one-time setup on the dashboard, or locks
or unlocks them; a sign-in does not write it. See
[Admin area](/docs/backend/admin/#what-it-shows). A new deployment has none
of those rows.
