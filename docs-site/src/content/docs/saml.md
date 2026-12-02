---
title: SAML single sign-on
description: "Sign people in through Okta, Entra ID or any SAML 2.0 IdP: set up in the settings or the admin area, sign-in by email domain, and a setup's mistakes."
---

A company that runs Okta, Entra ID or another SAML 2.0 identity provider (IdP) can have its people sign in to
your app with their work account. Each IdP is an entry under `AuthStack:Providers` with `Type` `saml`, or a
provider added in the [admin area](#add-a-provider-in-the-admin-area), which takes effect without a redeploy. In
the frontend, people sign in with a button for the IdP, or by typing their address: its domain picks the IdP
(see [Sign in with SSO](#sign-in-with-sso)).

A sign-in starts in your app: the backend sends the browser to the IdP with an AuthnRequest, and the IdP posts it
back with a signed response. A click on the app's tile in the IdP's dashboard works too (see
[The dashboard tile](#the-dashboard-tile)). From the response on, it ends as an OAuth sign-in does: a returning
person is signed in, and a new one confirms their account first.

## Configure a provider

```json
"Providers": {
  "acme": {
    "Type": "saml",
    "SpEntityId": "https://app.example.com",
    "MetadataUrl": "https://acme.okta.com/app/exk1234/sso/saml/metadata",
    "EmailDomains": ["acme.com"]
  }
}
```

The key, `acme` here, is the provider's id: lower-case letters, digits and hyphens, since it is part of the
provider's routes. Use it in the frontend's `signInItems`.

| Setting | Default | What it does |
|---|---|---|
| `SpEntityId` | `AuthStack:Saml:SpEntityId` | The URI that names your app to the IdP. The IdP's admin enters it exactly; it is not taken from `BackendUrl`. Several entries may share it. Required here when [`AuthStack:Saml`](#the-apps-saml-settings) doesn't set it |
| `MetadataUrl` | none | The IdP's metadata, from which its entity ID, sign-in URL and signing certificates are read: an `https` URL, or `http` on the same machine |
| `IdpEntityId`, `SsoUrl`, `IdpCertificate` | none | For an IdP without a metadata URL, in place of `MetadataUrl`: its entity ID, its sign-in URL, and its signing certificate as PEM or as the base64 the IdP shows |
| `EmailDomains` | none, required | The address domains this IdP may sign in. See [Email domains](#email-domains) |
| `NameIdFormat` | `emailAddress` | The NameID format the AuthnRequest asks for: `emailAddress`, or `persistent` with the address in an attribute |
| `ForceAuthn` | `false` | Asks the IdP to prompt again even when the person has a session there |
| `SignRequests`, `SpCertificate`, `SpPrivateKey` | `false` | Signs the AuthnRequest with your app's certificate and key, both PEM, or with `AuthStack:Saml`'s when the entry sets neither. See [Signed requests](#signed-requests) |
| `MetadataRefreshIntervalHours` | `12` | How long the IdP's metadata is kept before it is fetched again |
| `HttpTimeoutSeconds` | `60` | The timeout of a metadata request |

The IdP's metadata is fetched at the first sign-in, not at startup, so an IdP that can't be reached doesn't stop
your app. A fetch that fails keeps the copy fetched before; with none, the sign-in ends with `provider_error`.

The app refuses to start on an entry that can't work, and the message names the setting:

- an id that isn't lower-case letters, digits and hyphens, or that is `discover`, `sso`, `magic-link` or `passkey`
- no `SpEntityId`, here or in `AuthStack:Saml`
- neither `MetadataUrl` nor all three of `IdpEntityId`, `SsoUrl` and `IdpCertificate`, or both at once
- a `MetadataUrl` or `SsoUrl` that is neither an `https` URL nor `http` on the same machine
- no `EmailDomains`, or an entry in it with `@` or a wildcard
- a certificate that can't be read, or `SignRequests` without a certificate and key that belong together
- a `NameIdFormat` other than the two above, or a `MetadataRefreshIntervalHours` of zero or less
- a domain another SAML entry lists too: a domain belongs to one provider
- with the admin area on, an entry whose id, or a domain it lists, is a provider's added there; the message names
  both

An `IdpCertificate` that expires within 30 days is a warning in the log at startup.

## The app's SAML settings

`AuthStack:Saml` holds what every SAML provider of your app shares. A provider added in the admin area takes all
three from here. An entry under `AuthStack:Providers` takes `SpEntityId` when it doesn't set one, and the
certificate and key when it sets neither of its own.

```json
"AuthStack": {
  "Saml": {
    "SpEntityId": "https://app.example.com"
  }
}
```

| Setting | What it does |
|---|---|
| `SpEntityId` | The URI that names your app to every IdP. Required before a provider can be added in the admin area |
| `SpCertificate`, `SpPrivateKey` | Your app's signing certificate and its key, both PEM, set together, for the providers that sign requests. See [Signed requests](#signed-requests) |

The key is the one secret of a SAML setup, and it belongs to your app, so it stays in the settings. Nothing about an
IdP is secret, which is why a provider can be kept in your store.

## Add a provider in the admin area

A B2B app adds a customer's IdP each time it signs a customer. With the [admin area](/docs/backend/admin/) on, your
team adds, edits, turns off and deletes SAML providers there, and a change takes effect at the next sign-in on every
instance of your app, with no change of settings and no redeploy. It needs:

- `AuthStack:Saml:SpEntityId` set, and `BackendUrl`, or `Sites`, since each provider's callback is built from them.
- A store that keeps the providers. `AddDynamoStores`, `AddInMemoryStores`, `AddUserStoreEfCore` and
  `AddAllStoresEfCore` register one, and `AddEphemeralStoresRedis` when no store call before it registered one;
  `AddEphemeralStoresEfCore` doesn't. See [Storage](/docs/backend/storage/). A
  [store of your own](/docs/backend/storage/custom/#saml-providers) needs an `IAuthStackSamlProviderStore`.

Open **SAML** in the admin area and select **Add a SAML provider**. The form shows the values to give the IdP first
(see [What to give the IdP](#what-to-give-the-idp)), filled in with the id you type, so you set up both sides in one
sitting. Then the provider's fields: an id, a name for the list, the IdP from its metadata URL or typed in, the email
domains, and the rest of the settings in the table above but the three of `AuthStack:Saml`.

A save is checked in full, and each refusal names its field:

- the checks the app makes at startup on an entry, above
- the metadata URL is fetched and read, so a wrong one is refused now and not at someone's sign-in
- an id the settings use, or that another provider added here has, is refused
- a domain another SAML provider lists, from the settings or added here, is refused
- **Sign requests** only when `AuthStack:Saml` has a certificate and key

A provider's page then offers **Edit**, **Turn off** and **Delete**. A provider that is off refuses sign-in with
`provider_unknown` and isn't found by its domain; its setup and its record of attempts stay, and its SP metadata is
still served, so its IdP's admin can import it before you turn it on. Deleting a provider removes its setup and its
attempts. The accounts made through it stay, with their provider identities, and can sign in another way. Each change
writes an `Information` line to the log naming the admin, by user id, and the provider.

The providers in your settings are listed too, marked as such, and changed only in the settings. An entry added to
the settings later under the id, or with a domain, of a provider added here stops your app at startup, naming both:
change the entry in the settings, and delete the other provider in the admin area once the app starts if that one is
to go.

## What to give the IdP

| The IdP asks for | Give it |
|---|---|
| Entity ID, audience or identifier | `SpEntityId` |
| Assertion consumer service URL, reply URL or single sign-on URL | `{BackendUrl}/{prefix}/saml/{id}/callback`, HTTP-POST |
| Sign-on URL, where a sign-in starts | `{BackendUrl}/{prefix}/saml/{id}/login` |
| SP metadata, when it can import it | `{BackendUrl}/{prefix}/saml/{id}/metadata` |

`prefix` is the one you passed to `MapOAuthRoutes`, `authstack` by default. With [`Sites`](/docs/backend/hosting/#several-sites-one-backend),
each site has its own callback, and the IdP needs all of them; the metadata lists each.

What your app expects back:

- **The address** as the NameID with the EmailAddress format, or a persistent NameID with the address in an
  attribute, the first of `mail`, `email`,
  `http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress` and `urn:oid:0.9.2342.19200300.100.1.3`.
  A transient NameID is refused: it is a new id at every sign-in.
- **The name**, if you want one, in `displayName`, or `givenName` and `sn`, or their Microsoft claim URIs, or
  `firstName` and `lastName`. Without one, the name is the address, and the person can change it when they confirm
  their account.
- **A signature** over the response, the assertion, or both, with SHA-256 or stronger. An unsigned response, or one
  signed with SHA-1, is refused.
- **No encryption** of the assertion: an encrypted one is refused with `provider_error`.

## Okta

In the Okta Admin Console, an Integrator Free Plan org included:

1. **Applications** > **Applications** > **Create App Integration**, and pick **SAML 2.0** as the sign-in method.
2. Name the app, then in **Configure SAML**:
   - **Single sign-on URL**: the callback URL. Leave **Use this for Recipient URL and Destination URL** selected.
   - **Audience URI (SP Entity ID)**: `SpEntityId`.
   - **Name ID format**: `EmailAddress`, and **Application username**: `Email`. Okta's default is `Unspecified`,
     and Okta sends the format chosen here whatever your app asks for.
3. Finish, then on the app's **Sign On** tab copy the **Metadata URL** into `MetadataUrl`. A name, if you want one,
   goes in **Attribute statements** > **Add expression** on the same tab: `firstName` with `user.profile.firstName`,
   and `lastName` with `user.profile.lastName`. With a `Persistent` NameID, add `email` with `user.profile.email`
   there too, and set `NameIdFormat` to `persistent`.
4. On the **Assignments** tab, assign the people or groups who may sign in.

For an app on several sites, add the other sites' callbacks under **Show Advanced Settings** > **Other Requestable
SSO URLs**.

## Microsoft Entra ID

In the Microsoft Entra admin center:

1. **Entra ID** > **Enterprise apps** > **All applications** > **New application** > **Create your own
   application**. Name it, pick **Integrate any other application you don't find in the gallery (Non-gallery)**, and
   **Create**.
2. **Single sign-on** > **SAML**. In **Basic SAML Configuration**, select **Edit**:
   - **Identifier (Entity ID)**: `SpEntityId`.
   - **Reply URL (Assertion Consumer Service URL)**: the callback URL. On an app with several sites, add each
     site's, and mark the first as the default.
   - **Sign on URL**: the login URL, so the app's tile in My Apps starts the sign-in in your app. Entra takes only
     an `https` address here.
3. In **Attributes & Claims**, the **Unique User Identifier (Name ID)** comes from `user.userprincipalname`. Where a
   person's user principal name isn't their email address, set its source to `user.mail`. Entra already sends the
   given name and surname, which become the person's name.
4. In **SAML Certificates**, copy the **App Federation Metadata Url** into `MetadataUrl`. Entra signs with SHA-256
   unless the signing algorithm there is changed to SHA-1, which your app refuses.
5. In **Users and groups**, assign the people or groups who may sign in. With **Assignment required?** set to
   **Yes** in **Properties**, only they can.

## The dashboard tile

A tile in the IdP's dashboard can work two ways:

- **It starts the sign-in in your app.** Entra's tile does this when **Sign on URL** is the login URL. Okta's
  SAML tiles always post; Okta's way to a tile that starts in the app is to hide the SAML app's tile
  (**General** > **App Settings** > **Do not display application icon to users**) and add a **Bookmark App** whose
  URL is the login URL.
- **It posts a response nobody asked for.** This is what Okta's SAML tile does, and Entra's when no Sign on URL is
  set. AuthStack signs no one in from such a response: anyone with an account at the same IdP could have their own
  response posted from someone else's browser, and the victim would then work in the attacker's account. Instead,
  once the response passes its checks, the browser is sent to the login URL. The IdP already has the person's
  session, so it answers at once, and the person is signed in as if the tile had started there.

An IdP that answers the restarted sign-ins three times in a row without naming the request ignores your app's
requests. The sign-in then ends with `provider_setup_error` and the reason `request`, rather than going round again:
set the IdP to answer sign-ins your app starts. A person who gives up at a prompt the restart led to and clicks the
tile again, or who opens the tile twice, is restarted as before.

## In the frontend

Add the provider's id to `signInItems`, as for an OAuth provider:

```ts
signInItems: [
    { id: 'acme', label: 'Sign in with Acme SSO' },
],
```

The button opens `/oauth/login?provider=acme`, which the backend forwards to the provider's login URL.

### Sign in with SSO

With many SAML providers, one per customer, a button for each doesn't fit a sign-in page. Add one `sso` item instead:

```ts
signInItems: [
    { id: 'magic-link' },
    { type: 'divider', label: 'or' },
    { id: 'sso' },
],
```

The person types their address, and the component posts it to `/saml/discover`, which answers with the provider that
lists its domain, from the settings or added in the admin area. The browser then goes to that provider's login. A
domain no provider that is on lists gets the `sso_not_found` wording. Beside a magic link's field the item starts as
a **Sign in with SSO** button that opens its own field, so the page asks for one address at a time; on its own, it
shows the field at once. See [Components](/docs/frontend/components/) for its options.

`/providers` lists `{ "id": "sso", "type": "sso" }` once any SAML provider is. The IdP's own sign-in page then asks for
the address again.

## Email domains

AuthStack finds an account by its email address, so an address that matches an account made through Google or a
magic link signs in to that account. Without a limit, the admin of one company's IdP could sign in as anyone at
another company, by stating their address. So each SAML entry lists the domains its IdP may sign in, and a sign-in
with an address in any other domain is refused with `email_unverified`.

- A domain matches itself only: `acme.com` lets in `ann@acme.com`, not `ann@eu.acme.com`. List each one; a
  wildcard such as `*.acme.com` stops the app at startup.
- A domain belongs to one provider, which [Sign in with SSO](#sign-in-with-sso) relies on: two entries in the
  settings that list it stop the app at startup, and the admin area refuses it for a second provider.
- An app with one IdP lists its own domain.
- The address is proven by the basis `IdpAsserted`: the IdP you configured stated it in a signed assertion. See
  [Email verification](/docs/providers/#email-verification).

## Signed requests

Okta and Entra don't need signed AuthnRequests. For an IdP that does, make a certificate and key for your app:

```sh
openssl req -x509 -newkey rsa:2048 -sha256 -days 730 -nodes \
  -keyout sp-key.pem -out sp-cert.pem -subj "/CN=app.example.com"
```

Put the contents of `sp-cert.pem` in `SpCertificate` and of `sp-key.pem` in `SpPrivateKey`, and set `SignRequests`.
Under `AuthStack:Saml`, every provider that signs requests takes them, those added in the admin area among them; on
an entry, they are that entry's own. The key is a secret: keep it where your other secrets are, not in
`appsettings.json`. The SP metadata then lists the certificate, so give the IdP the new metadata.

## When the setup doesn't match

A SAML setup is two systems typed in separately, and a mismatch shows only at the first sign-in. When the response
doesn't match the setup, the browser goes to `/auth/callback?error=provider_setup_error&reason=…`, and
`<authstack-callback>` shows one line naming the check, for the IT admin trying the setup. With the admin area on,
the redirect may also carry `ref`, the attempt's reference, which the screen shows for the IT admin to quote to you
(see [Finding the misconfigured side](#finding-the-misconfigured-side)). There is none when the attempt couldn't be
kept. The log has the details: the expected and received values, and for the clock, how many seconds off.

| `reason` | What failed | Check |
|---|---|---|
| `audience` | The assertion's audience isn't `SpEntityId` | The IdP's audience or identifier is `SpEntityId`, exactly |
| `recipient` | The response was addressed to another URL than this site's callback | The IdP's single sign-on URL or reply URL is the callback URL, and behind a proxy, that the forwarded headers give the request the browser's address |
| `issuer` | The response comes from another IdP than the configured one | `MetadataUrl` or `IdpEntityId` is this IdP's, not another app's or tenant's |
| `signature` | Not signed, signed with SHA-1, or signed by a certificate the app doesn't trust | Signing is on at the IdP. With `IdpCertificate`, it is the IdP's current certificate; the log names the thumbprints |
| `clock` | The assertion is outside its validity window, beyond 2 minutes either way | The servers' clocks: the log gives the difference in seconds |
| `name_id` | No address: a transient NameID, no address in the NameID or the attributes, or the IdP refused the NameID format asked for | The IdP sends the EmailAddress format, or a persistent NameID with an `email` attribute and `NameIdFormat` set to `persistent`. A transient NameID is refused whatever its attributes |
| `request` | The IdP answered three restarted sign-ins in a row without naming the request it was sent | The IdP answers sign-ins your app starts, not only its own tile's |

Some mistakes on the IdP's side never reach your app: an IdP that doesn't know `SpEntityId`, doesn't have the
callback URL, or hasn't assigned the person shows its own error page, and the browser never comes back.

## Finding the misconfigured side

With the [admin area](/docs/backend/admin/) on, AuthStack keeps a record of each SAML sign-in attempt, from the
request your app sends to the IdP's answer, or its absence. Every built-in store keeps it; a
[store of your own](/docs/backend/storage/custom/#saml-attempts) keeps it when it has an attempt store. The admin
area has a page for each SAML provider: open **SAML** and select the provider. It shows:

- **Give these to the IdP:** `SpEntityId`, each site's callback URL and the SP metadata URL.
- **What the app trusts:** the IdP's entity ID and sign-in URL, your `EmailDomains`, and the IdP's signing
  certificates with their dates.
- **Recent attempts:** the last 200, newest first, with a count of each outcome. Each refused or unanswered attempt
  has a line naming the side to fix and what to change, and **What the IdP sent** beside what your app expected.
- **Find by reference:** the `ref` the error screen showed.

A request with no answer 10 minutes after it went out shows as **No answer**. That is how the mistakes that never
reach your app show up: the IdP showed the person its own error page. A pattern says more than one attempt, so look
at the counts first: when no request comes back at all, the IdP's setup is wrong; when most come back, it is the
person.

| What the page shows | Side to fix | What to change |
|---|---|---|
| No request comes back | The IdP | At the IdP, an app with entity ID `SpEntityId` exists, its callback (Okta: Single sign-on URL; Entra: Reply URL) includes the site's callback URL, and the person is assigned to the app. The IdP's own error page names the cause (Entra: an `AADSTS` code) |
| Most come back, some don't | The IdP | Those people aren't assigned to the app at the IdP, or gave up on its sign-in page |
| Setup error `audience` | Both disagree | Set the IdP's audience (Okta: Audience URI; Entra: Identifier) to `SpEntityId`, or change `SpEntityId` if the IdP's value is the one meant |
| Setup error `recipient`, the Destination differs, or there is none | The app | The post reached your app, so the address the IdP used works and your app's idea of its own address is wrong: `BackendUrl`, the site in `Sites`, or the proxy's forwarded headers |
| Setup error `recipient`, the Destination is right and the Recipient differs or is missing | The IdP | Set the IdP's recipient to the callback URL (Okta: Recipient URL, or Use this for Recipient URL and Destination URL) |
| Setup error `issuer` | The app | `MetadataUrl` or `IdpEntityId` points at another IdP app or tenant |
| Setup error `signature`, signed by a certificate newer than the one trusted | The app | The IdP rotated its certificate: use `MetadataUrl`, or put the new certificate, whose thumbprint is shown, in `IdpCertificate` |
| Setup error `signature`, signed by another certificate | The app | The configured certificate or metadata belongs to another IdP app |
| Setup error `signature`, signed by the trusted certificate | The IdP | The signature doesn't verify: set the IdP to sign with SHA-256 |
| Setup error `signature`, nothing signed | The IdP | Turn signing on (Okta: Assertion Signature; Entra: Signing Option) |
| Setup error `clock` | How the app runs | Check NTP on your app's servers first. The page shows by how many seconds; when every attempt is off by about the same, it's a clock |
| Setup error `name_id` | Both disagree | Set the IdP to send the EmailAddress format or an `email` attribute, or change `NameIdFormat` |
| Setup error `request` | The IdP | It is set for sign-ins from its dashboard only, and ignores your app's requests |
| An address outside `EmailDomains`, and no one gets through | The app | Add the domain to `EmailDomains`, if it belongs to that company |
| An address outside `EmailDomains`, while others sign in | Neither side | That person's address isn't one of the company's domains, as for a guest account |
| Request not found, within 10 minutes of its start, or with no start in the record | How the app runs | Several app instances on the in-memory store, or the IdP posting to another site than the one the sign-in started on |
| Request not found, answered later | Neither side | The person took longer than 10 minutes |
| The same answer posted twice | Neither side | Such as by the browser's back button. The first one counted |
| Sign-in cookie changed | Neither side | The sign-in's cookie came back with another value than your app set: changed in the browser or on the way. Trying again works |
| Account locked | Neither side | The account is locked in the admin area |
| Unreadable response | Neither side | Malformed, more than one assertion, or no bearer confirmation. The log names what was wrong, and SAML-tracer shows what the IdP sent |
| Sign-in cookie missing | The app | Your app isn't served over HTTPS (the cookie is `Secure`), or the sign-in started on another host than the callback's site, such as `www` against the bare domain |
| The IdP answered with another status | The IdP | Its status and message are shown |
| The assertion is encrypted | The IdP | Turn assertion encryption off |
| The IdP's metadata couldn't be fetched | The app | Check `MetadataUrl`, and that your app can reach it |

The record holds what the checks compare, never what the IdP said about the person: no assertion XML, no attribute
value, no NameID value, no token or cookie. It keeps the names of the attributes sent, the address's domain, and the
account a sign-in reached. To see a response itself, use a browser extension such as SAML-tracer in your own browser.

Each provider keeps 200 attempts, and a new one replaces the oldest, so a flood of requests to the login or the
callback can push real attempts out, but never grows the record. Without the admin area nothing is recorded, and the
log is what's left. The record is kept by your store: see [Storage](/docs/backend/storage/) for its table or keys.
