---
title: React, Vue and Angular
description: "Use AuthStack's web components in React, Vue and Angular: the entry file, the routes, the session as state, and the passkey property and events."
---

The components are custom elements, and React, Vue and Angular render them
like any other element. This page shows what differs between the three:
declaring the tags, keeping the session in the framework's state, and the
passkey components' `prfOutputHandler` property and events. What is the same
everywhere is on [Frontend setup](/docs/frontend/setup/).

## What the three share

Install the package with Lit:

```bash
npm install @authstackid/authstack-ui lit
```

The entry file configures AuthStack and imports the components before the
app renders. Only its last line differs between the three:

```ts
import { authManager, configure } from '@authstackid/authstack-ui';
import '@authstackid/authstack-ui/sign-in';
import '@authstackid/authstack-ui/callback';
import '@authstackid/authstack-ui/register';
import '@authstackid/authstack-ui/passkey-register';
import '@authstackid/authstack-ui/device-manager';

configure({
    baseUrl: '/authstack',
    mode: 'spa',
    redirects: { signedIn: '/', register: '/register', registered: '/' },
    signInItems: [
        { id: 'magic-link' },
        { type: 'divider', label: 'or' },
        { id: 'passkey' },
    ],
});
void authManager.refreshTokens().catch(() => {});

// Then React's createRoot(…).render(…), Vue's createApp(App).mount('#app'),
// or Angular's bootstrapApplication(App, appConfig).
```

The three elements a sign-in needs go on routes of the framework's own
router: `<authstack-sign-in>` on `/sign-in`, `<authstack-callback>` on
`/auth/callback` and `<authstack-register>` on `/register`. In `spa` mode
the components change the address and then fire `popstate`, and React
Router, Vue Router and Angular's router follow it with no setup of their
own; see [Routing and redirects](/docs/frontend/routing/).

`prfOutputHandler` is a property that takes a function, on
`<authstack-passkey-register>` and `<authstack-passkey-sign-in>`. React 19,
Vue and Angular bind it in the template like any other property, and
React 18 sets it from code. On the sign-in page you can skip the element
altogether: give `prfOutputHandler` to the passkey item in `signInItems`;
see [Unlock with a passkey](/docs/frontend/prf/).

The events carry their names as written: `authstack-passkey-added` when a
passkey is added, and `authstack-passkey-removed`, whose `detail` is the
credential id of the passkey removed. The package does not declare them
for TypeScript, so a listener receives an `Event`.

## React

### React 19

React 19 sets the props of a custom element as properties, and treats a
prop that starts with `on` as an event listener. Declare the tags for JSX
once, in a `.d.ts` file under `src`:

```ts
// src/authstack-elements.d.ts
import type { DetailedHTMLProps, HTMLAttributes } from 'react';
import type { PrfOutputHandler } from '@authstackid/authstack-ui';
import type { AuthStackCallback } from '@authstackid/authstack-ui/callback';
import type { AuthStackDeviceManager } from '@authstackid/authstack-ui/device-manager';
import type { AuthStackPasskeyRegister } from '@authstackid/authstack-ui/passkey-register';
import type { AuthStackRegister } from '@authstackid/authstack-ui/register';
import type { AuthStackSignIn } from '@authstackid/authstack-ui/sign-in';

// What React's own tags get: the HTML attributes, and a ref typed as the element's class.
type Props<T extends HTMLElement> = DetailedHTMLProps<HTMLAttributes<T>, T>;

declare module 'react' {
    namespace JSX {
        interface IntrinsicElements {
            'authstack-sign-in': Props<AuthStackSignIn>;
            'authstack-callback': Props<AuthStackCallback>;
            'authstack-register': Props<AuthStackRegister>;
            'authstack-passkey-register': Props<AuthStackPasskeyRegister> & {
                prfOutputHandler?: PrfOutputHandler;
                'onauthstack-passkey-added'?: (event: Event) => void;
            };
            'authstack-device-manager': Props<AuthStackDeviceManager> & {
                'onauthstack-passkey-removed'?: (event: CustomEvent<string>) => void;
            };
        }
    }
}
```

Add the other props you set the same way, such as `label?: string` on
`'authstack-passkey-register'`. A name with a hyphen, such as
`no-redirect`, needs no declaration.

The routes, with React Router:

```tsx
<Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/sign-in" element={<authstack-sign-in />} />
    <Route path="/auth/callback" element={<authstack-callback />} />
    <Route path="/register" element={<authstack-register />} />
    <Route path="/account" element={<AccountPage />} />
</Routes>
```

The session, with `useSyncExternalStore`:

```tsx
import { useSyncExternalStore } from 'react';
import { authManager } from '@authstackid/authstack-ui';

function subscribe(onChange: () => void): () => void {
    authManager.addEventListener('change', onChange);
    return () => authManager.removeEventListener('change', onChange);
}

// A string, not the user object: authManager.user is a new object on every read.
function signedInEmail(): string | null {
    return authManager.isAuthenticated ? authManager.user?.email ?? '' : null;
}

export function HomePage() {
    const email = useSyncExternalStore(subscribe, signedInEmail);
    return <p>{email === null ? 'Signed out' : `Signed in as ${email}`}</p>;
}
```

Return a string or a boolean from the snapshot. `authManager.user` and
`authManager.state` build a new object each time they are read, so React
sees a change on every render and stops with "Maximum update depth
exceeded".

The account page passes `prfOutputHandler` as a prop. A prop named `on`
and the event's exact name listens for that event:

```tsx
import type { PrfOutputHandler } from '@authstackid/authstack-ui';

const handlePrfOutput: PrfOutputHandler = async (output, credentialId) => { /* your own code */ };

export function AccountPage() {
    return (
        <main>
            <authstack-passkey-register
                prfOutputHandler={handlePrfOutput}
                onauthstack-passkey-added={() => { /* a passkey was added */ }}
            />
            <authstack-device-manager
                onauthstack-passkey-removed={(event) => { /* event.detail is its credential id */ }}
            />
        </main>
    );
}
```

### React 18

React 18 passes neither properties nor listeners to a custom element, and
gives no warning. Set both on the element in an effect. This version also
works on React 19:

```tsx
import { useEffect, useRef } from 'react';
import type { PrfOutputHandler } from '@authstackid/authstack-ui';
import type { AuthStackDeviceManager } from '@authstackid/authstack-ui/device-manager';
import type { AuthStackPasskeyRegister } from '@authstackid/authstack-ui/passkey-register';

const handlePrfOutput: PrfOutputHandler = async (output, credentialId) => { /* your own code */ };
const onAdded = (): void => { /* a passkey was added */ };
const onRemoved = (event: Event): void => { /* (event as CustomEvent<string>).detail */ };

export function AccountPage() {
    const register = useRef<AuthStackPasskeyRegister>(null);
    const devices = useRef<AuthStackDeviceManager>(null);

    useEffect(() => {
        const add = register.current!;
        const list = devices.current!;
        add.prfOutputHandler = handlePrfOutput;
        add.addEventListener('authstack-passkey-added', onAdded);
        list.addEventListener('authstack-passkey-removed', onRemoved);
        return () => {
            add.removeEventListener('authstack-passkey-added', onAdded);
            list.removeEventListener('authstack-passkey-removed', onRemoved);
        };
    }, []);

    return (
        <main>
            <authstack-passkey-register ref={register} />
            <authstack-device-manager ref={devices} />
        </main>
    );
}
```

The declaration file is the one above without `prfOutputHandler` and the
two `onauthstack-…` props, which React 18 would drop. React Router 8 needs
React 19, so use React Router 7 with React 18: the routes are written the
same way.

## Vue

Tell Vue's compiler that the `authstack-` tags are custom elements, in
`vite.config.ts`. Without it the components still work, but Vue warns
"Failed to resolve component" for each tag:

```ts
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [
        vue({
            template: {
                compilerOptions: {
                    isCustomElement: (tag) => tag.startsWith('authstack-'),
                },
            },
        }),
    ],
    server: {
        proxy: {
            '/authstack': 'http://localhost:5047',
        },
    },
});
```

Each route is a component that holds its element, such as a
`SignInView.vue` of one line:

```vue
<template>
    <authstack-sign-in />
</template>
```

The session, as a store that any template reading it follows:

```ts
// src/session.ts
import { shallowReactive } from 'vue';
import { authManager } from '@authstackid/authstack-ui';

export const session = shallowReactive({
    isAuthenticated: authManager.isAuthenticated,
    user: authManager.user,
});

authManager.addEventListener('change', () => {
    session.isAuthenticated = authManager.isAuthenticated;
    session.user = authManager.user;
});
```

The account page binds `prfOutputHandler` as written, in camelCase: Vue
sets it as a property because the element has one by that name. Written
`:prf-output-handler`, it becomes an HTML attribute instead and the handler
is never set. The events bind with `@` and their names:

```vue
<script setup lang="ts">
import type { PrfOutputHandler } from '@authstackid/authstack-ui';

const handlePrfOutput: PrfOutputHandler = async (output, credentialId) => { /* your own code */ };

function onAdded() { /* a passkey was added */ }

function onRemoved(event: Event) { /* (event as CustomEvent<string>).detail is its credential id */ }
</script>

<template>
    <authstack-passkey-register :prfOutputHandler="handlePrfOutput" @authstack-passkey-added="onAdded" />
    <authstack-device-manager @authstack-passkey-removed="onRemoved" />
</template>
```

## Angular

Each component whose template holds an AuthStack element declares
`CUSTOM_ELEMENTS_SCHEMA`. Without it Angular stops the build with NG8001,
"'authstack-sign-in' is not a known element":

```ts
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

@Component({
    selector: 'app-sign-in',
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    template: `<authstack-sign-in></authstack-sign-in>`,
})
export class SignIn {}
```

The session, as a service of signals, which the templates that read them
follow:

```ts
import { Injectable, signal } from '@angular/core';
import { authManager, type AuthUser } from '@authstackid/authstack-ui';

@Injectable({ providedIn: 'root' })
export class Session {
    readonly isAuthenticated = signal(authManager.isAuthenticated);
    readonly user = signal<AuthUser | null>(authManager.user);

    constructor() {
        authManager.addEventListener('change', () => {
            this.isAuthenticated.set(authManager.isAuthenticated);
            this.user.set(authManager.user);
        });
    }
}
```

The account page binds `prfOutputHandler` as a property and the events by
their names. `$event` is typed `Event`:

```ts
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import type { PrfOutputHandler } from '@authstackid/authstack-ui';

@Component({
    selector: 'app-account',
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    template: `
        <authstack-passkey-register
            [prfOutputHandler]="prfOutputHandler"
            (authstack-passkey-added)="added()"
        ></authstack-passkey-register>
        <authstack-device-manager (authstack-passkey-removed)="removed($event)"></authstack-device-manager>
    `,
})
export class Account {
    protected readonly prfOutputHandler: PrfOutputHandler = async (output, credentialId) => { /* your own code */ };

    protected added(): void { /* a passkey was added */ }

    protected removed(event: Event): void { /* (event as CustomEvent<string>).detail is its credential id */ }
}
```

The dev server proxies `/authstack` through a `proxy.conf.json`:

```json
{
    "/authstack": { "target": "http://localhost:5047" }
}
```

and `angular.json` names it under the `serve` target's options:
`"proxyConfig": "proxy.conf.json"`.

## What was checked

Checked in November 2026, each with the framework's own router in `spa`
mode, against a running AuthStack backend:

| Framework | Router | Build |
|---|---|---|
| React 19.3 | React Router 8.5 | Vite 8, TypeScript 7 |
| React 18.3 | React Router 7.18 | Vite 8, TypeScript 7 |
| Vue 3.5 | Vue Router 5.5 | Vite 8, TypeScript 6, vue-tsc 3.3 |
| Angular 22.3 | Angular's router 22.3 | Angular CLI 22.3, TypeScript 6 |

For each:

- The sign-in page drew the passkey item and the magic link form.
- A magic link sign-in ended on `/`, signed in, with the router taking over
  from `<authstack-callback>` without a page load.
- A router link to the account page drew the passkey elements.
- Adding a passkey called `prfOutputHandler` and fired
  `authstack-passkey-added`. Removing it fired `authstack-passkey-removed`
  with its credential id.
- Signing out showed the page signed out, without a reload.
- The production build passed, with its type check.

The Angular app also went through the register step, with the backend's
answers to it stood in for.
