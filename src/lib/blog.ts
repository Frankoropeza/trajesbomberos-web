// ============================================================
// BLOG — helpers de la colección. Toda página del blog lee de
// aquí: nada de getCollection suelto en las páginas, para que
// el orden, el filtro de borradores y las URLs se definan en
// un solo lugar (misma disciplina que familias.ts).
// ============================================================
import { getCollection, type CollectionEntry } from 'astro:content';
import { BLOG_CATEGORIES, blogCategoria } from '@config/site';

export type Post = CollectionEntry<'articulos'>;

/** Todos los artículos publicados, del más reciente al más viejo. */
// COD-08: el trabajo por URL se hace una vez. getPosts() lo llaman el molde del
// artículo, el ranking de relacionadas y la barra, así que sin memoizar la
// colección se recorría y ordenaba en cada uno de los renders.
let _posts: Promise<Post[]> | null = null;

export async function getPosts(): Promise<Post[]> {
  if (!_posts) {
    _posts = getCollection('articulos', ({ data }) => !data.draft).then((posts) =>
      posts.sort((a, b) => b.data.fecha.valueOf() - a.data.fecha.valueOf()),
    );
  }
  return _posts;
}

/** Artículos de una categoría, ya ordenados. */
export async function getPostsByCategoria(slug: string): Promise<Post[]> {
  const posts = await getPosts();
  return posts.filter((p) => p.data.categoria === slug);
}

/** URL canónica de un artículo. Nunca se escribe a mano. */
export function postUrl(post: Post): string {
  return `/blog/${post.id}/`;
}

export function categoriaUrl(slug: string): string {
  return `/blog/categoria/${slug}/`;
}

/** Segmenta una colección ordenada sin duplicar el cálculo en las rutas. */
export function paginar<T>(posts: readonly T[], n: number, porPagina = 9) {
  const totalPaginas = Math.max(1, Math.ceil(posts.length / porPagina));
  const pagina = Math.min(Math.max(1, n), totalPaginas);
  const inicio = (pagina - 1) * porPagina;
  return {
    pagina,
    porPagina,
    total: posts.length,
    totalPaginas,
    posts: posts.slice(inicio, inicio + porPagina),
  };
}

/** La primera página vive en la URL base; las demás bajo /pagina/N/. */
export function paginaUrl(base: string, n: number): string {
  const raiz = base.endsWith('/') ? base : `${base}/`;
  return n <= 1 ? raiz : `${raiz}pagina/${n}/`;
}

/** Añade el sufijo editorial sin incumplir el límite del title. */
export function seoPagina(title: string, description: string, n: number) {
  if (n <= 1) return { title, description };
  const sufijo = ` · página ${n}`;
  const preferido = title.split(/[|:]/)[0]?.trim() || title;
  const base = preferido.slice(0, Math.max(0, 60 - sufijo.length)).trimEnd();
  const descripcionSufijo = ` · página ${n}`;
  const descripcionBase = description.slice(0, Math.max(0, 160 - descripcionSufijo.length)).trimEnd();
  return { title: `${base}${sufijo}`, description: `${descripcionBase}${descripcionSufijo}` };
}

export function categoriaNombre(slug: string): string {
  return blogCategoria(slug)?.nombre ?? slug;
}

/**
 * Artículos para una familia de traje. Primero los que hablan de
 * esa familia; si no alcanzan, se completa con los más recientes
 * para que el bloque nunca quede a medias.
 */
export async function getPostsByFamilia(familia: string | undefined, limit = 3): Promise<Post[]> {
  const posts = await getPosts();
  if (!familia) return posts.slice(0, limit);
  const propios = posts.filter((p) => p.data.familia === familia);
  const resto = posts.filter((p) => p.data.familia !== familia);
  // Relleno rotado por familia: sin esto, las familias sin artículos
  // propios mostraban siempre los mismos tres más recientes y algunos
  // artículos (licitación, vida útil) casi no recibían enlaces.
  const off = resto.length ? [...familia].reduce((n, ch) => n + ch.charCodeAt(0), 0) % resto.length : 0;
  const rotado = [...resto.slice(off), ...resto.slice(0, off)];
  return [...propios, ...rotado].slice(0, limit);
}

/**
 * Guías relacionadas con una ruta comercial, ordenadas por coincidencia exacta,
 * jerarquía de ruta y familia de traje; completa con las publicaciones recientes.
 */
export async function guiasParaRuta(ruta: string, limite = 4): Promise<Post[]> {
  const posts = await getPosts();
  const rutaNormalizada = ruta.endsWith('/') ? ruta : `${ruta}/`;
  const familia = rutaNormalizada.match(/^\/trajes\/([^/]+)\//)?.[1];
  const puntaje = (post: Post) => {
    const productos = post.data.productos;
    const exacta = productos.includes(rutaNormalizada);
    const relacionada = productos.some((producto) =>
      producto !== rutaNormalizada &&
      (rutaNormalizada.startsWith(producto) || producto.startsWith(rutaNormalizada))
    );
    return (exacta ? 3 : 0) + (relacionada ? 2 : 0) +
      (familia && post.data.familia === familia ? 1 : 0);
  };
  const ordenadas = posts
    .map((post, indice) => ({ post, indice, puntaje: puntaje(post) }))
    .filter((item) => item.puntaje > 0)
    .sort((a, b) => b.puntaje - a.puntaje || a.indice - b.indice)
    .map((item) => item.post);
  const relleno = posts.filter((post) => !ordenadas.includes(post));
  return [...ordenadas, ...relleno].slice(0, limite);
}

/** Conteo por categoría, para el sidebar y el índice. */
export async function categoriasConConteo() {
  const posts = await getPosts();
  return BLOG_CATEGORIES.map((c) => ({
    ...c,
    total: posts.filter((p) => p.data.categoria === c.slug).length,
  }));
}

/** Fecha larga en español de México: "14 de julio de 2026". */
export function formatFecha(d: Date): string {
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}

/** Fecha corta para las tarjetas: "14 jul 2026". */
export function formatFechaCorta(d: Date): string {
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d).replace('.', '');
}

/** ISO sin hora, para datetime y JSON-LD. */
export function isoFecha(d: Date): string {
  return d.toISOString().split('T')[0];
}

export function wordCount(body = ''): number {
  return body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`\-|]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
}

/** Lectura estimada a 200 palabras por minuto, mínimo 1. */
export function readingTime(body = ''): number {
  return Math.max(1, Math.round(wordCount(body) / 200));
}

/**
 * Relacionados: primero misma familia de traje, luego misma
 * categoría, y si falta, se rellena con los más recientes.
 */
export async function relatedPosts(current: Post, limit = 3): Promise<Post[]> {
  const posts = (await getPosts()).filter((p) => p.id !== current.id);
  const score = (p: Post) =>
    (p.data.familia && p.data.familia === current.data.familia ? 2 : 0) +
    (p.data.categoria === current.data.categoria ? 1 : 0);
  return posts
    .map((p) => ({ p, s: score(p) }))
    .sort((a, b) => b.s - a.s || b.p.data.fecha.valueOf() - a.p.data.fecha.valueOf())
    .slice(0, limit)
    .map((x) => x.p);
}

// FAQ del artículo (AEO ZeroRank, 2026-09-29): se extrae de la sección
// «## Preguntas frecuentes» del Markdown, con el formato del blog
// «**¿Pregunta?** Respuesta.». El texto del JSON-LD queda idéntico al
// visible: se quitan marcas de Markdown y se aplican las mismas
// comillas tipográficas que SmartyPants pone en el HTML.
const sinMarkdown = (t: string) =>
  t
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(^|[\s(])[*_]([^*_]+)[*_]/g, '$1$2')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
const tipografia = (t: string) =>
  t
    .replace(/---/g, '—')
    .replace(/--/g, '–')
    .replace(/\.\.\./g, '…')
    .replace(/(^|[\s(\[—–-])"/g, '$1“')
    .replace(/"/g, '”')
    .replace(/(^|[\s(\[—–-])'/g, '$1‘')
    .replace(/'/g, '’');

export function faqsDePost(body = ''): { q: string; a: string }[] {
  const m = body.match(/^## Preguntas frecuentes[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m);
  if (!m) return [];
  return [...m[1].matchAll(/^\*\*(¿[^\n]+?)\*\*[ \t]+([^\n]+)$/gm)].map(([, q, a]) => ({
    q: tipografia(sinMarkdown(q)),
    a: tipografia(sinMarkdown(a)),
  }));
}

/**
 * El cuerpo del artículo SIN su sección «## Preguntas frecuentes».
 * Las preguntas se publican una sola vez, en el módulo con formulario
 * (CNV-07); dejarlas también en el cuerpo las duplicaba en la página y en el
 * FAQPage. La fuente sigue siendo el Markdown: no hay que mover nada a mano.
 */
export function sinSeccionFaq(body = ''): string {
  return body.replace(/^## Preguntas frecuentes[^\n]*\n[\s\S]*?(?=^## |(?![\s\S]))/m, '');
}
