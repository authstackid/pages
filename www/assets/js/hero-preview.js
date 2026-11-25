// The home page's "Get sign-in running in minutes": provider toggles that write the two snippets beside
// them, appsettings.json and main.ts, and draw the real <authstack-sign-in> from the same list. The
// component comes from the UI package's UMD bundle (authstack-ui.umd.js) and is drawn inert.
//
// The component asks its backend for the licence state when it mounts, and asks to refresh a session.
// There is no backend behind a marketing page, so the requests under PREVIEW_BASE are answered here,
// carrying the header a licensed backend sets, and nothing leaves the page. Every other request goes
// where it was going. A click does nothing: the preview is inert, and a capture-phase handler covers
// a browser that does not know `inert`.

const PREVIEW_BASE = '/preview';

const attr = (name) => `<span class="t-attr">"${name}"</span>`;
const val = (value) => `<span class="t-val">"${value}"</span>`;
const key = (name) => `<span class="t-attr">${name}</span>`;
const str = (value) => `<span class="t-val">'${value}'</span>`;

// Each provider in the order the page lists them: its sign-in item, its line in main.ts, and its entry
// under "Providers" in appsettings.json, cut to its first settings (the providers page in the docs has
// them all). The sign-in page draws three groups, each after a divider: the social providers' buttons,
// the magic link's form, then the passkey's button, last.
const PROVIDERS = [
    {
        id: 'google', group: 'social',
        item: { id: 'google', label: 'Google' },
        code: `{ ${key('id')}: ${str('google')}, ${key('label')}: ${str('Google')} },`,
        settings: `${attr('google')}: { ${attr('Type')}: ${val('oidc')}, ${attr('ClientId')}: ${val('…')}, … }`,
    },
    {
        id: 'github', group: 'social',
        item: { id: 'github', label: 'GitHub' },
        code: `{ ${key('id')}: ${str('github')}, ${key('label')}: ${str('GitHub')} },`,
        settings: `${attr('github')}: { ${attr('Type')}: ${val('oauth')}, ${attr('ClientId')}: ${val('…')}, … }`,
    },
    {
        id: 'microsoft', group: 'social',
        item: { id: 'microsoft', label: 'Microsoft' },
        code: `{ ${key('id')}: ${str('microsoft')}, ${key('label')}: ${str('Microsoft')} },`,
        settings: `${attr('microsoft')}: { ${attr('Type')}: ${val('oidc')}, ${attr('Tenant')}: ${val('…')}, … }`,
    },
    {
        id: 'magic-link', group: 'link',
        item: { id: 'magic-link' },
        code: `{ ${key('id')}: ${str('magic-link')} },`,
        settings: `${attr('magic-link')}: { ${attr('FromAddress')}: ${val('…')}, ${attr('Sender')}: { … } }`,
    },
    {
        id: 'passkey', group: 'passkey',
        item: { id: 'passkey' },
        code: `{ ${key('id')}: ${str('passkey')} },`,
        settings: `${attr('passkey')}: { ${attr('RelyingPartyId')}: ${val('…')}, … }`,
    },
];

const DIVIDER = {
    item: { type: 'divider', label: 'or' },
    code: `{ ${key('type')}: ${str('divider')}, ${key('label')}: ${str('or')} },`,
};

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

// Beside a magic link, the passkey item would start the browser's autofill in the link's field against
// the backend this page doesn't have, and show its error when that fails. Reporting no autofill keeps it
// to its button.
if (typeof window.PublicKeyCredential === 'function')
{
    window.PublicKeyCredential.isConditionalMediationAvailable = () => Promise.resolve(false);
}

const host = document.querySelector('[data-hero-preview]');
const ghost = document.querySelector('[data-try-ghost]');
const settingsBody = document.querySelector('[data-try-settings]');
const itemsBody = document.querySelector('[data-try-items]');
const toggles = [...document.querySelectorAll('[data-provider]')];

// The sign-in items for these providers: the social ones, the magic link, the passkey, with a divider
// between each two groups that are there. Each divider has its own key, for marking a line as new.
const GROUPS = ['social', 'link', 'passkey'];
const entriesFor = (chosen) => GROUPS
    .map((group) => chosen.filter((p) => p.group === group))
    .filter((members) => members.length)
    .flatMap((members, i) => (i === 0 ? members : [{ id: `divider-${i}`, ...DIVIDER }, ...members]));

// A component reads the configuration when it renders, so each change configures and draws a new one.
const signInFor = (entries) =>
{
    window.AuthStack.configure({
        baseUrl: PREVIEW_BASE,
        mode: 'mpa',
        redirects: { signedIn: '/', register: '/', registered: '/' },
        signInItems: entries.map((e) => e.item),
    });
    const signIn = document.createElement('authstack-sign-in');
    signIn.setAttribute('no-redirect', '');
    signIn.className = 'rl-column rl-gap-m';
    return signIn;
};

// Until an element and everything it drew have rendered, licence answer included.
const settled = async (element) =>
{
    for (let pass = 0; pass < 3; pass++)
    {
        await element.updateComplete;
        await Promise.all([...element.querySelectorAll('*')].map((child) => child.updateComplete).filter(Boolean));
        await new Promise((resolve) => requestAnimationFrame(resolve));
    }
};

// A copy of what a component drew that never renders again: each custom element becomes a div with its
// classes and the tag name in data-tag, and ids go, so none is used twice on the page.
const freeze = (node) =>
{
    if (node.nodeType !== Node.ELEMENT_NODE) return node.cloneNode(false);
    const custom = node.localName.includes('-');
    const copy = custom ? document.createElement('div') : node.cloneNode(false);
    if (custom)
    {
        copy.className = node.className;
        copy.dataset.tag = node.localName;
    }
    copy.removeAttribute('id');
    for (const child of node.childNodes) copy.appendChild(freeze(child));
    return copy;
};

if (host && ghost && settingsBody && itemsBody && window.AuthStack)
{
    host.addEventListener('click', (event) =>
    {
        event.preventDefault();
        event.stopPropagation();
    }, true);

    // The keys of the lines drawn last time, so a line that is new can be marked as it appears.
    let shown = null;

    const line = (keyName, html) => ({ keyName, html });
    const render = (body, lines) =>
    {
        body.innerHTML = lines
            .map(({ keyName, html }) =>
            {
                const isNew = shown !== null && keyName !== null && !shown.has(keyName);
                return `<span class="try-line${isNew ? ' try-line--new' : ''}">${html}</span>`;
            })
            .join('');
    };

    const draw = () =>
    {
        const chosen = PROVIDERS.filter((p) =>
            toggles.find((t) => t.dataset.provider === p.id)?.getAttribute('aria-pressed') === 'true');
        const entries = entriesFor(chosen);

        render(settingsBody, [
            line(null, `${attr('AuthStack')}: {`),
            line(null, `    <span class="t-cmt">// JwtSecret, JwtIssuer, BackendUrl, FrontendUrl</span>`),
            line(null, `    ${attr('Providers')}: {`),
            ...chosen.map((p, i) => line(p.id, `        ${p.settings}${i < chosen.length - 1 ? ',' : ''}`)),
            line(null, '    }'),
            line(null, '}'),
        ]);
        render(itemsBody, [
            line(null, 'configure({'),
            line(null, `    <span class="t-cmt">// baseUrl and redirects</span>`),
            line(null, `    ${key('signInItems')}: [`),
            ...entries.map((e) => line(e.id, `        ${e.code}`)),
            line(null, '    ],'),
            line(null, '});'),
        ]);
        shown = new Set(entries.map((e) => e.id));
        host.replaceChildren(signInFor(entries));
    };

    // Each snippet keeps the lines it has with every provider on: the five above and below the providers in
    // appsettings.json, and in main.ts the five round the items and the two dividers.
    settingsBody.style.minHeight = `${PROVIDERS.length + 5}lh`;
    itemsBody.style.minHeight = `${PROVIDERS.length + 7}lh`;

    for (const toggle of toggles)
    {
        toggle.addEventListener('click', () =>
        {
            const on = toggle.getAttribute('aria-pressed') === 'true';
            // The page keeps one provider other than the passkey on, as AuthStack does: a person signs in
            // that way first, which proves their address, then adds a passkey.
            const others = toggles.filter((t) => t.dataset.provider !== 'passkey' && t.getAttribute('aria-pressed') === 'true');
            if (on && toggle.dataset.provider !== 'passkey' && others.length === 1) return;
            toggle.setAttribute('aria-pressed', String(!on));
            draw();
        });
    }

    // The sign-in page with every provider on, drawn out of sight and frozen, holds the stage at its height
    // at any width. Then the chosen providers are drawn over it.
    const everything = signInFor(entriesFor(PROVIDERS));
    ghost.replaceChildren(everything);
    settled(everything)
        .then(() => ghost.replaceChildren(...[...everything.childNodes].map(freeze)))
        .catch(() => ghost.replaceChildren())
        .finally(draw);
}
