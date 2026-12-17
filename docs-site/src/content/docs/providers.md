---
title: Providers
description: "Configure Google, GitHub, Microsoft, OIDC and SAML providers, magic link and passkeys in AuthStack, and how each one proves the person's email address."
---

Providers are entries under `AuthStack:Providers`, keyed by id. The key is the id you use in the frontend's
`signInItems`. An OAuth or OIDC entry without a `ClientId` and a `ClientSecret` is skipped, so a provider can sit
in the file until its credentials arrive.

For each provider you register an OAuth application on the provider's side, with this redirect address:

```text
{BackendUrl}/{prefix}/oauth/callback
```

`BackendUrl` is the backend setting, which the app does not start without once an OAuth, OIDC or SAML provider is
configured (with `Sites`, each site has its own, and each site's callback is registered), and `prefix` is the one you
passed to `MapOAuthRoutes`, `authstack` by default. Register it exactly as it comes out; most providers reject a
callback address that differs.

| Id | `Type` | Notes |
|---|---|---|
| `google` | `oidc` | |
| `github` | `oauth` | |
| `microsoft` | `oidc` | `Tenant` and `EmailTrust` are required; see below |
| anything else | `oidc` | A provider with OpenID Connect discovery that puts a verified `email` in the ID token. `MetadataAddress` is required |
| anything else | `saml` | A SAML 2.0 identity provider, such as Okta or Entra ID; see [SAML single sign-on](/docs/saml/) |
| `magic-link` | none | Sign in by emailed link; see [Magic link](#magic-link) |
| `passkey` | none | Sign in with a passkey, added once signed in another way. Needs `magic-link` or another provider beside it; see [Passkey sign-in](/docs/passkeys/sign-in/) |

For `google`, `github` and `microsoft` the id selects the provider. For any
other id the entry must have `Type` set to `oidc` or `saml`. An entry with a
`ClientId` and a `ClientSecret` that nothing can serve, one with another
`Type` or none, stops the app at startup, unless your app registered its own
`IAuthStackOAuthProvider` in DI, with the entry's id as its `Name`.

`magic-link` and `passkey` are not OAuth applications: they take the settings below and on their own pages, not a
client id and secret, and they send nothing to a provider's authorization page.

## Google and GitHub

```json
"Providers": {
  "google": { "Type": "oidc", "ClientId": "...", "ClientSecret": "..." },
  "github": { "Type": "oauth", "ClientId": "...", "ClientSecret": "..." }
}
```

## Microsoft

```json
"microsoft": {
  "Type": "oidc",
  "ClientId": "...",
  "ClientSecret": "...",
  "Tenant": "common",
  "EmailTrust": ["DomainOwnerVerified", "TenantRestricted"]
}
```

Once Microsoft has credentials, `Tenant` and `EmailTrust` must both be stated, or the app refuses to start. An omitted tenant would mean `common`,
which admits every Entra tenant, and the safe `EmailTrust` depends on whom you mean to serve:

- `Tenant: "common"` with `["DomainOwnerVerified", "TenantRestricted"]` serves personal and organizational accounts
  from one entry.
- `Tenant: "consumers"` with `["TenantRestricted"]` serves personal accounts only.
- `Tenant` set to one tenant's id, with
  `["DomainOwnerVerified", "TenantRestricted"]`, serves that organization
  only: a token from any other tenant is refused, and an address from this
  one is proven by the tenant. A token that carries `xms_edov` is proven
  by `DomainOwnerVerified` first, so a set with `TenantRestricted` alone
  would refuse it.

`DomainOwnerVerified` needs **both** the `email` and `xms_edov` optional claims on the app registration (Token
configuration, then optional claims, then ID). Until both are added, organizational accounts are refused, which is
intended: the `email` claim alone proves nothing, because a tenant administrator can set it to an address the tenant
does not own.

## Other OIDC providers

```json
"okta": {
  "Type": "oidc",
  "ClientId": "...",
  "ClientSecret": "...",
  "MetadataAddress": "https://example.okta.com/.well-known/openid-configuration"
}
```

The provider has to put `email` and `email_verified: true` in the ID token
(see [Email verification](#email-verification)). AuthStack doesn't call the
userinfo endpoint and sends no `claims` parameter, so a provider that gives
the address only through one of those can't sign anyone in.

The id (`okta` here) is what you use in `signInItems`. An OIDC entry
takes these optional settings. `google` and `microsoft` take them too,
all but `IssuerOverride` on `microsoft`, and `github` takes
`HttpTimeoutSeconds`:

| Setting | Default | What it does |
|---|---|---|
| `Scopes` | `openid email profile` | The scopes sent to the provider; change it for providers that need others |
| `IssuerOverride` | none | The issuer to accept in place of the one in the discovery document, for providers whose tokens do not match their own metadata |
| `MetadataRefreshIntervalHours` | `12` | How often the discovery document and the signing keys are fetched again in the background |
| `HttpTimeoutSeconds` | `60` | The timeout of each request AuthStack makes to the provider: for an OIDC entry the discovery document, the signing keys and the token; for `github` the token, the profile and the email addresses |

An `id_token` signed with a key AuthStack doesn't have yet makes it fetch the provider's keys again before the
sign-in fails, at most once every 5 minutes. A provider's new keys work at once, without waiting for the background
refresh.

## Email verification

The email address is the identity in AuthStack, so the same address arriving from two providers is one user. That is
only safe if the address is proven, so **a provider either returns a verified email or the sign-in fails.** There is
no third outcome. When it fails, the browser arrives at `/auth/callback` with the `email_unverified` code and no
account or session exists; see [Failed sign-ins](/docs/frontend/components/#failed-sign-ins).

| Basis | How the address was proven |
|---|---|
| `VerifiedClaim` | `email_verified: true` in a validated `id_token` |
| `DomainOwnerVerified` | Microsoft's `xms_edov` claim: the tenant provably owns the address's domain |
| `VerifiedByApi` | Confirmed through the provider's own API (GitHub's primary, verified address) |
| `TenantRestricted` | Sign-in is limited to an audience someone trusted vouches for: Microsoft's consumer tenant, or one named Entra tenant |
| `IdpAsserted` | A SAML identity provider you configured stated the address in a signed assertion, and the address is in one of the entry's `EmailDomains` |

`EmailTrust` on an entry names which bases that deployment accepts. Each provider defaults to the strictest basis it
can produce, so you only set it to narrow that:

| Provider | Can produce | Default |
|---|---|---|
| `google` | `VerifiedClaim` | `["VerifiedClaim"]` |
| `github` | `VerifiedByApi` | `["VerifiedByApi"]` |
| Any other OIDC | `VerifiedClaim` | `["VerifiedClaim"]` |
| `microsoft` | `DomainOwnerVerified`, `TenantRestricted` | none: it must be stated |
| Any SAML entry | `IdpAsserted` | `["IdpAsserted"]` |

A generic OIDC provider's `id_token` has to carry the `email` claim, which is what `email_verified` vouches for; a
username is not taken for an address. Microsoft alone falls back to `preferred_username` when the token has no
`email`, as personal and federated accounts can.

The app refuses to start on a policy that cannot work: a basis the provider cannot produce, an empty set, Microsoft
without `EmailTrust` or `Tenant`, or `TenantRestricted` with `Tenant: "organizations"`, which excludes the consumer
tenant and names no single tenant.

## Magic link

Magic link is a provider entry with the id `magic-link`. It is enabled when `FromAddress` is set, and then it appears
in `GET /providers`. The link in each email opens `{FrontendUrl}/auth/callback#token=…` (`BackendUrl` when
`FrontendUrl` is empty; with `Sites`, those of the site the link was asked for on), with the token in the fragment, so
the app does not start with neither set.

```json
"magic-link": {
  "FromAddress": "sign-in@example.com",
  "TokenTtlMinutes": 15,
  "Sender": {
    "Type": "smtp",
    "Host": "smtp.example.com",
    "Port": 587,
    "UseStartTls": true,
    "Username": "...",
    "Password": "..."
  }
}
```

| Setting | Default | What it does |
|---|---|---|
| `FromAddress` | none | The sender. Magic link is off until it is set |
| `TokenTtlMinutes` | `15` | How long a link works |
| `SendLimit.MaxSends`, `SendLimit.WindowMinutes` | `3`, `10` | How many links one address is sent in a window. See [Limits](/docs/backend/email/#limits) |
| `Sender.Type` | `smtp` | `smtp` or `ses` |
| `Sender.Host`, `Port`, `UseStartTls`, `Username`, `Password` | port `587` | For `smtp`. The built-in sender does not support `UseSsl` (implicit SSL, port 465), and the app does not start with it set |
| `Sender.Region` | none | For `ses`. Credentials come from the AWS chain |

The sender, the built-in messages and how to replace them are on [Email](/docs/backend/email/). In the frontend, add
`{ id: 'magic-link' }` to `signInItems`. How the flow works is on the
[Auth flow](/docs/concepts/auth-flow/#magic-link) page, and the send limit on [Email](/docs/backend/email/#limits).
