// The OpenPanel visit counter in the head of the docs and the guides, which both take it from here. It is added only
// when the build has a client id: the OPENPANEL_CLIENT_ID repository variable in CI. The same files go to
// pre.authstack.id and authstack.id, so www/assets/js/analytics.js counts visits to authstack.id only. The static pages
// load the same file (.github/assemble-site.sh).

/**
 * The Starlight `head` entries that load the visit counter: none when the build has no client id.
 *
 * @returns {import('@astrojs/starlight/types').StarlightUserConfig['head']} the entries for Starlight's `head` option.
 */
export function visitCounterHead()
{
    const clientId = process.env.OPENPANEL_CLIENT_ID;
    if (!clientId) return [];

    return [
        {
            tag: 'script',
            attrs: {
                defer: true,
                src: '/assets/js/analytics.js',
                'data-client-id': clientId,
            },
        },
    ];
}
