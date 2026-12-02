---
title: Components
description: "The AuthStack web components for sign-in, passkeys and the admin link: where to mount each, its attributes, properties and events, and the failure codes."
---

AuthStack's web components cover the sign-in screens and the passkey
controls. They render in the light DOM, so your CSS reaches every element
inside them, and every internal class starts with `authstack-`. Two parts
keep a shadow root: `<authstack-admin-open>`, which styles itself, and the
sign-in's credit line; see [Styling](/docs/frontend/styling/). The package
ships no CSS: the classes and a starting stylesheet are on [Styling the
components](/docs/frontend/styling/). Configure the package first; see
[Frontend setup](/docs/frontend/setup/).

| Element | Mount it on | It does |
|---|---|---|
| `<authstack-sign-in>` | Your sign-in route | Draws the buttons, the magic link form, **Sign in with SSO** and the passkey sign-in from `signInItems` |
| `<authstack-callback>` | `/auth/callback`, or the backend's `FrontendCallbackPath` | Redeems the one-time nonce, or signs in with a magic link's token, then goes to `redirects.signedIn`, or to the `redirectUrl` your `OnSignedInAsync` hook chose, or to `redirects.register`; draws a failure |
| `<authstack-register>` | The route in `redirects.register` | Shows the verified email and the name, and confirms a new user |
| `<authstack-passkey-sign-in>` | Your sign-in route, or drawn by `<authstack-sign-in>` | The passkey sign-in button, and the autofill of a marked field |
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
each divider item, a magic link form for a `magic-link` item, **Sign in with SSO** for an `sso` item and the passkey
sign-in for a `passkey` item.

An `sso` item posts the address typed in it to `/saml/discover` and goes to the sign-in of the SAML provider whose
domain it is in; see [Sign in with SSO](/docs/saml/#sign-in-with-sso). Beside a `magic-link` item it starts as a
button that opens its field, and the field then takes the focus.

With a `passkey` item beside a `magic-link` one, the magic link's email
field is marked `autocomplete="username webauthn"`, so its autofill also
offers the device's passkeys, and the page asks for the email once.
Without a passkey item it is `autocomplete="email"`.

```html
<authstack-sign-in></authstack-sign-in>
```

| Attribute | What it does |
|---|---|
| `no-redirect` | Does not send an already signed-in person to `redirects.signedIn` when it mounts, or when the browser brings the page back from its back/forward cache. Use it when your own code handles that, or they are redirected twice. It reaches the passkey sign-in drawn for a `passkey` item too, which then does not navigate after a passkey sign-in; see [Staying on the page](/docs/frontend/routing/#staying-on-the-page-no-redirect) |

When the backend reports the license as `unregistered` or `expired`, it also
draws a "Powered by AuthStack" credit under the controls. Until the backend
has answered, it draws none. See [License](/docs/license/).

## `<authstack-callback>`

Mount it on `/auth/callback`, the route the backend sends the browser to
after the provider, or on the route set in the backend's
`FrontendCallbackPath`. It is also the page a magic link in an email opens.
It reads the URL itself and takes no attributes. While it works it shows
"Completing sign in…", the text of `callback.pending`, and it shows an error
state if the exchange fails.

The nonce, or the magic link's token, is in the URL fragment (`/auth/callback#nonce=…`, or after the `?` of the route
when you route in the hash: `/#/auth/callback?nonce=…`), which a browser never sends to a server. The component
reads it, removes it from the address bar at once, and posts it in a request body, so no request log of your app,
proxy or analytics holds it. The registration route gets its `state` in the fragment the same way.

```html
<authstack-callback></authstack-callback>
```

### Failed sign-ins

When a sign-in fails, the backend sends the browser to this same route with
`?error=<code>` in place of the nonce, and creates no account or session.
The component draws that as its own state, with wording that lives in the
package, which you can
[replace](/docs/frontend/wording/#failed-sign-ins-on-the-callback-screen).
No message text travels in the URL, so nobody can put their own words on
your domain. A magic link the backend refuses is drawn the same way, from
its code.

Refusals, where the identity could not be proven or the account may not sign in. Trying again fails the same way:

| Code | Meaning | The screen offers |
|---|---|---|
| `email_unverified` | The provider could not prove the email address. For SAML: the address is outside the entry's `EmailDomains` | A way back to sign in |
| `email_unverified_action_required` | The same, but the person can fix it on their own account. Today that is GitHub, for an account whose primary address is unverified or a noreply alias | A retry with the same provider, and a way back to sign in |
| `user_locked` | The account exists and the identity is proven, but an admin has locked it | A way back to sign in |

Failures, where the flow broke and starting again usually works. Each
screen offers a way back to sign in:

| Code | Meaning |
|---|---|
| `token_invalid` | The state token was missing, malformed, expired, or not signed by your backend. For SAML: the IdP's response could not be read, or isn't one AuthStack takes |
| `state_replayed` | A valid state token was used twice. For SAML: the response answers a request that is unknown, expired or answered already |
| `csrf_missing`, `csrf_invalid` | The cookie that ties the callback to the browser that began the sign-in was absent or did not match |
| `provider_unknown` | The state token, `/oauth/login` or a SAML route named a provider that is not registered |
| `provider_error` | The code exchange failed, the provider came back with an error other than a cancel or with no code, or the provider could not be reached to start the sign-in. For SAML: the IdP's metadata could not be fetched, the IdP answered with an error, or it encrypted the assertion |
| `provider_denied` | The person cancelled at the provider, or the provider refused. The screen says so |
| `provider_setup_error` | A SAML provider's setup and the app's don't match. The screen names the check that failed, from the `reason` the backend added, for the IT admin trying the setup, and shows `ref`, the attempt's reference, when the backend added one. Starting again fails the same way until the setup is fixed; see [SAML single sign-on](/docs/saml/#when-the-setup-doesnt-match) |
| `validation_error` | `/oauth/login` was opened without a provider |
| `link_expired` | The magic link was already used, has expired, or is unknown. The screen says "This sign-in link has expired or was already used. Please request a new one." |

A code the package does not know is shown with the neutral wording of the
key `callback.failed`, never as a refusal. That includes `validation_error`,
which is not a key of its own. You can [replace](/docs/frontend/wording/)
`callback.failed`.

Apart from the retry of `email_unverified_action_required`, the screen shows
no sign-in buttons: the way back leads to the sign-in page, which has every
option.

## `<authstack-register>`

Mount it on the route in `redirects.register`. It reads the pending
registration from the `state` in the URL fragment, shows the email the
provider verified (read-only) and the name it gave (editable), and on submit
confirms the new user and goes to `redirects.registered`, or to the
`redirectUrl` your `OnSignedInAsync` hook chose. Change its labels with
`registerItems`, or all its text with [`messages`](/docs/frontend/wording/).

The state finishes the registration, so the page keeps it in memory only, and takes it out of the address bar at once.
A refresh of this page loses it, and the person goes to `redirects.signedOut` to sign in again.

```html
<authstack-register></authstack-register>
```

| Attribute | What it does |
|---|---|
| `no-redirect` | Does not send an already signed-in person to `redirects.signedIn` when it mounts, or when the browser brings the page back from its back/forward cache, as on `<authstack-sign-in>` |

## `<authstack-passkey-sign-in>`

Passkey sign-in: a **Sign in with a passkey** button for the browser's
own prompt. When its document or shadow root has a field marked
`autocomplete="username webauthn"` as it renders, that field's autofill
also offers the passkeys this device holds. `<authstack-sign-in>` marks
its magic link's field so when a `magic-link` item is beside the passkey
item, and draws this element for a `{ id: 'passkey' }` item, so you mount
it yourself only to place it on its own. A person adds the passkey once
signed in another way; see
[Manage passkeys](/docs/passkeys/manage/#add-a-passkey).

```html
<authstack-passkey-sign-in no-redirect></authstack-passkey-sign-in>
```

| Attribute or property | What it does |
|---|---|
| `no-redirect` | Attribute. Does not navigate after a sign-in, to `redirects.signedIn` or to the `redirectUrl` your `OnSignedInAsync` hook chose |
| `config` | Property, with no attribute. The item's settings, a `PasskeyConfig`: `label`, the button's text, and `prfOutputHandler`. Without `label`, the text comes from [`messages`](/docs/frontend/wording/) |
| `prfOutputHandler` | Property, with no attribute. A function called with the passkey's PRF output after a sign-in. It wins over the `prfOutputHandler` in `config`. After an unlock on resume (`reauthOnResume`) the one called is the `passkey` item's in `signInItems`; see [Unlock with a passkey](/docs/frontend/prf/#at-passkey-sign-in) |
| `restartAutofill()` | Method. Starts the autofill's background request again, for a field marked `webauthn` that the page drew after the element rendered. Does nothing while the button's prompt is open. `<authstack-sign-in>` calls it when **Send again** brings the magic link's field back |

`<authstack-sign-in>` sets `config` to its `passkey` item, and passes on
its own `no-redirect`. Mounted on its own, set `config` from script:

```ts
const passkey = document.querySelector('authstack-passkey-sign-in');
if (passkey) passkey.config = { id: 'passkey', label: 'Use a passkey' };
```

It fires no event when the person is signed in. With `no-redirect`, listen
for `authManager`'s `change` event, and take the hook's destination with
`authManager.takeRedirectUrl()`; see [Staying on the
page](/docs/frontend/routing/#staying-on-the-page-no-redirect).

The steps and the backend settings are on [Passkey sign-in](/docs/passkeys/sign-in/).

## `<authstack-passkey-register>`

"Add a passkey" for a person who is already signed in, however they signed in. Renders nothing in a browser that
cannot use passkeys.

```html
<authstack-passkey-register label="Add a passkey"></authstack-passkey-register>
```

| Attribute or property | What it does |
|---|---|
| `label` | Attribute. The button text. Without it, the text of the `passkey_register.label` [key](/docs/frontend/wording/#text-of-authstack-passkey-register): `Add a passkey` |
| `prfOutputHandler` | Property, with no attribute. A function called with the new passkey's PRF output once it is added |

When the passkey is added, it fires `authstack-passkey-added` on itself,
bubbling and composed, with no `detail`. See [Manage
passkeys](/docs/passkeys/manage/).

## `<authstack-device-manager>`

The signed-in person's passkeys: each one's name, when it was added and when it was last used, with **Rename** and
**Remove**. Removing a passkey signs out every device it signed in, and the element says so before it does.

```html
<authstack-device-manager></authstack-device-manager>
```

It loads its list when it mounts, once the page's refresh has settled
(`authManager.ready`), and reloads when an `<authstack-passkey-register>` on
the same page adds a passkey. With nobody signed in it shows "Sign in
first.", the text of `sign_in_required`. After a removal it fires
`authstack-passkey-removed`, bubbling and composed, with the removed
passkey's credential id as `event.detail`. A rename or removal of a passkey
that is already gone, removed from another device, shows `passkey_not_found`
and reloads the list.

## `<authstack-admin-open>`

A button that opens the [admin area](/docs/backend/admin/) at
`{baseUrl}/admin` in a new tab. It styles itself, from `currentColor`, so it
looks right in light and dark without CSS, and it keeps the AuthStack mark
in its own blue. If `configure()` has not run when it renders, it draws
nothing, and it does not draw later when `configure()` runs.

```html
<authstack-admin-open label="Sign-in admin"></authstack-admin-open>
```

| Attribute | What it does |
|---|---|
| `label` | The button text. Without it, the text of the `admin_open.label` [key](/docs/frontend/wording/#text-of-authstack-admin-open): `AuthStack Admin` |

## Focus and announcements

The components move focus and announce changes, so a keyboard or screen
reader user is not left on a control that has gone. After a magic link is
sent, the confirmation takes focus and is announced; **Send again** returns
focus to the email field. The device manager announces a rename or a
removal, and keeps focus on a control of the row, or on the list,
afterwards. **Rename** puts the cursor in the name field, where Enter saves
and Escape cancels, and focus then returns to **Rename**. **Remove** moves
focus to **Keep**, so a stray Enter keeps the passkey.

Field ids are generated for each instance, so two components on one page never share an id and each label stays
with its own input. Style by class, never by id.

## Change the wording

The text of the components can be replaced, in another language or tone,
with the `messages` option of `configure()`. The rules, and every key with
its English text, are on [Change the wording](/docs/frontend/wording/).
