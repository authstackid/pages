---
title: Change the wording
description: "Replace the text of the AuthStack components with the messages option of configure(): how keys and placeholders work, and every key with its English text."
---

## Pass `messages` to `configure()`

The components write their text in English. To use another language, or
another tone, pass `messages` to `configure()`: one flat map from a key to
the text that replaces it.

```ts
configure({
    baseUrl: '/authstack',
    // …
    messages: {
        link_expired: 'Dieser Anmeldelink ist abgelaufen oder wurde schon benutzt. Bitte fordere einen neuen an.',
        passkey_unknown: 'Dieser Passkey ist hier nicht registriert. Melde dich anders an und füge einen neuen hinzu.',
        'callback.back': 'Zurück zur Anmeldung',
        'magic_link.sent_body': 'Wir haben einen Anmeldelink an {email} geschickt.',
    },
});
```

An app in several languages keeps one such object per language and passes
the one it needs when it starts.

- **A key you leave out keeps its English.** So does a text whose key is
  misspelled: a key the package does not have is ignored.
- **There are two kinds of key.** A failure code, such as `link_expired`, is
  the wording for that failure. The text of everything else has a key of its
  own, `<component>.<what>`, such as `callback.back`. The map is flat: a
  nested object makes `configure()` throw a `TypeError` that names the key.
- **A `{name}` in a text stands for a value the component knows**, such as
  the address a link was sent to. Put it where your language wants it. A
  placeholder you leave out leaves that value out, and one the component
  doesn't know shows as written. The tables below list each key's
  placeholders.
- **A text is plain text.** HTML in it shows as typed. The address in the
  "link sent" line is set in bold by the component, wherever your text puts
  it.
- **A label you set wins over its key.** That covers `label`, `placeholder`
  and `submitLabel` on a `signInItems` item, the labels in `registerItems`,
  and the `label` attribute of `<authstack-passkey-register>` and
  `<authstack-admin-open>`. The key is what the component says when you set
  none.
- **The components read `messages` when they draw**, so pass it in the
  `configure()` call at start-up. Components already on the page don't
  redraw when `configure()` runs again.
- **In TypeScript**, `Messages` is the type of the map and `MessageKey` the
  type of its keys, so a misspelled key is a compile error. Both are
  exported by `@authstackid/authstack-ui`.

## What is not a key

These stay as they are:

- The admin pages, which stay English. The `<authstack-admin-open>` button
  that opens them is a key, `admin_open.label`.
- The "Powered by AuthStack" credit under the sign-in controls; see
  [License](/docs/license/).
- What the page says before `configure()` has run: "AuthStack.configure()
  has not been called.", and the disabled **Sign in** button
  `<authstack-sign-in>` draws with it.
- The error text the backend sends with a refused exchange, magic link or
  registration, which the callback's error state and the register page show
  as the backend worded it.
- The package's note on a wrong `baseUrl`, and the browser's own error for a
  request that never reached the backend. See
  [Errors](/docs/frontend/errors/).
- The text of a failed refresh, `Refresh failed ({status})`, which no
  component shows. An app that reads `authManager` or catches
  `refreshTokens()` gets it.

## Failed sign-ins on the callback screen

The key is the code that arrives as `?error=<code>`, or that the backend
answers a magic link's token with. A code that has no key here shows
`callback.failed`. What each code means is on
[Components](/docs/frontend/components/#failed-sign-ins).

| Key | English |
|---|---|
| `email_unverified` | Seems we are not able to verify your email. Try a different provider or email identity. |
| `email_unverified_action_required` | We could not confirm a verified email address on that account. Add and verify a primary email address there, then try again — or use a different provider. |
| `token_invalid` | This sign-in link has expired. Please start again. |
| `state_replayed` | This sign-in link has already been used. Please start again. |
| `csrf_missing` | We could not confirm this sign-in started in this browser. Please start again. |
| `csrf_invalid` | We could not confirm this sign-in started in this browser. Please start again. |
| `provider_unknown` | That sign-in option is no longer available. Please choose another. |
| `provider_error` | Sign-in could not be completed. Please try again. |
| `provider_denied` | Sign-in was cancelled or refused at the provider. Choose how to sign in. |
| `provider_setup_error` | Single sign-on is not set up correctly, so sign-in could not be completed. |
| `link_expired` | This sign-in link has expired or was already used. Please request a new one. |
| `user_locked` | This account has been locked. Contact support for help. |

## Failed passkey steps

The key is the code of the failed step: an error code of the backend, or an
outcome the browser reports. A code with no key here shows `passkey.failed`,
and so does a failure that has no code. A dismissed prompt, `cancelled`,
shows nothing.

| Key | English |
|---|---|
| `challenge_invalid` | That took too long. Please try again. |
| `passkey_invalid` | That passkey could not be verified. Please try again. |
| `passkey_unknown` | That passkey is not registered here. Sign in another way, then add a new one. |
| `sign_in_required` | Sign in first. |
| `passkey_not_found` | That passkey was already removed. |
| `invalid_name` | Use 1 to 64 characters for the name. |
| `user_locked` | This account has been locked. Contact support for help. |
| `already_registered` | This device already has a passkey for your account. |
| `not_supported` | This browser cannot use passkeys. |
| `security` | Passkeys are not available on this address. |
| `request_pending` | Another passkey prompt is already open. Close it, then try again. |
| `prf_unavailable` | This passkey cannot unlock here on this device. |
| `wrong_passkey` | That is not the passkey this page was signed in with. Use the same one, or sign in again. |

`user_locked` is in both tables: one key, one text, for the callback
screen and the passkey steps.

## The text of each component

### Text of `<authstack-callback>`

| Key | English | Placeholders |
|---|---|---|
| `callback.pending` | Completing sign in… |  |
| `callback.failed` | Sign-in could not be completed. Please try again. |  |
| `callback.try_again` | Try {provider} again | `{provider}` |
| `callback.back` | Back to sign in |  |
| `callback.no_token` | No authentication nonce or link token found in URL. |  |
| `callback.error` | Authentication failed. Please try again. |  |
| `callback.setup_audience` | Single sign-on is not set up correctly: the identity provider names another audience (entity ID) than this app. |  |
| `callback.setup_recipient` | Single sign-on is not set up correctly: the identity provider sent the response to another address than the callback URL of this app. |  |
| `callback.setup_issuer` | Single sign-on is not set up correctly: the response came from another identity provider than the one this app trusts. |  |
| `callback.setup_signature` | Single sign-on is not set up correctly: the response is not signed with a certificate and an algorithm this app trusts (SHA-256 or stronger). |  |
| `callback.setup_clock` | Single sign-on is not set up correctly: the response is outside its time window. Check the clocks of both servers. |  |
| `callback.setup_name_id` | Single sign-on is not set up correctly: the identity provider sent no usable email address. Send the EmailAddress NameID format, or a persistent NameID with an email attribute. |  |
| `callback.setup_request` | Single sign-on is not set up correctly: the identity provider ignored the sign-in request of this app. Allow sign-ins started from the app. |  |
| `callback.reference` | Reference: {ref}. The administrator of this app can find this sign-in by it. | `{ref}` |

### Text of `<authstack-sign-in>`

| Key | English | Placeholders |
|---|---|---|
| `sign_in.signing_in` | Signing in… |  |
| `invalid_email` | Enter a valid email address. |  |
| `magic_link.label` | Email |  |
| `magic_link.placeholder` | you@example.com |  |
| `magic_link.submit` | Send sign-in link |  |
| `magic_link.rate_limited` | Too many sign-in links for this address. Try again later. |  |
| `magic_link.failed` | Something went wrong. Please try again. |  |
| `magic_link.sent_title` | Check your inbox |  |
| `magic_link.sent_body` | We sent a sign-in link to {email}. | `{email}` |
| `magic_link.send_again` | Send again |  |
| `sso.label` | Sign in with SSO |  |
| `sso.email_label` | Work email |  |
| `sso.placeholder` | you@company.com |  |
| `sso.submit` | Continue with SSO |  |
| `sso_not_found` | Single sign-on is not set up for this email address. Sign in another way. |  |
| `sso.failed` | Something went wrong. Please try again. |  |

`sign_in.signing_in` is the name a screen reader reads on a provider button
while it signs in. `invalid_email` is the magic link form's text for an
address the backend refused, a failure code like those above, and
`magic_link.rate_limited` its text once the address has had its links for
the window. `magic_link.failed` is the text for any other failure to send a
link.

The `sso` keys are the **Sign in with SSO** item's: `sso.label` is its
button and the name of its form, and `sso_not_found` its text for an address
whose domain no SAML provider has, a failure code like `invalid_email`,
which it shows for an address the backend refused. `sso.failed` is the text
for any other failure to look the address up.

### Text of `<authstack-passkey-sign-in>`

| Key | English | Placeholders |
|---|---|---|
| `passkey.sign_in` | Sign in with a passkey |  |
| `passkey.failed` | Something went wrong. Please try again. |  |

### Text of `<authstack-register>`

| Key | English | Placeholders |
|---|---|---|
| `register.loading` | Loading… |  |
| `register.back` | Back to sign in |  |
| `register.email_label` | Email |  |
| `register.name_label` | Display name |  |
| `register.submit` | Create account |  |
| `register.failed` | Registration failed. Please try again. |  |
| `register.expired` | Registration link has expired. Please sign in again. |  |
| `register.not_found` | Registration state not found or expired. |  |
| `register.refreshed` | Registration page was refreshed. Please sign in again to continue. |  |

`register.expired` and `register.failed` are the page's texts for a failure
that carries no message. `register.not_found` and `register.refreshed` are
the texts of the errors `authManager.getRegistrationInfo()` throws when the
registration is gone, which the page shows.

### Text of the auth manager's errors

When the backend refuses an exchange, a magic link or a registration and
sends no message of its own, such as a proxy answering 502, or answers with
something that is no sign-in, `authManager` throws an error with one of
these texts. The callback's error state and the register page show it. A
message the backend does send is shown instead, as the backend worded it.
`{status}` is the HTTP status. `server.incomplete` is also what a refresh
that returns no session reads, and the message of the `PasskeyError` for a
passkey sign-in whose answer is no sign-in. The passkey components show
`passkey.failed` for that one.

| Key | English | Placeholders |
|---|---|---|
| `server.incomplete` | The server did not complete the sign-in. |  |
| `server.exchange_failed` | Exchange failed ({status}) | `{status}` |
| `server.link_failed` | Sign-in failed ({status}) | `{status}` |
| `server.registration_failed` | Registration failed ({status}) | `{status}` |

### Text of `<authstack-passkey-register>`

| Key | English | Placeholders |
|---|---|---|
| `passkey_register.label` | Add a passkey |  |
| `passkey_register.added` | Passkey added. Next time, sign in with it. |  |

### Text of `<authstack-device-manager>`

| Key | English | Placeholders |
|---|---|---|
| `device_manager.default_name` | Passkey |  |
| `device_manager.list_label` | Your passkeys |  |
| `device_manager.loading` | Loading your passkeys… |  |
| `device_manager.empty` | You have no passkeys yet. |  |
| `device_manager.meta` | Added {added} · Last used {lastUsed} | `{added}`, `{lastUsed}` |
| `device_manager.rename` | Rename |  |
| `device_manager.rename_label` | Rename {name} | `{name}` |
| `device_manager.remove` | Remove |  |
| `device_manager.remove_label` | Remove {name} | `{name}` |
| `device_manager.name_label` | Name for this passkey |  |
| `device_manager.name_placeholder` | For example, Work laptop |  |
| `device_manager.save` | Save |  |
| `device_manager.cancel` | Cancel |  |
| `device_manager.confirm_label` | Confirm removing this passkey |  |
| `device_manager.confirm_warning` | Remove it? Every device it signed in is signed out. |  |
| `device_manager.keep` | Keep |  |
| `device_manager.renamed` | Renamed to {name}. | `{name}` |
| `device_manager.removed` | Removed {name}. | `{name}` |

The `{added}` and `{lastUsed}` dates are written by the browser in the
person's own date format. `device_manager.list_label`, `.rename_label`,
`.remove_label`, `.name_label` and `.confirm_label` are the names a screen
reader reads for a control, not text on the screen.

### Text of `<authstack-admin-open>`

| Key | English | Placeholders |
|---|---|---|
| `admin_open.label` | AuthStack Admin |  |
