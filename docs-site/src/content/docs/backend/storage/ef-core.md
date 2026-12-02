---
title: EF Core storage
description: "Keep AuthStack's records in SQLite, PostgreSQL or SQL Server through EF Core: the registrations, the tables, the schema and its migrations, and expired rows."
---

## Registration

EF Core keeps the records in SQLite, PostgreSQL or SQL Server. The package
brings EF Core's relational library and no provider: add the one for your
database.

| Database | Provider package | In `AddDbContextFactory` |
|---|---|---|
| SQLite | `Microsoft.EntityFrameworkCore.Sqlite` | `o.UseSqlite(connectionString)` |
| PostgreSQL | `Npgsql.EntityFrameworkCore.PostgreSQL` | `o.UseNpgsql(connectionString)` |
| SQL Server | `Microsoft.EntityFrameworkCore.SqlServer` | `o.UseSqlServer(connectionString)` |

```csharp
builder.Services.AddDbContextFactory<AuthStackDbContext>(o => o.UseNpgsql(connectionString));

builder.Services.AddAuthStack(builder.Configuration)
    .AddAllStoresEfCore(o => o.TablePrefix = "authstack_");
```

Register the context factory yourself; without it the first store that needs
it fails with `No service for type IDbContextFactory<AuthStackDbContext>`.

| Method | Registers |
|---|---|
| `AddAllStoresEfCore` | Every store: users, sessions, states, magic links, passkey credentials, challenges, statistics, audit, SAML attempts and SAML providers |
| `AddUserStoreEfCore` | The user store, the passkey credential store and the store of the SAML providers added in the admin area, which must outlive a session |
| `AddEphemeralStoresEfCore` | Sessions, states, magic links, challenges and SAML attempts |

Each takes an optional `Action<EfCoreOptions>`:

| Option | Default | What it does |
|---|---|---|
| `TablePrefix` | `authstack_` | In front of every table name. Include the separator |
| `RotationTombstoneTtl` | 60 seconds | How long the marker left by a rotated session is kept. Not shorter than `RotationGraceSeconds`: startup refuses it |

## The tables

`AuthStackDbContext` has fourteen tables, each named with the prefix:
`users`, `sessions`, `states`, `magic_link_tokens`, `magic_link_sends`,
`jti_nonces`, `stats`, `stats_active_users`, `audit_entries`,
`passkey_credentials`, `passkey_challenges`, `saml_attempts`,
`saml_attempt_counters` and `saml_providers`. With `AddUserStoreEfCore`
alone, only `users`, `passkey_credentials` and `saml_providers` are used,
but the schema has all fourteen.

`saml_attempts` holds each SAML provider's last 200 sign-in attempts, one
row per slot, and `saml_attempt_counters` the counter that picks the next
slot. They never grow past that, so they need no cleanup. They are written
only with the [admin area](/docs/backend/admin/) on.

`saml_providers` holds the SAML providers added in the admin area, one row
each, keyed by the provider's id, with its version and the provider as JSON.
They are permanent.

## Creating the schema

**You create the schema.** The package ships no migrations. There are two ways.

**`EnsureCreated`, for a database of its own.** It creates every table in
a database that has none yet:

```csharp
await using (var db = await app.Services
    .GetRequiredService<IDbContextFactory<AuthStackDbContext>>().CreateDbContextAsync())
{
    await db.Database.EnsureCreatedAsync();
}
```

It does nothing in a database that already has a table of any kind, the
app's own included, and it never adds a table to an existing schema. Use
it only when AuthStack has the database to itself.

**Migrations, in a database you share or keep.** `AuthStackDbContext` is
in the package's assembly, so its migrations go in your app's, named with
`MigrationsAssembly`:

```csharp
builder.Services.AddDbContextFactory<AuthStackDbContext>(o =>
    o.UseNpgsql(connectionString, x => x.MigrationsAssembly("MyApp")));
```

Without it, `dotnet ef` refuses with "Your target project 'MyApp' doesn't
match your migrations assembly 'AuthStackId.AuthStack'". Add
`Microsoft.EntityFrameworkCore.Design` to the app, then make and apply the
migration from the app's folder:

```bash
dotnet ef migrations add AuthStackInitial --context AuthStackDbContext
dotnet ef database update --context AuthStackDbContext
```

`dotnet ef` builds the context from the app's own registrations, so the
`AddAllStoresEfCore` call and its `TablePrefix` are what the migration
records. A later change of prefix, or a newer AuthStack with a change to
its tables, takes a new migration: run `migrations add` again after
updating the package. `context.Database.MigrateAsync()` applies them at
startup instead of `database update`, if you prefer.

## Expired rows

Expired short-lived rows are not deleted for you. The tables `sessions`,
`states`, `magic_link_tokens`, `magic_link_sends`, `passkey_challenges`
and `jti_nonces` each have an `ExpiresAt` column in Unix seconds, and a
row whose time has passed is no longer used, so a scheduled job can
delete it. With the default prefix, for the sessions, on PostgreSQL:

```sql
DELETE FROM authstack_sessions WHERE "ExpiresAt" < extract(epoch FROM now());
```

On SQL Server:

```sql
DELETE FROM authstack_sessions
WHERE ExpiresAt < DATEDIFF_BIG(SECOND, '1970-01-01', SYSUTCDATETIME());
```

On SQLite:

```sql
DELETE FROM authstack_sessions WHERE ExpiresAt < CAST(strftime('%s', 'now') AS INTEGER);
```

The other five tables take the same statement with their own name.

Or keep the short-lived records in [Redis](/docs/backend/storage/redis/),
which expires them on its own.

`stats_active_users` has one row for each user and each period they sign in
during, and no expiry column. A row for a day (`Period` like `2026-11-09`)
or a week (`2026-W45`) matters only while that period is current, so delete
the ones more than a week old. DynamoDB's time to live expires them a day
after the period ends. Keep the rows for a month, a year and `all-time`:
they are what those periods count. A period's active-user figure is a count
of its rows, so sweeping an old day or week lowers that period's figure,
which the dashboard does not show: it reads the current period.
