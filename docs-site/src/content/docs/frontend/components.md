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
the package. No message text travels in the URL, so nobody can put their own words on your domain. A magic link the backend
refuses is drawn the same way, from its code.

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

A code the package does not know is shown with the neutral `provider_error` wording, never as a refusal. That includes
`validation_error`.

The providers the screen offers are the provider items in `signInItems`, OAuth and OIDC alike. It offers no magic-link
or passkey item, since each needs a form of its own, which this screen does not host: the way back to sign in leads to
them.

## `<authstack-register>`

Mount it on the route in `redirects.register`. It reads the pending registration from the `state` in the URL fragment, shows the email the
provider verified (read-only) and the name it gave (editable), and on submit confirms the new user and goes to
`redirects.registered`, or to the `redirectUrl` your `OnSignedInAsync` hook chose. Change its labels with `registerItems`.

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
| `config` | The item's settings: `label`, `emailLabel`, `placeholder` and `continueLabel`, which set the button, the field label, the placeholder and the sign-up button |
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
| `label` | The button text. `Add a passkey` by default |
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
| `label` | The button text. `AuthStack Admin` by default |

## Focus and announcements

The components move focus and announce changes, so a keyboard or screen reader user is not left on a control that has
gone. After a magic link is sent, the confirmation takes focus and is announced; **Send again** returns focus to the
email field. The passkey code step moves focus to the code field, and **Use a different email** returns it to the
email field. The device manager announces a rename or a removal, and keeps focus on a control of the row, or on the
list, afterwards.

Field ids are generated for each instance, so two components on one page never share an id and each label stays
with its own input. Style by class, never by id.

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
