// The demo in the home page's hero: a switch between ways to sign in, with the backend and the frontend of each
// on the left (its config, and the code that uses it) and the sign-in they make on the right, the result. The
// sign-in is the real <authstack-sign-in>, from the UI package's UMD bundle (authstack-ui.umd.js), configured
// here and drawn inert.
//
// The component asks its backend for the licence state when it mounts, and asks to refresh a session.
// There is no backend behind a marketing page, so the requests under PREVIEW_BASE are answered here,
// carrying the header a licensed backend sets, and nothing leaves the page. Every other request goes
// where it was going. A click does nothing: the container is inert, and a capture-phase handler covers
// a browser that does not know `inert`.
//
// The page holds every config and note in its HTML, so a reader without script sees them all. This file
// turns them into tabs: the `js` class set in the head hides all but the active one.

const PREVIEW_BASE = '/preview';

const realFetch = window.fetch.bind(window);

window.fetch = (input, init) =>
{
    const target = typeof input === 'string' ? input : input.url ?? String(input);
    const url = new URL(target, window.location.href);
    if (url.origin !== window.location.origin || !url.pathname.startsWith(`${PREVIEW_BASE}/`))
    {
        return realFetch(input, init);
    }

    const isProviders = url.pathname === `${PREVIEW_BASE}/providers`;
    return Promise.resolve(new Response(isProviders ? '[]' : '{}', {
        status: isProviders ? 200 : 401,
        headers: { 'Content-Type': 'application/json', 'X-AuthStack': 'ok' },
    }));
};

// The sign-in items of each way, by the `data-method` of its tab. Keep them in step with the frontend config
// beside each one (index.html, main.ts), and a provider's id with the key of its block in the backend config. SAML and passkeys are not in
// the package yet, so their buttons are the generic provider button with an icon of the page's own.
const SIGN_IN_ITEMS = {
    'magic-link': [
        { id: 'magic-link', submitLabel: 'Send sign-in link' },
    ],
    social: [
        { id: 'google', label: 'Sign in with Google' },
        { id: 'github', label: 'Sign in with GitHub' },
        { id: 'microsoft', label: 'Sign in with Microsoft' },
    ],
    saml: [
        { id: 'okta', label: 'Sign in with SSO', icon: '/assets/images/sso.svg' },
    ],
    passkey: [
        { id: 'passkey', label: 'Sign in with a passkey', icon: '/assets/images/passkey.svg' },
    ],
};

const demo = document.querySelector('[data-demo]');
const host = document.querySelector('[data-hero-preview]');
const tabs = demo ? [...demo.querySelectorAll('[role="tab"]')] : [];

/**
 * Types an address into the magic link's form, so the preview shows it filled in with its button ready,
 * as the component does when the field has something in it.
 *
 * @param {HTMLElement} signIn - the mounted <authstack-sign-in>.
 */
async function fillEmail(signIn)
{
    await signIn.updateComplete;
    const email = signIn.querySelector('input[type="email"]');
    if (!email) return;

    email.value = 'ada@example.com';
    email.dispatchEvent(new Event('input', { bubbles: true }));
}

/**
 * Draws the sign-in of one way into the preview, a new element each time: the component reads its
 * configuration as it mounts, so it is configured first.
 *
 * @param {string} method - a key of SIGN_IN_ITEMS.
 */
function drawSignIn(method)
{
    window.AuthStack.configure({
        baseUrl: PREVIEW_BASE,
        mode: 'mpa',
        redirects: { signedIn: '/', register: '/', registered: '/' },
        signInItems: SIGN_IN_ITEMS[method],
    });

    const signIn = document.createElement('authstack-sign-in');
    signIn.setAttribute('no-redirect', '');
    signIn.className = 'rl-column rl-gap-m';
    host.replaceChildren(signIn);
    if (method === 'magic-link') fillEmail(signIn);
}

/**
 * Shows one way: its tab selected, its config and note the active ones, and its sign-in in the preview.
 *
 * @param {string} method - the `data-method` of a tab.
 */
function select(method)
{
    for (const tab of tabs)
    {
        const selected = tab.dataset.method === method;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
    }

    for (const part of demo.querySelectorAll('.demo-panel, .demo-note'))
    {
        part.classList.toggle('is-active', part.dataset.method === method);
    }

    if (host && window.AuthStack) drawSignIn(method);
}

/**
 * Moves from the focused tab with the arrow keys, as the tabs pattern asks, and selects the one it lands on.
 *
 * @param {KeyboardEvent} event
 */
function moveBetweenTabs(event)
{
    const from = tabs.indexOf(document.activeElement);
    const steps = { ArrowRight: from + 1, ArrowLeft: from - 1, Home: 0, End: tabs.length - 1 };
    if (from < 0 || !(event.key in steps)) return;

    event.preventDefault();
    const next = tabs[(steps[event.key] + tabs.length) % tabs.length];
    next.focus();
    select(next.dataset.method);
}

if (demo)
{
    for (const tab of tabs)
    {
        tab.addEventListener('click', () => select(tab.dataset.method));
    }
    demo.querySelector('[role="tablist"]').addEventListener('keydown', moveBetweenTabs);

    if (host)
    {
        host.addEventListener('click', (event) =>
        {
            event.preventDefault();
            event.stopPropagation();
        }, true);
    }

    select(tabs.find((tab) => tab.getAttribute('aria-selected') === 'true').dataset.method);
}
