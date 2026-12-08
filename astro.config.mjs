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
  trailingSlash: 'ignore',
  // cspHashes va al final: corre sobre el HTML ya escrito en dist/.
  integrations: [
    mdx(),
    sitemap({
      serialize(item) {
        const ruta = new URL(item.url).pathname;
        const fecha = fechaPorRuta.get(ruta);
        if (fecha) item.lastmod = fecha.toISOString();
        return item;
      },
    }),
    cspHashes(),
  ],
  markdown: {
    // CNV-07: las preguntas se publican una sola vez, en el módulo con
    // formulario; el plugin las quita del cuerpo.
    remarkPlugins: [remarkSinFaq],
    rehypePlugins: [
      // Fuentes citadas en el blog: se abren aparte y no reparten
      // autoridad (nofollow). Solo afecta enlaces externos.
      [rehypeExternalLinks, { target: '_blank', rel: ['nofollow', 'noopener'] }],
    ],
  },
  build: {
    format: 'directory',
    // CSS en línea en cada página (~55 KB sin comprimir). Medido el 2026-09-29
    // contra 'auto' (CSS externo con hash): 'always' gana en primera visita
    // (FCP 1.1 s vs 1.5 s móvil, Lighthouse 100 vs 99) porque GitHub Pages sirve
    // todo con max-age=600 y la hoja externa bloquea el render. Revisar solo si
    // el sitio migra a Cloudflare Pages (caché inmutable de /_astro/).
    inlineStylesheets: 'always',
  },
});
