---
title: Protecting your API
description: "Check AuthStack's access tokens on your own ASP.NET Core routes with AddAuthStackJwtBearer: the claims, extra handlers, cookie mode and locked users."
---

## The scheme

AuthStack checks the access token on its own routes. For yours, add JWT
bearer authentication with `AddAuthStackJwtBearer()`, which checks it the
same way:

```csharp
builder.Services.AddAuthStack(builder.Configuration)
    .AddDynamoStores(o => o.TablePrefix = "myapp-");
builder.Services.AddAuthentication().AddAuthStackJwtBearer();
builder.Services.AddAuthorization();

var app = builder.Build();
app.UseAuthentication();
app.UseAuthorization();
app.MapOAuthRoutes("authstack");

app.MapGet("/api/me", (ClaimsPrincipal user) => user.FindFirst("sub")?.Value)
    .RequireAuthorization();
```

It takes the key, the issuer and the audience from the `AuthStack` settings,
so there is nothing to configure. A token gets through only when it is an
access token AuthStack issued: signed with `JwtSecret`, of type `at+jwt`,
naming a user in `sub`, and not expired. The other tokens AuthStack hands
out, such as the one that carries a sign-in to the provider and back, are
refused. With `UseAccessTokenCookie` it reads the token from its cookie when
the request has no bearer `Authorization` header.

The scheme is named `Bearer` unless you pass another name. An app that
already has a `Bearer` scheme of its own registers AuthStack's under a
name of its choice, and names it where a route should use it:

```csharp
builder.Services.AddAuthentication().AddAuthStackJwtBearer("AuthStack");

app.MapGet("/api/me", (ClaimsPrincipal user) => user.FindFirst("sub")?.Value)
    .RequireAuthorization(new AuthorizeAttribute { AuthenticationSchemes = "AuthStack" });
```

## The claims

The claims keep the names AuthStack gives them: `sub`, `email` and `name`,
and `User.Identity.Name` is the name. Use `sub` to find the user in your own
data; the claims are for display, not for deciding what the user may do.

A token is accepted until 5 minutes after its expiry, the clock skew that
ASP.NET Core's token validation allows by default, on AuthStack's routes
and on yours alike. With the default `AccessTokenMinutes` of 15, a token
works for up to 20 minutes after it is issued.

## Handlers of your own

To add handlers of your own, such as SignalR's read of a token in the query
string, configure the scheme's options. Calling `AddJwtBearer` as well would
register the scheme a second time, and the app would not start.

```csharp
builder.Services.Configure<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme, o =>
    o.Events.OnMessageReceived = context =>
    {
        var token = context.Request.Query["access_token"];
        if (!string.IsNullOrEmpty(token) && context.HttpContext.Request.Path.StartsWithSegments("/hubs"))
            context.Token = token;
        return Task.CompletedTask;
    });
```

Your events run after AuthStack's cookie read and user check, whether you
set handlers like this one or a subclass of `JwtBearerEvents`. Setting
`EventsType` instead would replace AuthStack's, so use `Events`. With a
scheme name of your own, configure the options under that name.

## Cookie mode

With `UseAccessTokenCookie`, the access token is a cookie on the path `/`,
`HttpOnly` and `SameSite=Lax`, and `AddAuthStackJwtBearer` reads it on a
request with no `Authorization` header. The browser sends it with every
request to your app, so your routes are authenticated by a cookie. A
cookie-authenticated route that changes state needs antiforgery
protection, as any such route does.

## Locked users

Locking a user deletes their sessions, and every sign-in and `/refresh`
refuses them, but an access token issued before the lock still passes the
checks above until it expires. The
[lock gate](/docs/backend/hooks/#the-lock-gate) refuses a locked user on
your routes within 15 seconds of the lock:

```csharp
app.UseAuthentication();
app.UseAuthStackLockGate();   // after authentication, before the endpoints it should protect
```
