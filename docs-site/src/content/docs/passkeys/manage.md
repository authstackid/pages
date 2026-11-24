---
title: Manage passkeys
description: "Let a signed-in person add a passkey, see their passkeys, rename them and remove one, and what removing a passkey does to the sessions it signed in."
---

A person who signed in another way can add a passkey, and anyone with passkeys can see and remove them. Two
components do it, and you place them on an account page. Both need passkeys set up first; see
[Passkey sign-in](/docs/passkeys/sign-in/).

```ts
import '@authstackid/authstack-ui/passkey-register';
import '@authstackid/authstack-ui/device-manager';
```

```html
<authstack-passkey-register></authstack-passkey-register>
<authstack-device-manager></authstack-device-manager>
```

## Add a passkey

`<authstack-passkey-register>` is a button, **Add a passkey**. It adds a passkey to the account of the person who is
signed in, whether they came in with Google, GitHub or a magic link. From then on they can sign in either way, to the
same account.

```html
<authstack-passkey-register label="Add a passkey"></authstack-passkey-register>
```

When the person clicks, the browser opens its passkey prompt. A device that
already holds a passkey for the account answers `already_registered`, since
the account lists its passkeys so the authenticator refuses a duplicate.
When it is done, the button gives way to "Passkey added. Next time, sign in
with it." and the element fires `authstack-passkey-added` on itself, with
`bubbles` and `composed` set, so a listener on the document hears it:

```ts
document.addEventListener('authstack-passkey-added', () => {
    // refresh your own account page, or show a tip
});
```

The element renders nothing in a browser that cannot use passkeys. It takes
`label` for its text and `prfOutputHandler` for an app that wants the new
passkey's PRF output; see
[Unlock with a passkey](/docs/frontend/prf/#at-passkey-sign-in).

## The list

`<authstack-device-manager>` lists the signed-in person's passkeys, oldest first. Each shows its name, when it was added
and when it was last used.

- **Rename** gives a passkey a name of 1 to 64 characters, such as "Work laptop", so a person can tell them apart. The
  name is trimmed, and cannot hold control characters. A passkey has no name until the person gives it one, and the
  list shows "Passkey" until then.
- **Remove** asks first. The prompt reads "Remove it? Every device it signed in is signed out."

**Rename** puts the cursor in the name field, where Enter saves and Escape
cancels. **Remove** moves focus to **Keep**, so a stray Enter keeps the
passkey. A rename or removal of a passkey that was removed meanwhile, from
another device, shows "That passkey was already removed." and reloads the
list. With nobody signed in, the element shows "Sign in first."

The text of the list, its buttons and the prompt can be replaced with
[`messages`](/docs/frontend/wording/#text-of-authstack-device-manager).

After a removal the element fires `authstack-passkey-removed`, with the passkey's credential id as `event.detail`.
It reloads its list on its own when an `<authstack-passkey-register>` on the page adds one, so the two work together
with no wiring.

```ts
document.addEventListener('authstack-passkey-removed', (e) => {
    console.log('removed', (e as CustomEvent<string>).detail);
});
```

The list shows only what a person needs to tell passkeys apart. The public key, the signature counter and the
authenticator model stay on the server.

## What removing a passkey does

Removing a passkey is how a lost or stolen device loses access:

- The passkey can no longer sign in. A device that still has it is told `passkey_unknown`.
- Every session that passkey signed in is deleted, including after the session has rotated, so a device that is
  still signed in is signed out at its next refresh. The person's other sessions stay.
- `/refresh` refuses a session whose passkey no longer exists, which closes the window for a sign-in that was in flight
  when the passkey was removed.
- A device that signed in using a phone's passkey by QR code used the phone's passkey, so removing the phone's passkey
  signs that device out as well.
- The removal is recorded in the person's activity as `passkey_removed`, visible in the
  [admin area](/docs/backend/admin/#what-it-shows).
- The account stays. The person signs in the other way, by magic link or a
  provider, and can add a new passkey.

Another person's passkey answers like one that does not exist (`passkey_not_found`), so a credential id reveals nothing
about whose it is.

## A removed passkey stops being offered

A device can still hold a passkey the server has removed, and offer it in the autofill and in the browser's prompt,
where choosing it fails with `passkey_unknown`. Where the browser supports the WebAuthn signal API, AuthStack tells it
which passkeys the server no longer has, and the browser stops offering them:

- A sign-in that fails with `passkey_unknown` tells the browser that passkey is unknown
  (`PublicKeyCredential.signalUnknownCredential()`). That covers the button, the autofill and an unlock after a session
  expired.
- When the list loads, and again after a removal, the browser is told which passkeys the server holds
  (`PublicKeyCredential.signalAllAcceptedCredentials()`). After a removal the list is read from the server again, so a
  passkey added meanwhile from another tab or device is not left out. A person's last passkey going is told as an empty
  list.

What a signal does is up to the browser and the passkey store behind it. A browser without the API changes nothing, and
a store may ignore a signal. Nothing in AuthStack waits for a signal or depends on it, and an error from one is
ignored. The backend sends what the list needs, `rpId` and `userId`, with `GET /passkey/devices`; see
[Endpoints](/docs/backend/endpoints/#passkeys).

## Without the components

`authManager` has the calls: `listPasskeys()`, `renamePasskey(credentialId,
name)`, `removePasskey(credentialId)` and `registerPasskey()`. They need a
signed-in user, and throw `PasskeyError` with `sign_in_required` when there
is none. `listPasskeys()` and `removePasskey()` send the signals above too,
so an app with its own list needs nothing more. All four renew an access
token that expired while the page sat open: on a `401` they refresh the
session once and send the request again. The routes behind them are `GET`,
`PATCH` and `DELETE` on `/passkey/devices`, and for `registerPasskey()`
`POST /passkey/register/begin` and `/passkey/register/complete`. See
[authManager](/docs/frontend/auth-manager/#passkeys) and
[Endpoints](/docs/backend/endpoints/#passkeys).
