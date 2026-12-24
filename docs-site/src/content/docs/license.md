---
title: License and attribution
description: "How AuthStack is licensed, what the LICENSE requires of an app without a key, how to set the license key, and how the Powered by AuthStack credit works."
---

AuthStack is licensed under the terms in its `LICENSE`, which is also at [authstack.id/license](/license/). This page
covers what an app has to know when it builds with AuthStack. The LICENSE is the authority, and where this page and it
differ, it wins. For prices, see [Pricing](/pricing/).

## The tiers, in short

There are three: **Community**, which is free, **Professional** and **Enterprise**. The license is for the
**organization**: one license covers everything it builds and runs with AuthStack, every app, server, environment and
developer, and the people and businesses that sign in to its apps need none of their own. Which tier applies depends on
the organization's revenue in its last tax year, or its group's: Community under USD 1M, Professional from USD 1M to
USD 10M, Enterprise above. Personal use is free, and so are schools and non-profits under USD 10M.

Every tier gets the same library, the same sign-in methods and the same security defaults, and the admin area is
included in all of them. The tier changes the terms of use, not what the code does.

No license covers offering others a product that competes with AuthStack, such as a sign-in service or identity
provider for the users of apps its own customers build or run, or a backend platform whose customers' apps call it to
sign their users in, unless a separate agreement allows it. A product where sign-in is part of a larger job and
customers build their sites in it, such as a website builder or a store platform, doesn't compete, even when a
storefront built elsewhere signs its users in through it, and neither does business software. Read the LICENSE for
who counts as an organization, the revenue limits and what happens when a limit is crossed.

## Using it without a license key

Everything works without a key: every sign-in method, at once, with no time limit. The LICENSE allows that for
**evaluation**, development and testing, and for personal sites and apps. An organization's **production** use needs a
valid key, at every tier: the free Community key, or the key of a paid license. Without one, AuthStack marks itself,
and that attribution may not be altered, removed or hidden:

- A visible "Powered by" attribution notice in the AuthStack web components, described below.
- An `X-AuthStack` response header on the backend's responses, `unregistered` without a key, `ok` with a valid one and
  `expired` with an expired one.

A valid license key removes both.

A starter kit or library you build on AuthStack for other developers ships without a key: each of them sets their own.

A sign-in screen of your own, in place of the web components, has no notice to show, and the LICENSE allows that. So
does a proxy or CDN that drops response headers as part of what it normally does.

The web components, and the client code that comes with them such as `authManager`, need no key with a backend of your
own: a backend you run in place of AuthStack's, whoever wrote it, built to the API specification
([Endpoints](/docs/backend/endpoints/)). Your organization's license covers them at its tier. Your backend may send
`X-AuthStack: ok` outside production, and in production for the use your license covers, so the credit doesn't show;
for production use it doesn't cover, it sends another value.

## Setting the license key

Put the key from the portal in the backend's `LicenseKey` setting:

```json
{
  "AuthStack": {
    "LicenseKey": "..."
  }
}
```

Keep it out of the file you commit, as with `JwtSecret`: the environment variable `AuthStack__LicenseKey` or a user
secret works too. See [Configuration reference](/docs/backend/configuration/)
for the other settings.

The backend checks the key once, when the app starts, and makes no network call. It reads the key's signature, the
product it was issued for, its dates, and a Community key's major version. The `X-AuthStack` header of every response
then says:

| The key | `X-AuthStack` |
|---|---|
| Valid for this version of AuthStack | `ok` |
| A Community key past its date | `expired` |
| Not set, unreadable or altered, signed by a key this version of AuthStack does not trust, or issued for another product; a Community key issued for another major version; a Professional or Enterprise key whose term ended before this version was released | `unregistered` |

- **A Community key's date already includes the grace the LICENSE gives:** it works until 7 days after the end of its
  term, with the major version of AuthStack it was issued for. A key that runs out while the app is up starts
  reporting `expired` at its date, with no restart.
- **A Professional or Enterprise key doesn't expire.** It carries the last day of the term it was issued in, and
  works for good with every version of AuthStack released by then, whatever the server's clock says: each release of
  the backend package carries the day it was released. A version released after the term needs a key from a renewal.
  Until it has one, it answers `unregistered`, and the warning in the log names the last day the key covers and the
  day that version was released.
- **A problem with the key is a warning in the log, never a failure.** The app starts and sign-in works either way.
  The warning says what is wrong, and never prints the key.
- **Every response of AuthStack's routes carries the header**, errors and redirects included, and AuthStack adds it
  to `Access-Control-Expose-Headers` so a page on another origin can read it. Your CORS policy needs no entry for it,
  and the app cannot remove or change it.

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
