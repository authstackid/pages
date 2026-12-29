// The AuthStack guides as a Starlight site, served at authstack.id/guides. The docs (the folder above) are the
// reference, laid out by feature; a guide is laid out by question or goal, so it is a site of its own, with the docs'
// header, theme and styles. It lives in the docs site's folder to share its one install of Astro and Starlight: a second
// install would load Starlight twice for the components it takes from the docs. See README.md, *Guides*.

import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { visitCounterHead } from '../visit-counter.mjs';

export default defineConfig({
    site: 'https://authstack.id',
    base: '/guides',
    integrations: [
        starlight({
            title: 'AuthStack Guides',
            description: 'Guides to signing people in: how OAuth, OIDC, SAML, magic links and passkeys work, and what each takes.',
            favicon: '/favicon.ico',
            head: visitCounterHead(),
            components: {
                Header: '../src/components/header.astro',
                PageFrame: '../src/components/page-frame.astro',
                SiteTitle: '../src/components/site-title.astro',
                ThemeProvider: '../src/components/theme-provider.astro',
                ThemeSelect: '../src/components/theme-toggle.astro',
            },
            customCss: ['../src/styles/docs.css', './src/styles/guides.css'],
            // A reader comes to a guide by a link, from a search or from the docs, and a guide's pages link to each other,
            // so there is no sidebar: src/route-data.ts hides it. With no sidebar there is no order of pages, so no
            // previous and next links either.
            routeMiddleware: './src/route-data.ts',
            sidebar: [],
            pagination: false,
        }),
    ],
    // The header, theme and styles are the docs site's, one folder up, and the styles import www's brand.css.
    vite: { server: { fs: { allow: ['../..'] } } },
});
