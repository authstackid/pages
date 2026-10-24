---
title: Components
description: The three AuthStack web components, where to mount them, their attributes, the sign-in failure codes, and the CSS classes to style them with.
---

Three web components cover the sign-in screens. They render in the light DOM, so your CSS reaches every element
inside them, and every internal class starts with `authstack-`. Configure the package first;
see [Frontend setup](/docs/frontend/setup/).

| Element | Mount it on | It does |
|---|---|---|
| `<authstack-sign-in>` | Your sign-in route | Draws the buttons and the magic link form from `signInItems` |
| `<authstack-callback>` | `/auth/callback` | Redeems the one-time nonce, then goes to `redirects.signedIn` or `redirects.register`; draws a failure |
| `<authstack-register>` | The route in `redirects.register` | Shows the verified email and the name, and confirms a new user |

```ts
import { AuthStackSignIn, AuthStackCallback, AuthStackRegister } from '@authstackid/authstack-ui';
```

Importing the package registers all three. Import them by name only to keep the elements you use in the bundle.

## `<authstack-sign-in>`

Place one where the buttons should appear. It draws one button per provider item in `signInItems`, a divider for
each divider item, and a magic link form for a `magic-link` item.

```html
<authstack-sign-in></authstack-sign-in>
```

| Attribute | What it does |
|---|---|
| `no-redirect` | Does not send an already signed-in person to `redirects.signedIn` when it mounts. Use it when your own code handles that, or they are redirected twice |

## `<authstack-callback>`

Mount it on `/auth/callback`, the route the backend sends the browser to after the provider. It reads the URL
itself and needs no configuration. It shows a spinner while it works and an error state if the exchange fails.

```html
<authstack-callback></authstack-callback>
```

### Failed sign-ins

When a sign-in fails, the backend sends the browser to this same route with `?error=<code>` in place of the
nonce, and creates no account or session. The component draws that as its own state, with wording that lives in
the package. No message text travels in the URL, so nobody can put their own words on your domain.

Refusals, where the identity could not be proven. Trying again fails the same way:

| Code | Meaning | The screen offers |
|---|---|---|
| `email_unverified` | The provider could not prove the email address | The other providers, and a way back to sign in |
| `email_unverified_action_required` | The same, but the person can fix it on their own account. Today that is GitHub, for an account with no verified primary address | A retry with the same provider, and the above |

Failures, where the flow broke and starting again usually works:

| Code | Meaning |
|---|---|
| `token_invalid` | The state token was missing, malformed, expired, or not signed by your backend |
| `state_replayed` | A valid state token was used twice |
| `csrf_missing`, `csrf_invalid` | The cookie that ties the callback to the browser that began the sign-in was absent or did not match |
| `provider_unknown` | The state token named a provider that is not registered |
| `provider_error` | The code exchange failed |

A code the package does not know is shown with the neutral `provider_error` wording, never as a refusal.

## `<authstack-register>`

Mount it on the route in `redirects.register`. It reads the pending registration from `?state=`, shows the email the
provider verified (read-only) and the name it gave (editable), and on submit confirms the new user and goes to
`redirects.registered`. Change its labels with `registerItems`.

```html
<authstack-register></authstack-register>
```

| Attribute | What it does |
|---|---|
| `no-redirect` | As on `<authstack-sign-in>` |

## Styling

Target the classes with ordinary CSS. There is no `::part()` and there are no custom properties to set.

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
| `authstack-register__back` | The "back to sign in" link, in the error state only |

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
