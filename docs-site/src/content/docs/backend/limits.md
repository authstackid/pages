---
title: Limits and lifetimes
description: "How long each AuthStack token, session, cookie, link and code lasts, the sizes and counts the backend allows, and which of them a setting changes."
---

## Lifetimes

| What | Lasts | Setting |
|---|---|---|
| Access token | 15 minutes, accepted for 5 more by the clock skew | `AccessTokenMinutes` |
| Session | 30 days after its last use | `SessionIdleMinutes` |
| Session, from the first sign-in | No limit | `SessionAbsoluteMinutes` |
| Old refresh cookie after a rotation | 10 seconds, at most 60 | `RotationGraceSeconds` |
| Rotation marker | 5 minutes in memory and on DynamoDB; 60 seconds on EF Core and Redis | `RotationTombstoneTtl` on EF Core and Redis, not below `RotationGraceSeconds` |
| State token, from `/oauth/login` to the callback | 5 minutes | fixed |
| CSRF cookie of a sign-in | 10 minutes | fixed |
| Nonce, from the callback to `/exchange` | 10 minutes | fixed |
| Pending registration and its cookie | 10 minutes | fixed |
| Magic link | 15 minutes | `magic-link` `TokenTtlMinutes` |
| Passkey challenge | 5 minutes | `passkey` `ChallengeTtlMinutes` |
| Passkey email code | 10 minutes | fixed |
| Lock gate's "not locked" answer | 15 seconds per process | `UseAuthStackLockGate(cacheDuration)` |
| Refresh cookie in the browser | `SessionIdleMinutes` | |

How sessions rotate and end is on
[Auth flow](/docs/concepts/auth-flow/#sessions-and-tokens).

## Counts

| What | Limit | Setting |
|---|---|---|
| Magic links to one address | 3 per 10 minutes | `magic-link` `SendLimit` |
| Email codes to one address | 3 per hour | `passkey` `CodeSendLimit` |
| Wrong tries at one email code | 5, then the code is void | fixed |
| Rotation markers a replayed refresh cookie is forwarded through | 5, each inside its grace; a longer chain is treated as theft | fixed |
| Admin Users page | 25 users a page | fixed |
| Admin activity of a user | The latest 50 entries | fixed |

A send window starts at the first send in it. Both send limits count per
address, whether or not it has an account; see
[Limits](/docs/backend/email/#limits). AuthStack keeps no count per
client: that is for your gateway or middleware.

## Sizes

| Value | Most | Beyond it |
|---|---|---|
| Email address | 254 characters | `400` with `invalid_email` |
| Name at `/register` | 256 characters, after trimming | `400` with `validation_error` |
| A provider's name for the person | 256 characters | Cut to 256 |
| Passkey name | 64 characters, no control characters | `400` with `invalid_name` |
| Lock reason | 500 characters | Cut to 500 |
