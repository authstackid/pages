---
title: License and attribution
description: "How AuthStack is licensed, what the LICENSE requires of an app without a license key, and how the Powered by AuthStack credit in the sign-in component works."
---

AuthStack is licensed under the terms in its `LICENSE`, which is also at [authstack.id/license](/license/). This page
covers what an app has to know when it builds with AuthStack. The LICENSE is the authority, and where this page and it
differ, it wins. For prices, see [Pricing](/pricing/).

## The tiers, in short

There are three: **Community**, which is free, **Professional** and **Enterprise**. Which one applies depends on the
annual gross revenue of the organisation using AuthStack, and the license is per **Production App**, so one license
covers one app however many servers it runs on. Individuals, open-source projects under an OSI-approved license and
non-profits qualify for Community whatever their revenue.

Every tier gets the same library, the same sign-in methods and the same security defaults, and the admin area is
included in all of them. The tier changes the terms of use, not what the code does.

AuthStack is for authenticating **your own application's users**. Building a service that provides sign-in to other
people's applications is outside every tier. Read the LICENSE for the definitions of a Production App, the revenue
thresholds and what happens when a threshold is crossed.

## Using it without a license key

The LICENSE allows use without a valid license key ("Unregistered Use") for **evaluation and local testing**. It is not
a license for production, and it carries an attribution requirement that may not be suppressed, removed or hidden:

- A visible "Powered by" attribution notice in the AuthStack web components, described below.
- An `X-AuthStack` response header on the backend's responses, `unregistered` without a key, `ok` with a valid one and
  `expired` with an expired one.

A valid license key lifts both. The LICENSE also limits unregistered use to one active authentication provider, and
describes how Community keys are obtained.

## The credit in the sign-in component

`<authstack-sign-in>` draws a small line under its controls, "Powered by AuthStack" with the AuthStack mark, linking to
`authstack.id`. It is drawn in a shadow root of its own, which is why the stylesheet of your page cannot restyle or hide
it.

What it looks like:

- It is centred, in the page's own text colour softened to about two thirds, so it reads on a light or a dark
  background.
- The text is `0.8125rem` in the system font. The mark keeps AuthStack's own blue.
- It is a link that opens in a new tab, underlined on hover and outlined on keyboard focus.
- It is one more item in the layout of the sign-in element, after the controls. Removing it leaves the controls where
  they were.

When it shows is decided from the backend's responses, through the `X-AuthStack` header:

| The backend reports | The credit |
|---|---|
| `unregistered` or `expired` | Shown |
| `ok` | Not shown |
| No answer yet | Not shown, so a licensed site never flashes it |
| A successful response with no header, or one that is not `ok`, `unregistered` or `expired` | Shown: it counts as `unregistered` |

Only `<authstack-sign-in>` draws it. The other components do not.

## Reading the status

`authManager.licenseStatus` holds the last status the backend reported, or `undefined` before any response has.
`authManager.resolveLicenseStatus()` fills it from `GET /providers` when nothing else has, and the `license` event fires
when it changes. See [authManager](/docs/frontend/auth-manager/).

```ts
authManager.addEventListener('license', () => {
    console.log(authManager.licenseStatus);   // 'ok' | 'unregistered' | 'expired'
});
```

## Questions

License questions go to `license@authstack.id`.
