// @ts-check
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';
import { rm } from 'node:fs/promises';

// Pages réservées à l'usage local : jamais publiées ni listées dans le sitemap.
const LOCAL_ONLY = ['/linkedin'];

/** Retire les pages locales du site généré (dist/).
 * @type {import('astro').AstroIntegration} */
const removeLocalPages = {
    name: 'remove-local-pages',
    hooks: {
        'astro:build:done': async ({ dir }) => {
            for (const page of LOCAL_ONLY) {
                await rm(new URL(`.${page}`, dir), { recursive: true, force: true });
            }
        },
    },
};

// https://astro.build/config
export default defineConfig({
    site: 'https://port-folio-emmanuel.vercel.app/',
    integrations: [
        tailwind(),
        sitemap({
            filter: (page) => !LOCAL_ONLY.some((p) => new URL(page).pathname.startsWith(p)),
        }),
        removeLocalPages,
    ],
});
