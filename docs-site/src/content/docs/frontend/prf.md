---
title: Unlock with a passkey
description: Three functions in authstack-ui that give an app a passkey's PRF output, to open a key it keeps on the device. How to use them, their errors, and which browsers can do it.
---

An app that keeps an encryption key on the device can open it with one biometric tap instead of a passphrase. The
tap asks a passkey for its **PRF output**, a value only that passkey can produce, and the app uses it to open its key.

Three functions in `@authstackid/authstack-ui` run that ceremony. They work in an app that signed in any way, OAuth
or magic link included. They draw nothing, call no backend and store nothing: the app keeps the credential ID and
decides what to do with the output.

| Function | It does |
|---|---|
| `prfSupported()` | Says whether this browser can do PRF, without a prompt |
| `createPrfCredential(salt, user, options?)` | Creates a passkey for the signed-in user and returns its ID and the output for `salt` |
| `getPrfOutput(credentialId, salt, options?)` | Returns the output for that passkey and `salt`, after Face ID, Touch ID, Windows Hello or a PIN |

```ts
import { prfSupported, createPrfCredential, getPrfOutput } from '@authstackid/authstack-ui';
```

In a page without a bundler, the UMD build has the same three on `window.AuthStack`.

## The output

- **Deterministic.** The same passkey and the same salt always give the same 32 bytes.
- **Hardware-bound.** The authenticator computes it (Secure Enclave, TPM, a security key). The page only sees the result.
- **Gated by user verification.** It is produced only after the person verifies themselves.
- **Bound to the RP ID**, as the passkey is.
- **Per passkey.** The same salt gives a different output on another passkey. A synced passkey (iCloud Keychain,
  Google Password Manager) is one passkey on all of the person's devices in that sync account, so it gives the same
  output on each. A device-bound key gives its own.

## Use it

The first time on a device, while the app's key is open another way (a passphrase, say), create the passkey and seal the
key under the output. Later, the output opens it.

```ts
// A fixed salt per purpose. It is not secret, and the same salt always gives the same output.
const SALT = new TextEncoder().encode('my-app:unlock:v1');

async function wrappingKey(output: Uint8Array): Promise<CryptoKey>
{
    const material = await crypto.subtle.importKey('raw', output, 'HKDF', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
        { name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(), info: new TextEncoder().encode('my-app:wrap:v1') },
        material,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']);
}

// Set up, once per device
if (await prfSupported())
{
    const { credentialId, output } = await createPrfCredential(SALT, {
        id: user.id,
        name: `${user.email} (unlock)`,
        displayName: `${user.name} (unlock)`,
    });
    const sealed = await sealKey(appKey, await wrappingKey(output)); // your own code
    keepOnDevice(credentialId, sealed);                              // your own storage
}

// Every unlock after that
const output = await getPrfOutput(credentialId, SALT);
const appKey = await openKey(sealed, await wrappingKey(output));
```

Run the output through HKDF with a purpose label of your own before using it as a key, as above. Don't use the
output itself.

## The functions

### `prfSupported()`

Returns a promise of `true` or `false`, and never shows a prompt. It reports what the browser says about the PRF
extension. A browser that doesn't say gets a yes only when it has a platform authenticator, which is a guess:
`createPrfCredential` is the authority, and throws `prf_unavailable` when the authenticator can't do it. Call
`prfSupported()` to decide whether to offer the unlock at all.

### `createPrfCredential(salt, user, options?)`

Creates a platform passkey with the PRF extension and returns `{ credentialId, output }`. The browser shows its
passkey prompt.

| Argument | What it is |
|---|---|
| `salt` | Bytes of your choosing: a `Uint8Array` or an `ArrayBuffer` |
| `user.id` | Your own ID for the user, at most 64 bytes as UTF-8 |
| `user.name`, `user.displayName` | How the passkey is listed. Password managers show it beside the person's sign-in passkeys, so make it clear: `you@example.com (unlock)` |
| `options.rpId` | See below |

`credentialId` is a base64url string. Keep it: `getPrfOutput` needs it, and AuthStack keeps nothing.

Some authenticators can't evaluate PRF while creating a passkey and report only that it is enabled. Then
`createPrfCredential` runs the follow-up `get` itself, and the person is prompted a second time, once. If they dismiss
that second prompt, the new passkey stays unused and the call throws; call it again.

### `getPrfOutput(credentialId, salt, options?)`

Returns the output as a `Uint8Array`. The credential ID is the only entry in `allowCredentials`, so the browser goes
straight to that passkey, with no server involved. If the passkey is gone (deleted from the password manager, or in
another browser profile), the call fails with `cancelled`, and the app falls back to whatever it uses otherwise.

### The RP ID

The RP ID defaults to the page's host. Set `options.rpId` for one passkey across subdomains, such as `example.com` from
`app.example.com`, and pass the same value to every call. A development host such as `https://app.local`, served over
HTTPS with a certificate the browser trusts, gets passkeys of its own, apart from production's.

## Errors

The functions throw `PasskeyError`, whose `code` is one of:

| Code | Meaning |
|---|---|
| `not_supported` | The browser has no passkeys, or doesn't support what was asked |
| `cancelled` | The person dismissed the prompt, it timed out, or the passkey wasn't found |
| `security` | Passkeys aren't available on this address, or the RP ID doesn't fit it |
| `passkey_invalid` | The browser failed the ceremony for another reason |
| `prf_unavailable` | The authenticator gave no PRF output on this device |

A dismissed prompt is the person's own choice, not a fault to report.

## Things to weigh

- **The output is lost with the passkey.** Keep the app's key recoverable some other way.
- **A synced passkey opens on every device in its sync account.** A sealed copy kept on your server would open on any
  of them with no other step. A copy kept on the device doesn't travel.
- **Fall back.** A browser or authenticator without PRF is normal. Keep whatever the app used before.

## Browser support

Checked October 2026.

| Platform | PRF |
|---|---|
| Chrome and Edge 116+ | Yes, with security keys that support it, and on a Mac with passkeys saved to iCloud Keychain. A passkey Chrome keeps in its own store on a Mac ("this device") gives no output: `prf_unavailable` |
| Safari 18+ | Platform authenticators only (iCloud Keychain). Not with external security keys |
| Firefox | In part, depending on the platform and the authenticator. Ask `prfSupported()` |

Support depends on the browser, the operating system and the authenticator together, so a yes in one browser can
still be a `prf_unavailable` on a device whose authenticator can't do it. In Chrome on a Mac, the default "this
device" store is one: the person gets PRF by choosing iCloud Keychain under **Save another way**. Treat
`prf_unavailable` as no PRF, and let them try again.
