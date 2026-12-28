import { fechaDeRuta } from './scripts/lib/fechas-sitemap.mjs';
import { unified } from '@astrojs/markdown-remark';
import rehypeTablas from './src/lib/rehype-tablas.mjs';
import remarkSinFaq from './src/lib/remark-sin-faq.mjs';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// ── lastmod del sitemap ──────────────────────────────────────────────────────
// Mapa /blog/<slug>/ → fecha declarada en el frontmatter del artículo. Se
// construye una vez por build. Mejor omitir lastmod que mentir con la fecha del
// build, así que una URL sin fecha declarada se queda sin lastmod.
const DIR_ARTICULOS = join(process.cwd(), 'src/content/articulos');
const fechaPorRuta = new Map();
for (const archivo of readdirSync(DIR_ARTICULOS)) {
  if (!/\.(md|mdx)$/.test(archivo)) continue;
  const fm = readFileSync(join(DIR_ARTICULOS, archivo), 'utf8').split(/^---\s*$/m)[1] ?? '';
  const slug = fm.match(/^slug:\s*['"]?([^'"\n]+)['"]?\s*$/m)?.[1]?.trim() || archivo.replace(/\.(md|mdx)$/, '');
  const fecha = fm.match(/^fecha:\s*['"]?([0-9]{4}-[0-9]{2}-[0-9]{2})/m)?.[1];
  if (fecha) fechaPorRuta.set(`/blog/${slug}/`, new Date(fecha));
}
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import rehypeExternalLinks from 'rehype-external-links';
import cspHashes from './integrations/csp-hashes.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://trajesbomberos.com',
  trailingSlash: 'always',
  // cspHashes va al final: corre sobre el HTML ya escrito en dist/.
  integrations: [
    mdx(),
    sitemap({
      serialize(item) {
        const ruta = new URL(item.url).pathname;
        const fecha = fechaPorRuta.get(ruta) ?? fechaDeRuta(ruta);
        if (fecha) item.lastmod = fecha.toISOString();
        return item;
      },
    }),
    cspHashes(),
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkSinFaq],
      rehypePlugins: [
        rehypeTablas,
        [rehypeExternalLinks, { target: '_blank', rel: ['noopener', 'external'] }],
      ],
    }),
  },
  vite: { build: { assetsInlineLimit: (file) => file.endsWith('.js') ? false : undefined } },
  build: {
    format: 'directory',
    inlineStylesheets: 'never',
  },
});
