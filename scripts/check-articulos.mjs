// ============================================================================
// check-articulos.mjs — Gate del ESTÁNDAR EDITORIAL del blog (regla CON-07).
// ----------------------------------------------------------------------------
// Revisa los .mdx de src/content/articulos (la fuente, no el HTML) y falla si un
// artículo no llega al estándar de la plantilla. QUÉ se mide y POR QUÉ vive en
// scripts/lib/con07.mjs, que es la misma medición que usa el auditor de la flota
// (scripts/auditar-blog-flota.mjs): el gate y la auditoría no pueden discrepar
// sobre el mismo archivo.
// ============================================================================
import fs from 'node:fs';
import path from 'node:path';
import { analizarArticulo, medidaLectura, partir, PERFILES } from './lib/con07.mjs';

const DIR = 'src/content/articulos';

if (!fs.existsSync(DIR)) {
  console.log('✓ check-articulos — el sitio no tiene colección de artículos.');
  process.exit(0);
}

const archivos = fs.readdirSync(DIR).filter((f) => f.endsWith('.mdx') || f.endsWith('.md'));
const fuentes = archivos.map((f) => fs.readFileSync(path.join(DIR, f), 'utf8'));
// Este sitio guarda las preguntas en el CUERPO, bajo «## Preguntas frecuentes»
// (las lee src/lib/blog.ts → faqsDePost), no en el frontmatter. Y su esquema
// llama `imagen` y `fecha` a lo que la plantilla llama heroImage y pubDate.
const CLAVES_SITIO = ['title:', 'description:', 'imagen:', 'fecha:'];
const sinSeccionFaq = (raw) => raw.replace(/^## Preguntas frecuentes[^\n]*\n[\s\S]*?(?=^## |(?![\s\S]))/m, '');

const preguntasEnCuerpo = (cuerpo) => {
  const m = cuerpo.match(/^## Preguntas frecuentes[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m);
  return m ? [...m[1].matchAll(/^\*\*(¿[^\n]+?)\*\*/gm)].length : 0;
};

const fallos = [];
let revisados = 0;

archivos.forEach((f, i) => {
  const partes = partir(fuentes[i]);
  const { borrador, problemas } = analizarArticulo(sinSeccionFaq(fuentes[i]), {
    ...PERFILES.gate,
    clavesFrontmatter: CLAVES_SITIO,
    // Las preguntas no están en el frontmatter: se cuentan en el cuerpo y se
    // retira el aviso que el módulo compartido emite por no encontrarlas.
    claveFaq: 'question',
  });
  const faqsCuerpo = partes ? preguntasEnCuerpo(partes.cuerpo) : 0;
  const sinAviso = (problemas ?? []).filter((x) => !/preguntas en faqs/.test(x));
  // CON-07 pide 4 preguntas AL ARTÍCULO. El mínimo de 8 es de CNV-07 y es de
  // la PÁGINA: el módulo completa las del cuerpo con las generales del sitio,
  // así que exigir 8 aquí medía la regla equivocada.
  if (faqsCuerpo < 4) sinAviso.push(`${faqsCuerpo} preguntas en «## Preguntas frecuentes» (mínimo 4)`);
  if (borrador) return;
  revisados++;
  if (sinAviso.length) fallos.push(`  ${f} — ${sinAviso.join('; ')}`);
});

// Medida de lectura: el CSS global debe acotar el texto corrido (WCAG 2.2 SC 1.4.8).
// Vive en `.prosa--medida` (DIS-23) y se acepta envuelta en min()/clamp().
const css = fs.existsSync('src/styles/typography.css') ? fs.readFileSync('src/styles/typography.css', 'utf8') : '';
const medida = medidaLectura(css, PERFILES.gate);
if (medida.problema) fallos.push(`  src/styles/typography.css — ${medida.problema}`);

if (fallos.length) {
  // `process.exit` corta la escritura pendiente cuando la salida va a una
  // tubería: el informe aparecía recortado y el conteo real quedaba oculto.
  // Con `exitCode` el proceso termina solo, ya vaciada la salida.
  console.error(`✗ check-articulos — ${fallos.length} problema(s) en ${revisados} artículos (regla CON-07):\n${fallos.join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`✓ check-articulos — ${revisados} artículos: palabras clave resaltadas, estructura completa, imágenes con alt y medida de lectura dentro de WCAG.`);
}
