---
title: Components
description: "The AuthStack web components for sign-in, passkeys and the admin link: where to mount each, its attributes and events, the failure codes, and the CSS classes."
---

AuthStack's web components cover the sign-in screens and the passkey controls. They render in the light DOM, so your CSS
reaches every element inside them, and every internal class starts with `authstack-`. Configure the package first; see
[Frontend setup](/docs/frontend/setup/).

| Element | Mount it on | It does |
|---|---|---|
| `<authstack-sign-in>` | Your sign-in route | Draws the buttons, the magic link form and the passkey sign-in from `signInItems` |
| `<authstack-callback>` | `/auth/callback`, or the backend's `FrontendCallbackPath` | Redeems the one-time nonce, or signs in with a magic link's token, then goes to `redirects.signedIn`, or to the `redirectUrl` your `OnSignedInAsync` hook chose, or to `redirects.register`; draws a failure |
| `<authstack-register>` | The route in `redirects.register` | Shows the verified email and the name, and confirms a new user |
| `<authstack-passkey-sign-in>` | Your sign-in route, or drawn by `<authstack-sign-in>` | Passkey sign-in and sign-up |
| `<authstack-passkey-register>` | An account page | "Add a passkey" for a signed-in user |
| `<authstack-device-manager>` | An account page | A signed-in user's passkeys, with rename and remove |
| `<authstack-admin-open>` | Your own admin chrome | A button that opens the [admin area](/docs/backend/admin/) |

Each element has an import of its own, which registers it:

```ts
import '@authstackid/authstack-ui/sign-in';           // <authstack-sign-in>, and the <authstack-passkey-sign-in> it draws
import '@authstackid/authstack-ui/callback';          // <authstack-callback>
import '@authstackid/authstack-ui/register';          // <authstack-register>
import '@authstackid/authstack-ui/passkey-sign-in';   // <authstack-passkey-sign-in>
import '@authstackid/authstack-ui/passkey-register';  // <authstack-passkey-register>
import '@authstackid/authstack-ui/device-manager';    // <authstack-device-manager>
import '@authstackid/authstack-ui/admin-open';        // <authstack-admin-open>
```

Import the ones you use, and the bundle holds only those. `@authstackid/authstack-ui` itself registers no element: it
has `configure()` and the other functions. Each path also exports the element's class, such as `AuthStackSignIn`
from `@authstackid/authstack-ui/sign-in`. Keep the import for its effect, as above: TypeScript can drop an import whose
names are used only as types, and the element is then never registered.

## `<authstack-sign-in>`

Place one where the buttons should appear. It draws one button per provider item in `signInItems`, a divider for
each divider item, a magic link form for a `magic-link` item and the passkey sign-in for a `passkey` item.

```html
<authstack-sign-in></authstack-sign-in>
```

| Attribute | What it does |
|---|---|
| `no-redirect` | Does not send an already signed-in person to `redirects.signedIn` when it mounts. Use it when your own code handles that, or they are redirected twice |

Unless the backend reports a valid license, it also draws a "Powered by AuthStack" credit under the controls; see
[License](/docs/license/).

## `<authstack-callback>`

Mount it on `/auth/callback`, the route the backend sends the browser to after the provider, or on the route set in
the backend's `FrontendCallbackPath`. It is also the page a magic link in an email opens. It reads the URL
itself and needs no configuration. It shows a spinner while it works and an error state if the exchange fails.

The nonce, or the magic link's token, is in the URL fragment (`/auth/callback#nonce=…`, or after the `?` of the route
when you route in the hash: `/#/auth/callback?nonce=…`), which a browser never sends to a server. The component
reads it, removes it from the address bar at once, and posts it in a request body, so no request log of your app,
proxy or analytics holds it. The registration route gets its `state` in the fragment the same way.

```html
<authstack-callback></authstack-callback>
```

### Failed sign-ins

When a sign-in fails, the backend sends the browser to this same route with `?error=<code>` in place of the
nonce, and creates no account or session. The component draws that as its own state, with wording that lives in
the package, which you can [replace](#change-the-wording). No message text travels in the URL, so nobody can put
their own words on your domain. A magic link the backend refuses is drawn the same way, from its code.

Refusals, where the identity could not be proven or the account may not sign in. Trying again fails the same way:

| Code | Meaning | The screen offers |
|---|---|---|
| `email_unverified` | The provider could not prove the email address | The other providers, and a way back to sign in |
| `email_unverified_action_required` | The same, but the person can fix it on their own account. Today that is GitHub, for an account with no verified primary address | A retry with the same provider, and the above |
| `user_locked` | The account exists and the identity is proven, but an admin has locked it | The other providers, and a way back to sign in |

Failures, where the flow broke and starting again usually works:

| Code | Meaning |
|---|---|
| `token_invalid` | The state token was missing, malformed, expired, or not signed by your backend |
| `state_replayed` | A valid state token was used twice |
| `csrf_missing`, `csrf_invalid` | The cookie that ties the callback to the browser that began the sign-in was absent or did not match |
| `provider_unknown` | The state token, or `/oauth/login`, named a provider that is not registered |
| `provider_error` | The code exchange failed, the provider came back with an error other than a cancel or with no code, or the provider could not be reached to start the sign-in |
| `provider_denied` | The person cancelled at the provider, or the provider refused. The screen says so, and offers every provider again, that one included |
| `validation_error` | `/oauth/login` was opened without a provider |
| `link_expired` | The magic link was already used, has expired, or is unknown. The screen says "This sign-in link has expired or was already used. Please request a new one." |

A code the package does not know is shown with the neutral wording of the key `callback.failed`, never as a refusal.
That includes `validation_error`, which is not a key of its own. You can [replace](#change-the-wording) `callback.failed`.

The providers the screen offers are the provider items in `signInItems`, OAuth and OIDC alike. It offers no magic-link
or passkey item, since each needs a form of its own, which this screen does not host: the way back to sign in leads to
them.

## `<authstack-register>`

Mount it on the route in `redirects.register`. It reads the pending registration from the `state` in the URL fragment, shows the email the
provider verified (read-only) and the name it gave (editable), and on submit confirms the new user and goes to
`redirects.registered`, or to the `redirectUrl` your `OnSignedInAsync` hook chose. Change its labels with `registerItems`,
or all its text with [`messages`](#change-the-wording).

The state finishes the registration, so the page keeps it in memory only, and takes it out of the address bar at once.
A refresh of this page loses it, and the person goes to `redirects.signedOut` to sign in again.

```html
<authstack-register></authstack-register>
```

| Attribute | What it does |
|---|---|
| `no-redirect` | As on `<authstack-sign-in>` |

## `<authstack-passkey-sign-in>`

Passkey sign-in and sign-up in one element: an email field whose autofill offers the passkeys this device holds, a
**Sign in with a passkey** button for the browser's own prompt, and sign-up by an emailed code. `<authstack-sign-in>`
draws it for a `{ id: 'passkey' }` item, so you mount it yourself only to place it on its own.

```html
<authstack-passkey-sign-in no-redirect></authstack-passkey-sign-in>
```

| Attribute or property | What it does |
|---|---|
| `no-redirect` | Does not navigate after a sign-in, to `redirects.signedIn` or to the `redirectUrl` your `OnSignedInAsync` hook chose |
| `config` | The item's settings: `label`, `emailLabel`, `placeholder` and `continueLabel`, which set the button, the field label, the placeholder and the sign-up button. One you leave out reads its text from [`messages`](#change-the-wording) |
| `onPrfOutput` | A function called with the passkey's PRF output after a sign-in or sign-up. The `passkey` item of `signInItems` also calls it after an unlock on resume (`reauthOnResume`); see [Unlock with a passkey](/docs/frontend/prf/#at-passkey-sign-in) |

The steps and the backend settings are on [Passkey sign-in](/docs/passkeys/sign-in/).

## `<authstack-passkey-register>`

"Add a passkey" for a person who is already signed in, however they signed in. Renders nothing in a browser that
cannot use passkeys.

```html
<authstack-passkey-register label="Add a passkey"></authstack-passkey-register>
```

| Attribute or property | What it does |
|---|---|
| `label` | The button text. Without it, the text of the `passkey_register.label` [key](#change-the-wording): `Add a passkey` |
| `onPrfOutput` | A function called with the new passkey's PRF output once it is added |

It fires `authstack-passkey-added`, bubbling, when the passkey is added. See [Manage passkeys](/docs/passkeys/manage/).

## `<authstack-device-manager>`

The signed-in person's passkeys: each one's name, when it was added and when it was last used, with **Rename** and
**Remove**. Removing a passkey signs out every device it signed in, and the element says so before it does.

```html
<authstack-device-manager></authstack-device-manager>
```

It loads its list when it mounts, reloads when an `<authstack-passkey-register>` on the same page adds a passkey, and
fires `authstack-passkey-removed`, bubbling, with the removed passkey's credential id as `event.detail`.

## `<authstack-admin-open>`

A button that opens the [admin area](/docs/backend/admin/) at `{baseUrl}/admin` in a new tab. It styles itself, from
`currentColor`, so it looks right in light and dark without CSS, and it keeps the AuthStack mark in its own blue. It
draws nothing until `configure()` has run.

```html
<authstack-admin-open label="Sign-in admin"></authstack-admin-open>
```

| Attribute | What it does |
|---|---|
| `label` | The button text. Without it, the text of the `admin_open.label` [key](#change-the-wording): `AuthStack Admin` |

## Focus and announcements

The components move focus and announce changes, so a keyboard or screen reader user is not left on a control that has
gone. After a magic link is sent, the confirmation takes focus and is announced; **Send again** returns focus to the
email field. The passkey code step moves focus to the code field, and **Use a different email** returns it to the
email field. The device manager announces a rename or a removal, and keeps focus on a control of the row, or on the
list, afterwards.

Field ids are generated for each instance, so two components on one page never share an id and each label stays
with its own input. Style by class, never by id.

## Change the wording

The components write their text in English. To use another language, or another tone, pass `messages` to
`configure()`: one flat map from a key to the text that replaces it.

```ts
configure({
    baseUrl: '/authstack',
    // …
    messages: {
        link_expired: 'Dieser Anmeldelink ist abgelaufen oder wurde schon benutzt. Bitte fordere einen neuen an.',
        code_invalid: 'Der Code ist falsch oder abgelaufen. Prüfe ihn, oder sende einen neuen.',
        'callback.back': 'Zurück zur Anmeldung',
        'magic_link.sent_body': 'Wir haben einen Anmeldelink an {email} geschickt.',
    },
});
```

An app in several languages keeps one such object per language and passes the one it needs when it starts.

- **A key you leave out keeps its English.** So does a text whose key is misspelled: a key the package does not have
  is ignored.
- **There are two kinds of key.** A failure code, such as `link_expired`, is the wording for that failure. The text of
  everything else has a key of its own, `<component>.<what>`, such as `callback.back`. The map is flat: a nested object
  makes `configure()` throw a `TypeError` that names the key.
- **A `{name}` in a text stands for a value the component knows**, such as the address a link was sent to. Put it
  where your language wants it. A placeholder you leave out leaves that value out, and one the component doesn't know
  shows as written. The tables below list each key's placeholders.
- **A text is plain text.** HTML in it shows as typed. The address in the "link sent" and "code sent" lines is set in
  bold by the component, wherever your text puts it.
- **A label you set wins over its key.** That covers `label`, `placeholder`, `submitLabel`, `emailLabel` and
  `continueLabel` on a `signInItems` item, the labels in `registerItems`, and the `label` attribute of
  `<authstack-passkey-register>` and `<authstack-admin-open>`. The key is what the component says when you set none.
- **The components read `messages` when they draw**, so pass it in the `configure()` call at start-up. Components already
  on the page don't redraw when `configure()` runs again.
- **In TypeScript**, `Messages` is the type of the map and `MessageKey` the type of its keys, so a misspelled key is a
  compile error. Both are exported by `@authstackid/authstack-ui`.

These are not keys, and stay as they are:

- The admin pages, which stay English. The `<authstack-admin-open>` button that opens them is a key, `admin_open.label`.
- The "Powered by AuthStack" credit under the sign-in controls; see [License](/docs/license/).
- What the page says before `configure()` has run: "AuthStack.configure() has not been called."
- The error text the backend sends with a refused exchange, magic link or registration, which the callback's error
  state and the register page show as the backend worded it.
- The package's note on a wrong `baseUrl`, and the browser's own error for a request that never reached the backend.
- The text of a failed refresh, `Refresh failed ({status})`, which no component shows. An app that reads `authManager`
  or catches `refreshTokens()` gets it.

### Failed sign-ins on the callback screen

The key is the code that arrives as `?error=<code>`, or that the backend answers a magic link's token with. A code that
has no key here shows `callback.failed`.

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
| `link_expired` | This sign-in link has expired or was already used. Please request a new one. |
| `user_locked` | This account has been locked. Contact support for help. |

### Failed passkey steps

The key is the code of the failed step: an error code of the backend, or an outcome the browser reports. A code with no
key here shows `passkey.failed`, and so does a failure that has no code.

| Key | English |
|---|---|
| `invalid_email` | Enter a valid email address. |
| `rate_limited` | Too many codes for this address. Try again later. |
| `code_invalid` | That code is wrong or has expired. Check it, or send a new one. |
| `challenge_invalid` | That took too long. Please try again. |
| `passkey_invalid` | That passkey could not be verified. Please try again. |
| `passkey_unknown` | That passkey is not registered here. Sign in another way, then add a new one. |
| `registration_conflict` | Something changed while you were signing up. Please start again. |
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

Two of these keys serve more than one screen. `user_locked` is in both tables: one key, one text, for the callback
screen and the passkey steps. `invalid_email` is also the text of the magic link form for an address the backend refused.
`rate_limited` does not: it is the passkey code's limit, and the magic link's limit has its own key,
`magic_link.rate_limited`.

### The text of each component

#### Text of `<authstack-callback>`

| Key | English | Placeholders |
|---|---|---|
| `callback.pending` | Completing sign in… |  |
| `callback.failed` | Sign-in could not be completed. Please try again. |  |
| `callback.try_again` | Try {provider} again | `{provider}` |
| `callback.back` | Back to sign in |  |
| `callback.no_token` | No authentication nonce or link token found in URL. |  |
| `callback.error` | Authentication failed. Please try again. |  |

#### Text of `<authstack-sign-in>`

| Key | English | Placeholders |
|---|---|---|
| `sign_in.signing_in` | Signing in… |  |
| `magic_link.label` | Email |  |
| `magic_link.placeholder` | you@example.com |  |
| `magic_link.submit` | Send sign-in link |  |
| `magic_link.rate_limited` | Too many sign-in links for this address. Try again later. |  |
| `magic_link.failed` | Something went wrong. Please try again. |  |
| `magic_link.sent_title` | Check your inbox |  |
| `magic_link.sent_body` | We sent a sign-in link to {email}. | `{email}` |
| `magic_link.send_again` | Send again |  |

`sign_in.signing_in` is the name a screen reader reads on a provider button while it signs in. The magic link form's
other texts are `invalid_email` and `magic_link.rate_limited`, from the tables above; `magic_link.failed` is the text
for any other failure to send a link.

#### Text of `<authstack-passkey-sign-in>`

| Key | English | Placeholders |
|---|---|---|
| `passkey.sign_in` | Sign in with a passkey |  |
| `passkey.email_label` | Email |  |
| `passkey.email_placeholder` | you@example.com |  |
| `passkey.continue` | Continue with email |  |
| `passkey.code_sent` | We sent a 6-digit code to {email}. Enter it to create a passkey on this device. | `{email}` |
| `passkey.code_label` | Code |  |
| `passkey.create` | Create passkey |  |
| `passkey.send_new_code` | Send a new code |  |
| `passkey.change_email` | Use a different email |  |
| `passkey.failed` | Something went wrong. Please try again. |  |

#### Text of `<authstack-register>`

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

`register.expired` and `register.failed` are the page's texts for a failure that carries no message.
`register.not_found` and `register.refreshed` are the texts of the errors `authManager.getRegistrationInfo()` throws
when the registration is gone, which the page shows.

#### Text of the auth manager's errors

When the backend refuses an exchange, a magic link or a registration and sends no message of its own, such as a proxy
answering 502, or answers with something that is no sign-in, `authManager` throws an error with one of these texts. The
callback's error state and the register page show it. A message the backend does send is shown instead, as the backend
worded it. `{status}` is the HTTP status. `server.incomplete` is also what a refresh that returns no session reads.

| Key | English | Placeholders |
|---|---|---|
| `server.incomplete` | The server did not complete the sign-in. |  |
| `server.exchange_failed` | Exchange failed ({status}) | `{status}` |
| `server.link_failed` | Sign-in failed ({status}) | `{status}` |
| `server.registration_failed` | Registration failed ({status}) | `{status}` |

#### Text of `<authstack-passkey-register>`

| Key | English | Placeholders |
|---|---|---|
| `passkey_register.label` | Add a passkey |  |
| `passkey_register.added` | Passkey added. Next time, sign in with it. |  |

#### Text of `<authstack-device-manager>`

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

The `{added}` and `{lastUsed}` dates are written by the browser in the person's own date format. `device_manager.list_label`,
`.rename_label`, `.remove_label`, `.name_label` and `.confirm_label` are the names a screen reader reads for a control,
not text on the screen.

#### Text of `<authstack-admin-open>`

| Key | English | Placeholders |
|---|---|---|
| `admin_open.label` | AuthStack Admin |  |

## Styling

Target the classes with ordinary CSS. There is no `::part()` and there are no custom properties to set. The exception
is `<authstack-admin-open>`, which keeps its styles inside itself.

### `<authstack-sign-in>`

| Class | Element |
|---|---|
| `authstack-sign-in__btn` | A provider button |
| `authstack-sign-in__btn--loading`, `authstack-sign-in__btn--disabled` | Its loading and disabled states |
| `authstack-sign-in__icon`, `authstack-sign-in__label`, `authstack-sign-in__spinner` | Parts of a button; the magic link submit has the same three |
| `authstack-sign-in__divider` | A divider between items |
| `authstack-sign-in__ml` | The magic link form |
| `authstack-sign-in__ml-label`, `authstack-sign-in__ml-input`, `authstack-sign-in__ml-error` | Its label, email input and error message |
| `authstack-sign-in__ml-submit` | Its submit button. It holds the same icon and label as a provider button, so adding it to a selector list for `__btn` styles it as one more option |
| `authstack-sign-in__ml-sent`, `authstack-sign-in__ml-retry` | The confirmation shown after sending, and its "send again" button |

### `<authstack-register>`

| Class | Element |
|---|---|
| `authstack-register` | The form |
| `authstack-register--loading`, `authstack-register--error` | Its states |
| `authstack-register__field`, `authstack-register__label`, `authstack-register__input` | A field, its label and its input |
| `authstack-register__input--email`, `authstack-register__input--name` | The two inputs; the email is always read-only |
| `authstack-register__error` | An inline error |
| `authstack-register__submit` | The submit button |
| `authstack-register__back` | The "back to sign in" link, in the error state only. It leads to `redirects.signedOut`, `/` by default |

### `<authstack-callback>`

| Class | Element |
|---|---|
| `authstack-callback` | The container |
| `authstack-callback--pending`, `authstack-callback--error` | Working, and the exchange failed |
| `authstack-callback--refused`, `authstack-callback--failed` | A refusal code and any other failure code, so the two can be styled apart |
| `authstack-callback__message` | The wording for the code |
| `authstack-callback__provider` | A button that restarts sign-in with a provider. It carries `authstack-sign-in__btn` as well, so styles for your sign-in buttons apply |
| `authstack-callback__provider--retry` | The same-provider retry, when the person can act on a refusal |
| `authstack-callback__alternatives` | The wrapper around the other providers |
| `authstack-callback__back` | The link back, to `redirects.signedOut` or `/` |

### `<authstack-passkey-sign-in>`

| Class | Element |
|---|---|
| `authstack-passkey__sign-in` | The **Sign in with a passkey** button. It carries `authstack-sign-in__btn` too, with the icon, label and spinner classes of a provider button |
| `authstack-passkey` | The email form, and the code form after it |
| `authstack-passkey__field`, `authstack-passkey__label`, `authstack-passkey__input` | A field, its label and its input |
| `authstack-passkey__input--code` | The code input |
| `authstack-passkey__sent` | The line that says where the code was sent |
| `authstack-passkey__submit` | The submit button of either form |
| `authstack-passkey__actions`, `authstack-passkey__link` | The row of "send a new code" and "use a different email", and each of its buttons |
| `authstack-passkey__error` | An inline error. It has `role="alert"` |

### `<authstack-passkey-register>`

| Class | Element |
|---|---|
| `authstack-passkey-register__btn` | The button. It carries `authstack-sign-in__btn` and the icon, label and spinner classes |
| `authstack-passkey-register__added` | The "Passkey added" message that replaces it |
| `authstack-passkey__error` | An inline error |

### `<authstack-device-manager>`

| Class | Element |
|---|---|
| `authstack-device-manager__list`, `authstack-device-manager__item` | The list and each passkey in it |
| `authstack-device-manager__info`, `authstack-device-manager__name`, `authstack-device-manager__meta` | A passkey's text: its name, and when it was added and last used |
| `authstack-device-manager__actions` | The **Rename** and **Remove** buttons |
| `authstack-device-manager__btn`, `authstack-device-manager__btn--primary`, `authstack-device-manager__btn--danger` | A button, and its primary and destructive variants |
| `authstack-device-manager__edit`, `authstack-device-manager__input` | The rename row and its field |
| `authstack-device-manager__confirm`, `authstack-device-manager__warning` | The confirmation before a removal, and its warning text |
| `authstack-device-manager__loading`, `authstack-device-manager__empty` | The loading line, and the line for no passkeys |
| `authstack-device-manager__status` | A live region that announces "Renamed to …" and "Removed …" |
| `authstack-passkey__error` | An inline error |
