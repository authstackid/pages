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
                    items: [
                        { slug: 'concepts/auth-flow', label: 'Auth flow' },
                        { slug: 'concepts/security', label: 'Security' },
                    ],
                },
                {
                    label: 'Backend (.NET)',
                    items: [
                        { slug: 'backend/setup', label: 'Setup' },
                        { slug: 'backend/storage', label: 'Storage' },
                        { slug: 'backend/hooks', label: 'Hooks and the lock' },
                        { slug: 'backend/email', label: 'Email' },
                        { slug: 'backend/admin', label: 'Admin area' },
                        { slug: 'backend/endpoints', label: 'Endpoints' },
                    ],
                },
                {
                    label: 'Frontend',
                    items: [
                        { slug: 'frontend/setup', label: 'Setup' },
                        { slug: 'frontend/components', label: 'Components' },
                        { slug: 'frontend/auth-manager', label: 'authManager' },
                    ],
                },
                { slug: 'providers', label: 'Providers' },
                {
                    label: 'Passkeys',
                    items: [
                        { slug: 'passkeys/sign-in', label: 'Passkey sign-in' },
                        { slug: 'passkeys/manage', label: 'Manage passkeys' },
                        { slug: 'frontend/prf', label: 'Unlock with a passkey' },
                    ],
                },
                {
                    label: 'Tools',
                    items: [{ slug: 'tools/cli', label: 'The CLI' }],
                },
                { slug: 'license', label: 'License' },
            ],
        }),
    ],
});
