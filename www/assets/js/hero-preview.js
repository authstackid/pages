// The sign-in preview in the home page's hero: the real <authstack-sign-in>, from the UI package's
// UMD bundle (authstack-ui.umd.js), configured here and drawn inert.
//
// The component asks its backend for the licence state when it mounts, and asks to refresh a session.
// There is no backend behind a marketing page, so the requests under PREVIEW_BASE are answered here,
// carrying the header a licensed backend sets, and nothing leaves the page. Every other request goes
// where it was going. A click does nothing: the container is inert, and a capture-phase handler covers
// a browser that does not know `inert`.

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

const host = document.querySelector('[data-hero-preview]');

if (host && window.AuthStack)
{
    // Keep these providers in step with the ones in the snippet beside the preview (index.html).
    window.AuthStack.configure({
        baseUrl: PREVIEW_BASE,
        mode: 'mpa',
        redirects: { signedIn: '/', register: '/', registered: '/' },
        signInItems: [
            { id: 'google', label: 'Sign in with Google' },
            { id: 'github', label: 'Sign in with GitHub' },
        ],
    });

    // Created after configure(): the component reads its configuration as it mounts.
    const signIn = document.createElement('authstack-sign-in');
    signIn.setAttribute('no-redirect', '');
    signIn.className = 'rl-column rl-gap-m';
    host.append(signIn);

    host.addEventListener('click', (event) =>
    {
        event.preventDefault();
        event.stopPropagation();
    }, true);
}
