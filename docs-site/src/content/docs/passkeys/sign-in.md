---
title: Passkey sign-in
description: "Let people sign in and sign up with passkeys: the backend settings, the frontend item, the three ways in, the sign-up code, browser support and errors."
---

A passkey signs a person in with the device's own check, a fingerprint, a face or a PIN, with no password and no email
round trip. AuthStack supports passkeys as a sign-in method next to OAuth, OIDC and magic link, and a person ends up
in the same account whichever they use.

## Backend

Add a `passkey` entry under `Providers`:

```json
"Providers": {
  "passkey": { "RelyingPartyId": "example.com", "RelyingPartyName": "Example" }
}
```

The routes exist only when `RelyingPartyId` is set.

| Setting | Default | What it does |
|---|---|---|
| `RelyingPartyId` | required | The domain passkeys are bound to: the page's host, or a parent of it. **Changing it later strands every passkey already registered** |
| `RelyingPartyName` | required | The name the browser shows in its passkey prompt |
| `Origins` | `FrontendUrl`, else `BackendUrl` | The origins (`scheme://host[:port]`) the ceremonies may run on. Each must be on `RelyingPartyId` |
| `ChallengeTtlMinutes` | `5` | How long a sign-in or sign-up challenge stays valid |
| `CodeSendLimit.MaxSends` | `3` | How many email codes one address is sent in a window. See [Limits](/docs/backend/email/#limits) |
| `CodeSendLimit.WindowMinutes` | `60` | How long that window lasts |
| `EnablePrf` | `false` | Also asks the passkey for its PRF output, for an app that opens a key with it. See [Unlock with a passkey](/docs/frontend/prf/#at-passkey-sign-in) |

The app refuses to start on a configuration no sign-in could pass: an
empty `RelyingPartyName`, a `RelyingPartyId` that has a scheme, a port or
a path, a `ChallengeTtlMinutes` or a `CodeSendLimit` value below 1, no
origin to accept (set `Origins`, `FrontendUrl` or `BackendUrl`), or an
origin that is not on the `RelyingPartyId`. A passkey for `example.com`
works on `app.example.com`, and not the other way round.

Passkeys also need storage for credentials, challenges and email codes, which every [store](/docs/backend/storage/)
provides: the DynamoDB tables are listed there.

For local development, use `localhost` as the `RelyingPartyId` and the frontend's origin, such as
`http://localhost:5173`. Browsers allow passkeys on `localhost` over HTTP and require HTTPS everywhere else.

Passkeys are discoverable and always ask for the device's own check. Keys are ES256 or RS256, and AuthStack asks for no
attestation.

## Frontend

Add the item to `signInItems`:

```ts
configure({
    // ...
    signInItems: [
        { id: 'passkey' },
        { type: 'divider', label: 'or' },
        { id: 'github', label: 'Continue with GitHub' },
    ],
});
```

`<authstack-sign-in>` then draws `<authstack-passkey-sign-in>`, which offers three ways in. Its texts can be changed:

```ts
{ id: 'passkey', label: 'Sign in with a passkey', emailLabel: 'Email', placeholder: 'you@example.com', continueLabel: 'Continue with email' }
```

Or place `<authstack-passkey-sign-in>` on its own page, imported from `@authstackid/authstack-ui/passkey-sign-in`. See
[Components](/docs/frontend/components/#authstack-passkey-sign-in).

### The three ways in

**Autofill.** The email field is marked so the browser offers the passkeys this device holds in its autofill, for
browsers that can do that (`conditionalMediationSupported()` says whether this one can). The person picks one, checks
themselves, and they are in, with nothing typed. The request waits in the background from the moment the element
appears.

After a failed request, the autofill starts again only when the backend refused a passkey the person picked: a challenge
that expired while the page sat open (`challenge_invalid`), a response that did not verify (`passkey_invalid`), or a
passkey the server no longer knows (`passkey_unknown`). The wait before each restart grows, 1, 2 and then 4 seconds,
and after the third restart in a row it stays off until the person uses the button or comes back to the email step.
After any other failure it stays off too, so a page whose backend cannot be reached makes one call and stops: a network
error, any other error answer from the backend, such as a 5xx, or a page address the browser refuses.

**The button.** **Sign in with a passkey** opens the browser's own prompt, for when autofill does not appear. It can
also use a passkey on a phone, by QR code.

**Sign-up by email code.** A person with no passkey on this device types their email and chooses **Continue with
email**. AuthStack sends a 6-digit code, and entering it creates a passkey on this device. For a new address that is
sign-up: the account is created and the person is signed in. For an address that has an account, it is the way back in
when their devices are gone: the passkey is added to the account.

Entering the code starts the passkey request, which uses the code up. If the
person then dismisses the browser's prompt, **Create passkey** opens it
again with the same code until that request times out, so they need no new
code.

The code is single use, valid for 10 minutes, void after 5 wrong tries, and at most 3 are sent per address per
hour by default. It goes out through the settings of the `magic-link` provider, so sign-up by email needs those; see
[Email](/docs/backend/email/). Without them the code route does not exist, so **Continue with email** fails with the
generic error, and passkeys can be added only by someone already signed in. Set the email settings up to offer sign-up
by email. They turn magic link on too (see
[Email](/docs/backend/email/)).

### Sign-in takes no identifier

The browser offers whichever passkeys it holds for your site, and the backend's first answer is the same for
everyone, so nothing in a response reveals whether an email has an account. A passkey's signature counter has to keep
rising when it keeps one: one that does not is refused as a possible copy. Synced passkeys report 0 throughout, which
is accepted.

## What it leaves behind

- A session like every other, with the provider recorded as `passkey`. Your `OnSignedInAsync` hook runs with
  `provider` set to `passkey`, and `isNew` `true` on a sign-up that created the account.
- A new user's name starts as their email address, since a passkey sign-up
  asks for no name. To rename them, save the user from your hook; see
  [Changing the user](/docs/backend/hooks/#changing-the-user).
- The session remembers which passkey signed it in, through every refresh. When the passkey is removed, the session
  ends; see [Manage passkeys](/docs/passkeys/manage/).
- A locked user is refused with `user_locked`. See [Hooks and the lock](/docs/backend/hooks/#the-lock).

## Browser support

Passkeys need a browser with WebAuthn, and the autofill needs a browser that lists passkeys in the email field.
`passkeysSupported()` and `conditionalMediationSupported()` say whether this browser has each; see
[authManager](/docs/frontend/auth-manager/#passkeys).

Checked in November 2026 on a Mac with macOS 27 and Touch ID, with [`EnablePrf`](#backend) on: sign-up by email code,
the button, the autofill, and a second sign-in with the same passkey.

| Browser | Passkey stored in | Sign-up, button, autofill, second sign-in | PRF output at sign-in |
|---|---|---|---|
| Safari 27 | Apple Passwords | Worked | Yes, the same at every sign-in |
| Chrome 157 | Apple Passwords | Worked | Yes, the same at every sign-in |
| Chrome 157 | Chrome's own store ("Your Chrome profile") | Worked | No output |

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
| `invalid_email` | Enter a valid email address. | Not an address |
| `rate_limited` | Too many codes for this address. Try again later. | The `CodeSendLimit` |
| `code_invalid` | That code is wrong or has expired. Check it, or send a new one. | The code |
| `challenge_invalid` | That took too long. Please try again. | The challenge expired |
| `passkey_invalid` | That passkey could not be verified. Please try again. | The response did not verify |
| `passkey_unknown` | That passkey is not registered here. Sign in another way, then add a new one. | One removed on the server, still on the device |
| `registration_conflict` | Something changed while you were signing up. Please start again. | A concurrent sign-up |
| `user_locked` | This account has been locked. Contact support for help. | The user is locked |
| `wrong_passkey` | That is not the passkey this page was signed in with. Use the same one, or sign in again. | Only by `signInWithPasskey({ credentialId })`, as locking on resume calls it: another passkey answered |
| `passkey_failed` | Something went wrong. Please try again. | The backend answered with no error code of its own, such as a 404 for a passkey route that isn't configured, or a proxy's 502 |

Anything else shows "Something went wrong. Please try again." The full list of backend codes is on
[Error codes](/docs/backend/errors/).

## Without a component

`authManager` has the calls the components use: `requestPasskeyCode(email)`, `registerPasskey(proof?, options?)` and
`signInWithPasskey(options?)`. They throw `PasskeyError`. See [authManager](/docs/frontend/auth-manager/#passkeys).
