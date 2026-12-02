---
title: Passkey sign-in
description: "Let people add a passkey once signed in and sign in with it: the backend settings, the sign-in item, the autofill and the button, browser support and errors."
---

A passkey signs a person in with the device's own check, a fingerprint, a face or a PIN, with no password and no email
round trip. AuthStack supports passkeys as a sign-in method next to any OIDC or SAML provider, GitHub and magic links,
and a person ends up in the same account whichever they use.

A person never signs up with a passkey. They sign in by magic link or a
provider, which proves their email address, then add a passkey from a
page of yours, and sign in with it from then on. The other method stays
their way in on a device or browser without the passkey. See
[Manage passkeys](/docs/passkeys/manage/) for adding one.

## Backend

Add a `passkey` entry under `Providers`, beside a `magic-link` entry or an
OAuth, OIDC or SAML provider:

```json
"Providers": {
  "github": { "Type": "oauth", "ClientId": "...", "ClientSecret": "..." },
  "passkey": { "RelyingPartyId": "example.com", "RelyingPartyName": "Example" }
}
```

The routes exist only when `RelyingPartyId` is set. With a `passkey` entry
and no other sign-in method, the app refuses to start:

```
AuthStack passkey needs another sign-in method beside it: add a magic-link entry, or an OAuth, OIDC or SAML provider, under AuthStack:Providers. A person signs in with that method first, which proves their address, then adds a passkey.
```

A provider your app registers itself counts too.

| Setting | Default | What it does |
|---|---|---|
| `RelyingPartyId` | required | The domain passkeys are bound to: the page's host, or a parent of it. **Changing it later strands every passkey already registered** |
| `RelyingPartyName` | required | The name the browser shows in its passkey prompt |
| `Origins` | `FrontendUrl`, else `BackendUrl`; with `Sites`, each site's | The origins (`scheme://host[:port]`) the ceremonies may run on. Each must be on `RelyingPartyId` |
| `ChallengeTtlMinutes` | `5` | How long a sign-in challenge, or one for adding a passkey, stays valid |
| `EnablePrf` | `false` | Also asks the passkey for its PRF output, for an app that opens a key with it. See [Unlock with a passkey](/docs/frontend/prf/#at-passkey-sign-in) |

The app also refuses to start on a configuration no sign-in could pass:
an empty `RelyingPartyName`, a `RelyingPartyId` that has a scheme, a port
or a path, a `ChallengeTtlMinutes` below 1, no origin to accept (set
`Origins`, `FrontendUrl` or `BackendUrl`, or `Sites`), or an origin that
is not on the `RelyingPartyId`. A passkey for `example.com` works on
`app.example.com`, and not the other way round.

Passkeys also need storage for credentials and challenges, which every
[store](/docs/backend/storage/) provides: the DynamoDB tables are listed
there.

For local development, use `localhost` as the `RelyingPartyId` and the frontend's origin, such as
`http://localhost:5173`. Browsers allow passkeys on `localhost` over HTTP and require HTTPS everywhere else.

Passkeys are discoverable and always ask for the device's own check. Keys are ES256 or RS256, and AuthStack asks for no
attestation.

## Frontend

Add the item to `signInItems`, beside the other sign-in method:

```ts
configure({
    // ...
    signInItems: [
        { id: 'github', label: 'Continue with GitHub' },
        { type: 'divider', label: 'or' },
        { id: 'magic-link' },
        { type: 'divider', label: 'or' },
        { id: 'passkey' },
    ],
});
```

`<authstack-sign-in>` then draws `<authstack-passkey-sign-in>`, a
**Sign in with a passkey** button. `label` changes its text:

```ts
{ id: 'passkey', label: 'Use a passkey' }
```

Or place `<authstack-passkey-sign-in>` on its own page, imported from `@authstackid/authstack-ui/passkey-sign-in`. See
[Components](/docs/frontend/components/#authstack-passkey-sign-in).

### Two ways in

**Autofill.** With a `magic-link` item beside the passkey item, the magic
link's email field is marked `autocomplete="username webauthn"`, and the
browser offers the passkeys this device holds in its autofill, for
browsers that can do that (`conditionalMediationSupported()` says whether
this one can). The person picks one, checks themselves, and they are in,
with nothing typed. The page asks for the email once, for both. The
request waits in the background from the moment the element appears.
With social providers only there is no field, and the button is the way
in.

`<authstack-passkey-sign-in>` looks for a field marked that way in its own
document or shadow root when it renders. A page that draws such a field
later calls the element's `restartAutofill()` once the field is there, as
`<authstack-sign-in>` does when **Send again** brings the magic link's
field back. It does nothing while the button's prompt is open.

After a failed request, the autofill starts again only when the backend
refused a passkey the person picked: a challenge that expired while the
page sat open (`challenge_invalid`), a response that did not verify
(`passkey_invalid`), or a passkey the server no longer knows
(`passkey_unknown`). The wait before each restart grows, 1, 2 and then 4
seconds, and after the third restart in a row it stays off until the
person uses the button or `restartAutofill()` runs. After any other
failure it stays off too, so a page whose backend cannot be reached makes
one call and stops: a network error, any other error answer from the
backend, such as a 5xx, or a page address the browser refuses.

**The button.** **Sign in with a passkey** opens the browser's own prompt, for when autofill does not appear. It can
also use a passkey on a phone, by QR code.

### Sign-in takes no identifier

The browser offers whichever passkeys it holds for your site, and the backend's first answer is the same for
everyone, so nothing in a response reveals whether an email has an account. A passkey's signature counter has to keep
rising when it keeps one: one that does not is refused as a possible copy. Synced passkeys report 0 throughout, which
is accepted.

## What it leaves behind

- A session like every other, with the provider recorded as `passkey`.
  Your `OnSignedInAsync` hook runs with `provider` set to `passkey`, and
  `isNew` `false`: the account existed before its passkey did.
- The session remembers which passkey signed it in, through every refresh. When the passkey is removed, the session
  ends; see [Manage passkeys](/docs/passkeys/manage/).
- A locked user is refused with `user_locked`. See [Hooks and the lock](/docs/backend/hooks/#the-lock).

## Browser support

Passkeys need a browser with WebAuthn, and the autofill needs a browser that lists passkeys in the email field.
`passkeysSupported()` and `conditionalMediationSupported()` say whether this browser has each; see
[authManager](/docs/frontend/auth-manager/#passkeys).

Checked in November 2026 on a Mac with macOS 27 and Touch ID, with
[`EnablePrf`](#backend) on: adding a passkey to a signed-in account, the
button, the magic link field's autofill, and a second sign-in with the same
passkey.

| Browser | Passkey stored in | Adding, button, autofill, second sign-in | PRF output at sign-in |
|---|---|---|---|
| Safari 27 | Apple Passwords | Worked | Yes, the same at every sign-in |
| Chrome 158 | Apple Passwords | Worked | Yes, the same at every sign-in |
| Chrome 158 | Chrome's own store ("Your Chrome profile") | Worked | No output |

Chrome offered the passkeys of both stores in the same prompt and autofill, each with its store's name. Safari's prompt
offered only those in Apple Passwords, so the passkey saved in Chrome's own store did not show there. See
[Unlock with a passkey](/docs/frontend/prf/#browser-support) for PRF.

## When it fails

The components show wording for each failure, and a dismissed prompt shows
nothing, since it is the person's own choice. You can replace the wording
with [`messages`](/docs/frontend/wording/#failed-passkey-steps), under the
code shown here. `PasskeyError` carries a `code`, and you see the same codes
if you call `authManager` yourself:

| Code | Shown as | Cause |
|---|---|---|
| `cancelled` | nothing | The person dismissed the prompt, or it timed out |
| `not_supported` | This browser cannot use passkeys. | No WebAuthn in this browser |
| `security` | Passkeys are not available on this address. | The page's host does not fit the `RelyingPartyId`, or it is not served over HTTPS |
| `already_registered` | This device already has a passkey for your account. | The authenticator holds one for this account |
| `request_pending` | Another passkey prompt is already open. Close it, then try again. | Chromium says another passkey prompt on the page is still open ("A request is already pending.") |
| `challenge_invalid` | That took too long. Please try again. | The challenge expired |
| `passkey_invalid` | That passkey could not be verified. Please try again. | The response did not verify |
| `passkey_unknown` | That passkey is not registered here. Sign in another way, then add a new one. | One removed on the server, still on the device |
| `user_locked` | This account has been locked. Contact support for help. | The user is locked |
| `wrong_passkey` | That is not the passkey this page was signed in with. Use the same one, or sign in again. | Only by `signInWithPasskey({ credentialId })`, as locking on resume calls it: another passkey answered |
| `passkey_failed` | Something went wrong. Please try again. | The backend answered with no error code of its own, such as a 404 for a passkey route that isn't configured, or a proxy's 502. Or a 2xx answer was not a JSON object, such as a development server's page when the [proxy](/docs/frontend/setup/#vite-dev-proxy) is missing, or the sign-in's answer was not a completed sign-in |

Anything else shows "Something went wrong. Please try again." The full list of backend codes is on
[Error codes](/docs/backend/errors/).

## Without a component

`authManager` has the calls the components use: `registerPasskey(options?)`
and `signInWithPasskey(options?)`. They throw `PasskeyError`. See
[authManager](/docs/frontend/auth-manager/#passkeys).
