import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const productos = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/productos' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    categoria: z.enum([
      'traje-estructural',
      'traje-forestal',
      'traje-aproximacion',
      'botas',
      'guantes',
      'cascos',
      'equipo-scba',
      'accesorios',
    ]),
    marca: z.string().optional(),
    modelo: z.string().optional(),
    certificaciones: z.array(z.string()).default([]),
    imagen: z.string().optional(),
    imagenAlt: z.string().optional(),
    destacado: z.boolean().default(false),
    orden: z.number().default(99),
    draft: z.boolean().default(false),
  }),
});

// ============================================================
// BLOG — un .md por artículo. El frontmatter respeta la misma
// disciplina que FAMILIAS: title editorial (H1) separado del
// seoTitle, tripleta de keywords explícita y panel del hero
// (lead + descRight) para que el artículo entre con el MISMO
// hero canónico que la home, /trajes/ y las fichas L3.
// ============================================================
const articulos = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/articulos' }),
  schema: z.object({
    // --- editorial ---
    title: z.string(),                       // H1 único de la página
    titleAccent: z.string().optional(),      // parte resaltada del H1
    eyebrow: z.string().optional(),
    lead: z.string(),                        // subtítulo bajo el H1
    descRight: z.array(z.string()).min(1),   // panel derecho del hero
    meta: z.array(z.string()).default([]),   // datos duros del hero
    resumen: z.string(),                     // texto de la tarjeta en el índice
    ancla: z.string().optional(),             // etiqueta breve del CTA de la tarjeta

    relatedServices: z.array(z.object({ href: z.string().regex(/^\/[a-z0-9/-]+\/$/), label: z.string().min(1) }).strict()).min(1),

    // --- taxonomía ---
    categoria: z.enum([
      'especificacion',
      'normas',
      'comparativas',
      'mantenimiento',
      'licitacion',
      'herramientas-rescate',
      'equipo',
    ]),
    familia: z
      .enum([
        'estructural', 'brigadista', 'forestal', 'aproximacion', 'entrada', 'extricacion', 'hazmat',
      ])
      .optional(),                           // familia de traje relacionada
    productos: z.array(z.string().regex(/^\/[a-z0-9\-\/]*\/$/)).default([]), // rutas del catálogo tratadas

    // --- fechas y autoría ---
    fecha: z.coerce.date(),
    actualizado: z.coerce.date().optional(),
    autor: z.string().default('Equipo técnico LORICA'),

    // --- SEO (regla de las 3 keywords) ---
    seoTitle: z.string(),
    description: z.string(),
    keywords: z.array(z.string()).length(3),

    // --- media y estado ---
    imagen: z.string().optional(),
    imagenAlt: z.string().optional(),
    destacado: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

const legal = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/legal' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    actualizado: z.coerce.date(),
  }).strict(),
});

// ============================================================
// CATEGORÍAS (L2) y HUBS DE SECCIÓN (L3) — un .md por hub (/trajes/, /cascos/, …).
// Mismo esquema y misma plantilla (CategoriaL2); en L3 el .md se llama como la sección.
// Frontmatter = textos de la página (metas, hero, dúos de sección,
// tablas, FAQ, CTA); cuerpo Markdown = guía «Cómo elegir» con H3/H4.
// La plantilla toma los datos del catálogo (familias, modelos) de
// sus fuentes; aquí solo vive el texto editorial. Esquema estricto:
// una clave desconocida rompe el build.
// ============================================================
const ruta = z.string().regex(/^\/[a-z0-9\-\/]*\/$/);
const duoSeccion = z.object({
  eyebrow: z.string(),
  titulo: z.string(),                        // H2 de la sección
  duo: z.array(z.string().min(120)).length(2),
}).strict();
const enlace = z.object({ label: z.string(), href: ruta }).strict();
const wa = z.object({ label: z.string(), mensaje: z.string().min(20) }).strict();
const tabla = {
  titulo: z.string(),                        // H3 sobre la tabla
  caption: z.string(),                       // <caption> accesible
  nota: z.string(),
};

const claves = ['tipos', 'elegir', 'modulos', 'modelos', 'comparar', 'faq', 'guias'] as const;
// «modelos» es opcional: hay hubs L3 sin modelos publicados (kits, rescate, mangueras).
const porClave = <T extends z.ZodTypeAny>(t: T) =>
  z.object({ ...Object.fromEntries(claves.map((k) => [k, t])), modelos: t.optional() } as Record<Exclude<(typeof claves)[number], 'modelos'>, T> & { modelos: z.ZodOptional<T> }).strict();
const tarjeta = z.object({
  titulo: z.string(),
  desc: z.string().min(60),
  href: ruta,
  cta: z.string(),
  img: z.string().startsWith('/images/'),
  alt: z.string().min(10),
  subs: z.array(enlace).min(2).max(4),
}).strict();
const imagen = z.object({ src: z.string().startsWith('/images/'), alt: z.string().min(10) }).strict();

const categorias = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/categorias' }),
  schema: z.object({
    ruta,
    crumb: z.string(),
    seo: z.object({
      title: z.string().max(60),
      description: z.string().min(110).max(160),
      keywords: z.array(z.string()).length(3),
    }).strict(),
    hero: z.object({
      eyebrow: z.string(),
      h1: z.string(),
      h1Accent: z.string().optional(),
      lead: z.string(),
      descRight: z.array(z.string()).length(2),
      meta: z.array(z.string()).max(4).default([]),
    }).strict(),
    menu: porClave(z.string()),              // etiquetas de la franja de secciones
    secciones: porClave(duoSeccion).extend({ otras: duoSeccion.optional() }).strict(),  // + «otras» (familias hermanas, L3 de trajes)
    conjunto: z.object({
      titulo: z.string(),
      intro: z.string(),
      items: z.array(enlace).min(4),
      dato: z.string().optional(),
      cta: enlace,
      wa,
    }).strict(),
    // Módulos «a fondo» (spotlight H3). Los campos opcionales se omiten cuando la
    // plantilla los toma del catálogo (p. ej. FAMILIAS en /trajes/).
    modulos: z.array(z.object({
      slug: z.string(),
      eyebrow: z.string().optional(),
      titulo: z.string().optional(),
      parrafo: z.string().min(200).optional(),
      imagenes: z.array(imagen).length(3).optional(),
      cta: enlace.optional(),
      wa: wa.optional(),
      leyendas: z.array(z.string()).length(3),
      puntos: z.array(z.object({ titulo: z.string(), texto: z.string() }).strict()).length(4),
    }).strict()).min(1),
    fotoBanda: z.object({
      src: z.string(),
      alt: z.string().min(10),
      width: z.number(),
      height: z.number(),
      caption: z.string(),
    }).strict(),
    comparativaTipos: z.object({
      ...tabla,
      columnas: z.array(z.string()).min(3),
      filas: z.array(z.array(z.string()).min(3)).min(2),
      enlaces: z.array(ruta).optional(),     // href de la 1.ª celda de cada fila
    }).strict().refine((t) => !t.enlaces || t.enlaces.length === t.filas.length, 'enlaces debe tener una ruta por fila'),
    comparativaModelos: z.object({ ...tabla, columnas: z.array(z.string()).min(3), wa }).strict().optional(),  // sin modelos, se omite
    faqs: z.array(z.object({ q: z.string(), a: z.string().min(120) }).strict()).min(6),
    contacto: z.object({ asunto: z.string(), boton: z.string() }).strict(),
    cotizar: z.object({
      titulo: z.string(),
      boton: z.string(),
      mensaje: z.string().min(20),
      datos: z.array(z.string()).length(4).optional(),  // lista «Para cotizar más rápido, envíanos»
      menu: z.string().max(28).optional(),  // botón de la franja de secciones (con palabra clave)
    }).strict(),
    ogImagen: z.string().regex(/^\/images\/og\/[a-z0-9-]+\.jpg$/).optional(),  // 1200×630 JPEG
    blogCategoria: z.string().optional(),    // guías: categoría del blog; si falta, guiasParaRuta(ruta)
    // Cards propias de #tipos cuando la L2 no agrupa categorías del catálogo (p. ej. marcas).
    tarjetas: z.array(tarjeta).min(2).optional(),
    // L3: cards de cierre tras las de tipo, para completar la fila (4 u 6 cards, sin huérfanas).
    tarjetasExtra: z.array(tarjeta).min(1).max(3).optional(),
    // Selección para la retícula de #modelos (ids de MODELOS); la tabla lista todos.
    modelosDestacados: z.array(z.string()).min(4).optional(),
    // Guías fijas del bloque #guias (slugs del blog); tienen prioridad sobre blogCategoria.
    guiasDestacadas: z.array(z.string()).length(4).optional(),
  }).strict(),
});

export const collections = { productos, articulos, legal, categorias };
