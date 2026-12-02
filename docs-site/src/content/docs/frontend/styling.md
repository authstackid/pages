---
title: Styling the components
description: "Style the AuthStack components with your own CSS: how they take it, a starting stylesheet with a spinner, and every class each component renders."
---

## How the components take your CSS

The package ships no CSS. The components render their controls in the light
DOM, so your stylesheet reaches every element inside them, and every class
they set starts with `authstack-`. Until you add rules, they show as the
browser's own buttons, fields and text. There is no `::part()` and there are
no custom properties to set: target the classes with ordinary CSS.

- **The spinners are yours to draw.** `authstack-sign-in__spinner` and
  `authstack-register__spinner` are empty `<span>` elements, hidden from
  screen readers. Without a rule they take no space and show nothing.
- **Each component but `<authstack-admin-open>` is an inline element** until
  you give it a `display`, as any custom element is. The sample below makes
  most of them a column.
- **`<authstack-sign-in>` lays out its controls and its credit together.**
  It has a shadow root of its own, which holds only a `<slot>` for the
  controls and, when the license calls for it, the "Powered by AuthStack"
  credit; see [License](/docs/license/). The element's own `display` and
  `gap` place both, and the credit comes after the controls.
- **`<authstack-admin-open>` styles itself**, inside its own shadow root,
  from the text color around it. Your stylesheet does not reach into it.
- **Field ids are generated for each instance**, so two components on one
  page never share an id. Style by class, never by id.
- **The button icons are inline SVG**, 18 pixels square. The mail, key and
  passkey icons take the button's text color. An `icon` URL you set on a
  provider item is an `<img>` that carries `authstack-sign-in__icon` itself,
  where a built-in icon is an `<svg>` inside a `<span>` with that class.

## A starting stylesheet

Copy this and change the values at the top. It draws every component in one
style: bordered buttons and fields, a primary color for the main action of a
form, and a spinner. It defines its own custom properties, so it needs
nothing else from your page.

```css
/* The values the rest of the sheet reads. Change these. */
authstack-sign-in, authstack-passkey-sign-in, authstack-callback, authstack-register,
authstack-passkey-register, authstack-device-manager {
    --as-text: #1f2328;
    --as-muted: #59636e;
    --as-subtle: #818b98;
    --as-bg: #ffffff;
    --as-border: #d1d9e0;
    --as-accent: #0969da;
    --as-on-accent: #ffffff;
    --as-danger: #d1242f;
    --as-radius: 8px;
    color: var(--as-text);
}

@media (prefers-color-scheme: dark) {
    authstack-sign-in, authstack-passkey-sign-in, authstack-callback, authstack-register,
    authstack-passkey-register, authstack-device-manager {
        --as-text: #f0f6fc;
        --as-muted: #9198a1;
        --as-subtle: #6e7681;
        --as-bg: #0d1117;
        --as-border: #3d444d;
        --as-accent: #4493f8;
        --as-on-accent: #0d1117;
        --as-danger: #f85149;
    }
}

/* Each component a column. The credit of <authstack-sign-in> joins its column. */
authstack-sign-in, authstack-passkey-sign-in, authstack-passkey-register,
.authstack-sign-in__ml, .authstack-sign-in__sso, .authstack-register, .authstack-callback {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
}
authstack-callback, authstack-register, authstack-device-manager { display: block; }

/* Buttons. The callback's retry, the passkey button and "Add a passkey" carry
   authstack-sign-in__btn too, so they look like the sign-in buttons. */
.authstack-sign-in__btn,
.authstack-sign-in__ml-submit,
.authstack-register__submit {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.625rem;
    width: 100%;
    box-sizing: border-box;
    padding: 0.6875rem 1rem;
    font: inherit;
    font-size: 0.9375rem;
    font-weight: 500;
    color: var(--as-text);
    background: var(--as-bg);
    border: 1px solid var(--as-border);
    border-radius: var(--as-radius);
    cursor: pointer;
}
.authstack-sign-in__btn:hover,
.authstack-sign-in__ml-submit:hover { border-color: var(--as-subtle); }

/* The main action of a form. */
.authstack-register__submit {
    color: var(--as-on-accent);
    background: var(--as-accent);
    border-color: var(--as-accent);
}

.authstack-sign-in__btn:disabled,
.authstack-sign-in__ml-submit:disabled,
.authstack-register__submit:disabled { opacity: 0.55; cursor: not-allowed; }

.authstack-sign-in__icon { display: inline-flex; flex: none; width: 1.125rem; height: 1.125rem; }

/* The spinner: an empty span, drawn here as a turning ring. */
.authstack-sign-in__spinner,
.authstack-register__spinner {
    display: inline-block;
    flex: none;
    box-sizing: border-box;
    width: 1rem;
    height: 1rem;
    border: 2px solid currentColor;
    border-right-color: transparent;
    border-radius: 50%;
    animation: authstack-spin 0.7s linear infinite;
}
@keyframes authstack-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
    .authstack-sign-in__spinner,
    .authstack-register__spinner { animation-duration: 2s; }
}

/* A divider: a line, or a label between two lines. */
hr.authstack-sign-in__divider {
    width: 100%;
    margin: 0;
    border: 0;
    border-top: 1px solid var(--as-border);
}
div.authstack-sign-in__divider {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: 0.8125rem;
    color: var(--as-muted);
}
div.authstack-sign-in__divider::before,
div.authstack-sign-in__divider::after {
    content: '';
    flex: 1;
    border-top: 1px solid var(--as-border);
}

/* Fields */
.authstack-sign-in__ml-field,
.authstack-sign-in__sso-field,
.authstack-register__field { display: flex; flex-direction: column; gap: 0.375rem; }
.authstack-sign-in__ml-label,
.authstack-sign-in__sso-label,
.authstack-register__label { font-size: 0.875rem; font-weight: 500; color: var(--as-muted); }
.authstack-sign-in__ml-input,
.authstack-sign-in__sso-input,
.authstack-passkey__input,
.authstack-register__input {
    width: 100%;
    box-sizing: border-box;
    padding: 0.6875rem 0.875rem;
    font: inherit;
    font-size: 0.9375rem;
    color: var(--as-text);
    background: var(--as-bg);
    border: 1px solid var(--as-border);
    border-radius: var(--as-radius);
}
.authstack-sign-in__ml-input::placeholder,
.authstack-sign-in__sso-input::placeholder,
.authstack-passkey__input::placeholder { color: var(--as-subtle); }
.authstack-register__input--email { color: var(--as-muted); }

/* Messages */
.authstack-sign-in__ml-error,
.authstack-sign-in__sso-error,
.authstack-passkey__error,
.authstack-register__error,
.authstack-missing-config { margin: 0; font-size: 0.875rem; color: var(--as-danger); }
.authstack-passkey-register__added { margin: 0; font-size: 0.875rem; color: var(--as-muted); }

/* The magic link's "check your inbox" panel */
.authstack-sign-in__ml-sent {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    text-align: center;
}
.authstack-sign-in__ml-sent-icon { color: var(--as-accent); }
.authstack-sign-in__ml-sent-title { margin: 0; font-weight: 600; }
.authstack-sign-in__ml-sent-body { margin: 0; color: var(--as-muted); }

/* Buttons that read as links, and the links back to sign-in */
.authstack-sign-in__ml-retry {
    padding: 0;
    font: inherit;
    font-size: 0.875rem;
    color: var(--as-accent);
    background: none;
    border: 0;
    text-decoration: underline;
    cursor: pointer;
}
.authstack-callback__back,
.authstack-register__back { font-size: 0.875rem; color: var(--as-accent); }

/* The callback's failure screen */
.authstack-callback__message { margin: 0; }
.authstack-callback__reference { margin: 0.5rem 0 0; font-size: 0.875rem; }
.authstack-callback--refused .authstack-callback__message,
.authstack-callback--error { color: var(--as-danger); }

/* The passkey list */
.authstack-device-manager__list {
    margin: 0;
    padding: 0;
    list-style: none;
    border: 1px solid var(--as-border);
    border-radius: var(--as-radius);
}
.authstack-device-manager__item {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
}
.authstack-device-manager__item + .authstack-device-manager__item { border-top: 1px solid var(--as-border); }
.authstack-device-manager__info { display: flex; flex-direction: column; gap: 0.125rem; }
.authstack-device-manager__name { font-weight: 500; }
.authstack-device-manager__meta,
.authstack-device-manager__loading,
.authstack-device-manager__empty,
.authstack-device-manager__status { margin: 0; font-size: 0.875rem; color: var(--as-muted); }
.authstack-device-manager__actions,
.authstack-device-manager__edit,
.authstack-device-manager__confirm { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
.authstack-device-manager__input { flex: 1; width: auto; min-width: 10rem; padding: 0.375rem 0.625rem; }
.authstack-device-manager__warning { font-size: 0.875rem; color: var(--as-danger); }
.authstack-device-manager__btn {
    padding: 0.375rem 0.75rem;
    font: inherit;
    font-size: 0.875rem;
    color: var(--as-text);
    background: var(--as-bg);
    border: 1px solid var(--as-border);
    border-radius: 6px;
    cursor: pointer;
}
.authstack-device-manager__btn--primary {
    color: var(--as-on-accent);
    background: var(--as-accent);
    border-color: var(--as-accent);
}
.authstack-device-manager__btn--danger {
    color: var(--as-on-accent);
    background: var(--as-danger);
    border-color: var(--as-danger);
}
.authstack-device-manager__btn:disabled { opacity: 0.55; cursor: not-allowed; }
```

The ring of the spinner is drawn in `currentColor`, so it takes the color of
the button it is in. The provider icons keep their owners' colors, and an
`icon` image of your own shows as drawn.

## The classes

### `<authstack-sign-in>`

| Class | Element |
|---|---|
| `authstack-sign-in__btn` | A provider button |
| `authstack-sign-in__btn--loading`, `authstack-sign-in__btn--disabled` | Its loading and disabled states. While a provider button, the magic link form or the **Sign in with SSO** form is busy, every provider button is disabled |
| `authstack-sign-in__icon`, `authstack-sign-in__label`, `authstack-sign-in__spinner` | Parts of a button; the magic link submit has the same three. A busy button shows the spinner in place of its icon, or before its label when it has no icon |
| `authstack-sign-in__divider` | A divider between items: a `<div>` holding a `<span>` with the label when the item has a `label`, and an `<hr>` when it has none |
| `authstack-sign-in__ml` | The magic link form |
| `authstack-sign-in__ml-field` | The wrapper around its label and email input |
| `authstack-sign-in__ml-label`, `authstack-sign-in__ml-input`, `authstack-sign-in__ml-error` | Its label, email input and error message |
| `authstack-sign-in__ml-submit` | Its submit button. It holds the same icon and label as a provider button, so adding it to a selector list for `__btn` styles it as one more option |
| `authstack-sign-in__ml-sent` | The confirmation shown in place of the form after sending |
| `authstack-sign-in__ml-sent-icon`, `authstack-sign-in__ml-sent-title`, `authstack-sign-in__ml-sent-body` | Its envelope icon, its title ("Check your inbox") and the line with the address |
| `authstack-sign-in__ml-retry` | Its **Send again** button |
| `authstack-sign-in__sso-open` | The **Sign in with SSO** button, shown in place of its form when a magic link's field is beside it. It carries `authstack-sign-in__btn` too, with the icon and label of a provider button |
| `authstack-sign-in__sso` | The **Sign in with SSO** form |
| `authstack-sign-in__sso-field` | The wrapper around its label and email input |
| `authstack-sign-in__sso-label`, `authstack-sign-in__sso-input`, `authstack-sign-in__sso-error` | Its label, email input and error message |
| `authstack-sign-in__sso-submit` | Its submit button. It carries `authstack-sign-in__btn` too, so it is drawn as a sign-in button |
| `authstack-missing-config` | The line shown when `configure()` has not run. A disabled **Sign in** button with `authstack-sign-in__btn` and `authstack-sign-in__btn--disabled` follows it |

### `<authstack-register>`

| Class | Element |
|---|---|
| `authstack-register` | The form, and the container of the loading and error states |
| `authstack-register--loading`, `authstack-register--error` | Its states |
| `authstack-register__field`, `authstack-register__label`, `authstack-register__input` | A field, its label and its input |
| `authstack-register__input--email`, `authstack-register__input--name` | The two inputs; the email is always read-only |
| `authstack-register__error` | An inline error |
| `authstack-register__submit` | The submit button |
| `authstack-register__spinner` | The spinner in the submit button while it confirms |
| `authstack-register__back` | The "back to sign in" link, in the error state only. It leads to `redirects.signedOut`, `/` by default |

### `<authstack-callback>`

| Class | Element |
|---|---|
| `authstack-callback` | The container |
| `authstack-callback--pending`, `authstack-callback--error` | Working, and the exchange failed. Each holds its text in a bare `<span>` |
| `authstack-callback--refused`, `authstack-callback--failed` | A refusal code and any other failure code, so the two can be styled apart |
| `authstack-callback__message` | The wording for the code |
| `authstack-callback__reference` | The attempt's reference, under the wording, on `provider_setup_error` when the backend added one |
| `authstack-callback__provider`, `authstack-callback__provider--retry` | The retry, when the person can act on a refusal: a button that restarts sign-in with the same provider. It carries `authstack-sign-in__btn` as well, and its text is in an `authstack-sign-in__label` span, so styles for your sign-in buttons apply |
| `authstack-callback__back` | The link back, to `redirects.signedOut` or `/` |

### `<authstack-passkey-sign-in>`

| Class | Element |
|---|---|
| `authstack-passkey__sign-in` | The **Sign in with a passkey** button. It carries `authstack-sign-in__btn` too, with the icon and label classes of a provider button. It shows no spinner |
| `authstack-passkey__error` | An inline error under the button. It has `role="alert"` |

The element draws no field of its own. The autofill uses the magic link's
field, styled by the `<authstack-sign-in>` classes above.

### `<authstack-passkey-register>`

| Class | Element |
|---|---|
| `authstack-passkey-register__btn` | The button. It carries `authstack-sign-in__btn`, and its icon, label and spinner are spans with those classes |
| `authstack-passkey-register__added` | The "Passkey added" message that replaces it |
| `authstack-passkey__error` | An inline error |

### `<authstack-device-manager>`

| Class | Element |
|---|---|
| `authstack-device-manager__list`, `authstack-device-manager__item` | The list and each passkey in it |
| `authstack-device-manager__info`, `authstack-device-manager__name`, `authstack-device-manager__meta` | A passkey's text: its name, and when it was added and last used |
| `authstack-device-manager__actions` | The **Rename** and **Remove** buttons |
| `authstack-device-manager__btn`, `authstack-device-manager__btn--primary`, `authstack-device-manager__btn--danger` | A button, and its primary and destructive variants |
| `authstack-device-manager__edit`, `authstack-device-manager__input` | The rename row and its field. The field carries `authstack-passkey__input` too |
| `authstack-device-manager__confirm`, `authstack-device-manager__warning` | The confirmation before a removal, and its warning text |
| `authstack-device-manager__loading`, `authstack-device-manager__empty` | The loading line, and the line for no passkeys |
| `authstack-device-manager__status` | A live region that announces "Renamed to …" and "Removed …" |
| `authstack-passkey__error` | An inline error |
