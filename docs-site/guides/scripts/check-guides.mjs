// Checks what each guide page says in search results before the guides build: the browser tab's title at most 60
// characters, as the docs' pages, and a description of 120 to 160. The tab's title is the `head` title when the page
// sets one, else its `title`. Run by `npm run build:guides`; exits 1 and lists the pages that fail.

import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_TITLE = 60;
const DESCRIPTION = { min: 120, max: 160 };
const root = fileURLToPath(new URL('../src/content/docs/', import.meta.url));

/** @param {string} dir */
function pages(dir)
{
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) return pages(path);
        return /\.mdx?$/.test(entry.name) ? [path] : [];
    });
}

/** @param {string | undefined} value */
function unquote(value)
{
    const text = (value ?? '').trim();
    return /^(["']).*\1$/.test(text) ? text.slice(1, -1) : text;
}

/** @param {string} source */
function frontMatter(source)
{
    const block = /^---\n([\s\S]*?)\n---/.exec(source)?.[1] ?? '';
    const field = (name) => new RegExp(`^${name}:\\s*(.+)$`, 'm').exec(block)?.[1];
    const headTitle = /-\s*tag:\s*title\s*\n\s*content:\s*(.+)/.exec(block)?.[1];
    return { title: unquote(headTitle ?? field('title')), description: unquote(field('description')) };
}

const failures = pages(root).flatMap((path) =>
{
    const { title, description } = frontMatter(readFileSync(path, 'utf8'));
    const name = relative(root, path);
    const found = [];
    if (!title) found.push(`${name}: no title`);
    else if (title.length > MAX_TITLE) found.push(`${name}: the title is ${title.length} characters, over ${MAX_TITLE}`);
    if (description.length < DESCRIPTION.min || description.length > DESCRIPTION.max)
    {
        found.push(`${name}: the description is ${description.length} characters, not ${DESCRIPTION.min} to ${DESCRIPTION.max}`);
    }
    return found;
});

if (failures.length > 0)
{
    process.stderr.write(`${failures.join('\n')}\n`);
    process.exit(1);
}
