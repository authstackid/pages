// The AuthStack docs as a Starlight site, served at authstack.id/docs. The pages are written in
// src/content/docs; see README.md.

import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { visitCounterHead } from './visit-counter.mjs';

export default defineConfig({
    site: 'https://authstack.id',
    base: '/docs',
    integrations: [
        starlight({
            title: 'AuthStack Docs',
            description: 'Guides and reference for AuthStack: sign-in for ASP.NET Core backends and web frontends, set up by configuration.',
            favicon: '/favicon.ico',
            head: visitCounterHead(),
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
                        { slug: 'start/introduction', label: 'Introduction' },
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
                        { slug: 'backend/configuration', label: 'Configuration reference' },
                        { slug: 'backend/protect-api', label: 'Protecting your API' },
                        {
                            label: 'Storage',
                            items: [
                                { slug: 'backend/storage', label: 'Choosing a store' },
                                { slug: 'backend/storage/dynamodb', label: 'DynamoDB' },
                                { slug: 'backend/storage/ef-core', label: 'EF Core' },
                                { slug: 'backend/storage/redis', label: 'Redis' },
                                { slug: 'backend/storage/custom', label: 'Your own store' },
                            ],
                        },
                        { slug: 'backend/hooks', label: 'Hooks and the lock' },
                        { slug: 'backend/email', label: 'Email' },
                        { slug: 'backend/admin', label: 'Admin area' },
                    ],
                },
                {
                    label: 'Frontend',
                    items: [
                        { slug: 'frontend/setup', label: 'Setup' },
                        { slug: 'frontend/frameworks', label: 'React, Vue and Angular' },
                        { slug: 'frontend/components', label: 'Components' },
                        { slug: 'frontend/routing', label: 'Routing and redirects' },
                        { slug: 'frontend/styling', label: 'Styling' },
                        { slug: 'frontend/wording', label: 'Wording' },
                        { slug: 'frontend/auth-manager', label: 'authManager' },
                        { slug: 'frontend/script-tag', label: 'Without a bundler' },
                    ],
                },
                { slug: 'providers', label: 'Providers' },
                { slug: 'saml', label: 'SAML single sign-on' },
                {
                    label: 'Passkeys',
                    items: [
                        { slug: 'passkeys/sign-in', label: 'Passkey sign-in' },
                        { slug: 'passkeys/manage', label: 'Manage passkeys' },
                        { slug: 'frontend/prf', label: 'Unlock with a passkey' },
                    ],
                },
                {
                    label: 'Going live',
                    items: [
                        { slug: 'backend/hosting', label: 'Origins, proxies and path bases' },
                        { slug: 'backend/production', label: 'Going to production' },
                    ],
                },
                {
                    label: 'Reference',
                    items: [
                        { slug: 'backend/endpoints', label: 'Endpoints' },
                        { slug: 'backend/errors', label: 'HTTP error codes' },
                        { slug: 'frontend/errors', label: 'JavaScript errors' },
                        { slug: 'frontend/reference', label: 'Exports' },
                        { slug: 'backend/limits', label: 'Limits and lifetimes' },
                    ],
                },
                { slug: 'license', label: 'License' },
            ],
        }),
    ],
});
