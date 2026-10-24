// The AuthStack docs as a Starlight site, served at authstack.id/docs. The pages are written in
// src/content/docs; see README.md.

import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
    site: 'https://authstack.id',
    base: '/docs',
    integrations: [
        starlight({
            title: 'AuthStack Docs',
            description: 'Guides and reference for AuthStack: sign-in for ASP.NET Core backends and web frontends, set up by configuration.',
            favicon: '/favicon.ico',
            components: {
                Header: './src/components/header.astro',
                PageFrame: './src/components/page-frame.astro',
                SiteTitle: './src/components/site-title.astro',
                ThemeProvider: './src/components/theme-provider.astro',
                ThemeSelect: './src/components/theme-toggle.astro',
            },
            customCss: ['./src/styles/docs.css'],
            sidebar: [
                {
                    label: 'Getting Started',
                    items: [
                        { slug: 'index', label: 'Overview' },
                        { slug: 'start/quick-start', label: 'Quick start' },
                    ],
                },
                {
                    label: 'Concepts',
                    items: [{ slug: 'concepts/auth-flow', label: 'Auth flow' }],
                },
                {
                    label: 'Backend (.NET)',
                    items: [{ slug: 'backend/setup', label: 'Setup' }],
                },
                {
                    label: 'Frontend',
                    items: [
                        { slug: 'frontend/setup', label: 'Setup' },
                        { slug: 'frontend/components', label: 'Components' },
                        { slug: 'frontend/prf', label: 'Unlock with a passkey' },
                    ],
                },
                { slug: 'providers', label: 'Providers' },
            ],
        }),
    ],
});
