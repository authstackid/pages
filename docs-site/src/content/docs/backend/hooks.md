---
title: Hooks and the lock
description: "Run your own code when someone signs in, signs out or is locked, choose where they land, and lock a user so every sign-in and refresh refuses them."
---

AuthStack tells your app about the events that matter through hooks, and lets your app stop a user through the lock.

## Hooks

Implement `IAuthStackHooks` and register it with `WithHooks`:

```csharp
public class AppAuthHooks : IAuthStackHooks
{
    public async Task<AuthStackResult> OnSignedInAsync(AuthStackUser user, string provider, bool isNew)
    {
        if (isNew)
        {
            // create your own records for this user
        }

        // return AuthStackResult.Redirect("/onboarding") to choose where the person lands
        return AuthStackResult.Default();
    }

    public Task OnSignedOutAsync(string userId, string provider) => Task.CompletedTask;

    public Task OnUserLockedAsync(string userId, string lockedBy, string? reason) => Task.CompletedTask;

    public Task OnUserUnlockedAsync(string userId, string unlockedBy) => Task.CompletedTask;
}
```

```csharp
builder.Services.AddAuthStack(builder.Configuration)
    .AddDynamoStores(o => o.TablePrefix = "myapp-")
    .WithHooks<AppAuthHooks>();
```

The class is registered as scoped, so it can take your own services in its constructor. Without one, every hook does
nothing.

| Hook | Runs | Notes |
|---|---|---|
| `OnSignedInAsync(user, provider, isNew)` | After a person signs in, by any method, and the session is about to be created | `provider` is the provider id: `google`, `github`, `microsoft`, your own OIDC id, `magic-link` or `passkey`. `isNew` is `true` on a person's first sign-in, when their account is made: after they register, on their first magic link, or on their first sign-in from a [browser extension](/docs/concepts/auth-flow/#browser-extensions) |
| `OnSignedOutAsync(userId, provider)` | After a person signs out at `/logout` and their session is revoked | `provider` is the method that session was signed in with. It runs for `/logout` only: not when a lock, an admin, a removed passkey or a stolen cookie ends a session, nor when a session expires |
| `OnUserLockedAsync(userId, lockedBy, reason)` | After a user is locked and their sessions are deleted | Where to write your own audit trail |
| `OnUserUnlockedAsync(userId, unlockedBy)` | After a user is unlocked | |

**Choosing where the person lands.** `OnSignedInAsync` returns an `AuthStackResult`. `AuthStackResult.Default()`
leaves the destination to the frontend's `redirects.signedIn`. `AuthStackResult.Redirect(url)` sends the person to
`url` instead, and the components navigate there on their own.

The destination is a path on your app (`/onboarding`) or a URL on its own origin, `FrontendUrl`'s, or with `Sites` the
origin of the site the sign-in is on. AuthStack drops any other, so a `url` built from something the person supplied,
such as a `returnTo` parameter, cannot send them to another site: they land on `redirects.signedIn` instead
(`redirects.registered` after a registration), and your log has a warning that names the origin it ignored. The
components check again before they navigate, and follow a URL on the page's own origin as its path.

**When a hook throws.** The exception is logged, and the flow carries on as if the hook had returned the default, for
every hook and every sign-in method: the person is signed in and lands where the frontend's `redirects` send them, or
is signed out, or the user is locked or unlocked. A hook whose work the app relies on, such as making its own record for a new user,
catches and handles its own errors.

### Changing the user

The `user` that `OnSignedInAsync` receives is already stored when the
hook runs, and nothing saves it after, so setting its `Name` there changes
nothing that is kept. To rename a user, such as one a magic link sign-up
named after their address, read them again from
`IAuthStackUserStore` and save them:

```csharp
public class AppAuthHooks(IAuthStackUserStore users) : IAuthStackHooks
{
    public async Task<AuthStackResult> OnSignedInAsync(AuthStackUser user, string provider, bool isNew)
    {
        if (isNew && await users.GetAsync(user.UserId) is { } stored)
        {
            stored.Name = "…";   // from your own records
            await users.SaveAsync(stored);
        }
        return AuthStackResult.Default();
    }

    // …
}
```

`SaveAsync` writes the whole record, so save one you have just read: a
lock an admin set meanwhile stays. The access token issued with that
sign-in can still carry the old name; the next `/refresh` issues one with
the new.

## Users

A user is an `AuthStackUser`:

| Property | What it is |
|---|---|
| `UserId` | A GUID without hyphens, fixed for the account |
| `Email` | The verified address. It is the identity and the lookup key |
| `Name` | The display name. For a magic link sign-up it starts as the email address; see [Changing the user](#changing-the-user) to rename it |
| `CreatedAt`, `LastLoginAt` | ISO 8601 timestamps. `LastLoginAt` changes on sign-in, not on refresh |
| `Identities` | Which provider identity each OAuth, OIDC or SAML sign-in used (for SAML, the NameID), with first and last seen. Evidence only: when the same address arrives under a different provider identity than last time, it is logged. It is never the lookup key |
| `LockedAt`, `LockedBy`, `LockReason` | Set while the user is locked; `null` otherwise |

**The email address is the identity**: the same verified address from Google and from GitHub is one user, with no
linking step. That is why every provider has to prove the address; see
[Email verification](/docs/providers/#email-verification). A user created
by magic link has no `Identities`, which is normal.

## The lock

Locking stops a user without deleting them. Call `IAuthStackUserAdmin`, from your own admin screen or through the
[admin area](/docs/backend/admin/):

```csharp
app.MapPost("/staff/users/{id}/lock", async (string id, ClaimsPrincipal staff, IAuthStackUserAdmin users) =>
{
    var actorId = staff.FindFirstValue(ClaimTypes.NameIdentifier)!;   // whoever is acting

    var result = await users.LockAsync(id, actorId, reason: "chargeback");
    return result switch
    {
        UserAdminResult.Success        => Results.NoContent(),
        UserAdminResult.NotFound       => Results.NotFound(),
        UserAdminResult.CannotLockSelf => Results.Conflict(),
        _                              => Results.StatusCode(500),
    };
});
```

`UnlockAsync(userId, actorId)` reverses it. `actorId` is the id of whoever is acting. It is recorded as `LockedBy` and
passed to the hook.

Locking:

- Sets `LockedAt`, `LockedBy` and `LockReason` on the user, and deletes every session they have. A reason longer than
  500 characters is cut.
- Locking an account that is already locked changes nothing that is recorded: it is not counted again, and
  `LockedBy` and `LockedAt` keep the first lock, and it sends no hook call or audit entry. It does delete the sessions
  again, so one made by a sign-in that finished after the first lock is ended. `UnlockAsync` on an account that is
  not locked does nothing.
- Refuses the user at every sign-in: the OAuth callback, a magic link, registration and passkeys. The frontend shows
  its locked message. A request for a magic link still answers `200`,
  after a wait as long as sending one takes, so an address cannot be
  probed, but sends nothing.
- Refuses `/refresh`, which deletes any session that slipped through and clears the cookie.
- Refuses the user from listing, renaming or removing passkeys.
- Refuses the user at the admin API from their next call, with `403` and
  `user_locked`, so an admin who is locked loses the admin area at once.
- Refuses to lock the user who is acting, with `CannotLockSelf`, so an admin cannot lock themselves out.

The reason is free text. Only admins see it; the locked person sees a generic message.

**Recovery.** If every admin ends up locked, clear `LockedAt`, `LockedBy` and `LockReason` on the user's row in your
store. There is no command for it.

### The lock gate

A lock deletes sessions, but an access token already issued stays valid
until it expires: 15 minutes by default, and 5 more of clock skew; see
[The claims](/docs/backend/protect-api/#the-claims). For a lock that takes
effect within seconds, add the gate to your pipeline:

```csharp
app.UseAuthentication();
app.UseAuthStackLockGate();   // after authentication, before the endpoints it should protect
```

It reads the user id from the token's `sub` claim, as
[`AddAuthStackJwtBearer()`](/docs/backend/protect-api/) keeps it, or from
`NameIdentifier` where a JWT setup of your own remaps it, and
answers a locked user with `401` and `{ "error": "user_locked", "message": "…" }`. A "not locked" answer is trusted for 15 seconds per
process, so a lock takes effect within that time and a request costs one cached lookup. Pass a different
`TimeSpan` to change it. The gate protects your own routes. AuthStack's
sign-in routes, `/refresh`, the passkey routes and the admin API already
refuse a locked user without it.
