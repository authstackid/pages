---
title: Origins, proxies and path bases
description: "Host AuthStack's backend with its frontend on one origin or two, behind a reverse proxy or gateway, and at the path its cookies expect: CORS and same-site."
---

## One origin or two

**One origin.** The frontend and the API answer on the same scheme, host
and port: a dev-server proxy, as in the
[Quick start](/docs/start/quick-start/), or a reverse proxy that sends
`/authstack` to the API and the rest to the frontend. The browser sees one
origin and needs no CORS. The frontend's `baseUrl` is the prefix,
`/authstack`.

**Two origins.** The frontend is on `https://app.example.com` and the API
on `https://api.example.com`. The frontend's `baseUrl` is then the API's
address with the prefix, `https://api.example.com/authstack`, and the API
needs a CORS policy, below. `FrontendUrl` is the frontend's origin, exactly,
and `BackendUrl` the API's.

## Same site

Every AuthStack cookie is `SameSite=Lax`, which no setting changes, so the
browser sends it with the frontend's requests only when the frontend and
the API are on the same site: the same registrable domain, such as
`app.example.com` and `api.example.com`. On two sites, such as
`example.com` and `example-api.net`, the refresh cookie never reaches
`/refresh`: the session cannot be restored or refreshed, and a new
person's registration cannot be confirmed. Put the API on a subdomain of
the frontend's domain, or serve both from one origin.

Passkeys add a rule of their own: `RelyingPartyId` is the frontend's host
or a parent of it, such as `example.com`. See
[Passkey sign-in](/docs/passkeys/sign-in/#backend).

## CORS

AuthStack does not add CORS. When the frontend is served from another origin
than the API, add a policy that allows credentials, since the refresh cookie
travels with the request:

```csharp
builder.Services.AddCors(options => options.AddDefaultPolicy(policy => policy
    .WithOrigins(builder.Configuration["AuthStack:FrontendUrl"]!.TrimEnd('/'))
    .AllowAnyMethod()
    .AllowAnyHeader()
    .AllowCredentials()));

var app = builder.Build();
app.UseCors();
```

AuthStack trims a trailing slash from `FrontendUrl`, but this policy reads
the setting as written, so it trims too. A browser's origin never ends in a
slash, so a policy given one matches nothing and every call from the browser
fails CORS.

The policy needs no `WithExposedHeaders` for AuthStack's own `X-AuthStack`
header, which the sign-in component reads from a response to decide whether
to show its credit: AuthStack adds it to `Access-Control-Expose-Headers` on
each of its responses, beside whatever your policy exposes. Add
`WithExposedHeaders` only for headers of your own.

## The path of the routes

The routes' public path must be exactly `/{prefix}`, the prefix you pass
to `MapOAuthRoutes`. AuthStack names it in the cookies' paths
(`/authstack/`, and `/authstack/oauth/callback` for a sign-in's CSRF
cookie) and in the admin page's addresses, from the prefix alone. A
browser sends a cookie only to its path, so routes reached at any other
path get no cookies, and every sign-in through a provider fails with
`csrf_missing`.

So:

- **`BackendUrl` has no path.** It is the API's origin,
  `https://api.example.com`, and the app doesn't start with a path in
  it. The provider callback is `{BackendUrl}/{prefix}/oauth/callback`.
- **No path base.** `UsePathBase`, or an IIS virtual directory, puts the
  routes at another path than their cookies name.
- **No path rewriting.** A proxy or gateway forwards `/authstack/...` to
  the app as it came, without adding or removing a segment.

To serve the routes under a path of your own, make it the prefix:
`MapOAuthRoutes("api/authstack")`, with the frontend's `baseUrl` set to
`/api/authstack` and the provider callback
`{BackendUrl}/api/authstack/oauth/callback`.

## Behind a reverse proxy

AuthStack builds every address it sends out, the provider callback, the
frontend's callback route and the link in a magic-link email, from
`BackendUrl` and `FrontendUrl`, never from the request's `Host`, scheme or
`X-Forwarded-` headers. A proxy in front needs no forwarded-headers setup
for AuthStack.

- **HTTPS.** The cookies are `Secure`, so the browser must reach the site
  over HTTPS; browsers treat `localhost` as secure. AuthStack does not
  look at the scheme of the request it receives, so the proxy can end TLS
  and forward plain HTTP.
- **The admin area.** `AccessChecks.LocalRequestsOnly` refuses every
  request a proxy forwards with `Forwarded`, `X-Real-IP` or an
  `X-Forwarded-` header, and lets through one from a proxy that adds none.
  Behind a proxy, write a check of your own; see
  [Admin area](/docs/backend/admin/#turn-it-on).
- **Access logs.** The proxy's log holds the query string of
  `/oauth/callback`, which a copy can't use; see
  [Your logs](/docs/concepts/security/#your-logs).
- **Rate limits per client** belong here, in the proxy or gateway, where
  the client is visible. AuthStack counts only emails per address.
