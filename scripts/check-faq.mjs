// ============================================================================
// check-faq.mjs — Gate de la regla CNV-07 (preguntas frecuentes en TODAS las páginas).
// ----------------------------------------------------------------------------
// Recorre dist/**/*.html y exige en cada página pública:
//   1. exactamente UN módulo de preguntas (section[data-fwc-modulo], FAQWithContact:
//      preguntas | formulario de cotización);
//   2. ocho preguntas visibles y sólo las repeticiones publicadas en 95edd54;
//   3. un FAQPage en el JSON-LD cuyas preguntas están TODAS a la vista Y cuya
//      respuesta está contenida en la respuesta visible de esa misma pregunta
//      (comparar solo los nombres dejaba pasar un acceptedAnswer distinto del
//      texto en pantalla: contenido oculto para Google y para el visitante).
// Los HTML de redirección y las verificaciones de propiedad no son páginas de contenido.
// ============================================================================
import fs from 'node:fs';
import path from 'node:path';

const DIST = 'dist';
const MIN = 8;
const paginas = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { if (!['starter', '_astro', 'images', 'og'].includes(f)) walk(p); }
    else if (p.endsWith('.html')) paginas.push(p);
  }
})(DIST);

// `&lt;` y `&gt;` se decodifican también: el HTML visible escapa los marcadores de
// plantilla del copy («/servicios/&lt;id&gt;») y el JSON-LD los lleva en texto plano.
// Sin decodificarlos, dos textos idénticos parecerían distintos.
const entidades = (t) => t.replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
// texto() limpia HTML: quita etiquetas y DESPUÉS decodifica entidades.
const texto = (t) => entidades(t.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
// plano() normaliza un string que YA es texto plano (el del JSON-LD). Quita solo
// las etiquetas HTML que el copy puede traer (la lista de sanitizeInlineHtml en
// src/lib/html.ts) y NO toca lo que solo parece etiqueta: los marcadores del copy
// («/servicios/<id>») son contenido, y borrarlos inventaba una diferencia con el
// HTML visible, que los trae escapados como «&lt;id&gt;».
const ETIQUETAS_COPY = new Set(['strong', 'b', 'em', 'i', 'code', 'br', 'a', 'ul', 'ol', 'li', 'p']);
const plano = (t) => entidades(
  t.replace(/<(\/?)([a-z][a-z0-9]*)\b([^<>]*)>/gi, (raw, _c, tag) => (ETIQUETAS_COPY.has(tag.toLowerCase()) ? '' : raw)),
).replace(/\s+/g, ' ').trim();
const fallos = [];
// Sólo los pares normativos ya publicados por 95edd54, en sus rutas originales.
const normativas = JSON.parse(fs.readFileSync(new URL('./lib/faq-normativa-publicada.json', import.meta.url), 'utf8'));
const publicadas = JSON.parse(fs.readFileSync(new URL('./lib/faq-repeticiones-publicadas.json', import.meta.url), 'utf8'));
for (const { q, a, rutas } of normativas) {
  publicadas.preguntas[q] = rutas;
  publicadas.respuestas[a] = rutas;
}
const usos = { preguntas: new Map(), respuestas: new Map() };
const clave = valor => valor.normalize('NFC').toLocaleLowerCase('es-MX');
function registrar(tipo, valor, ruta) {
  const mapa = usos[tipo];
  const id = clave(valor);
  if (!mapa.has(id)) mapa.set(id, []);
  mapa.get(id).push({ valor, ruta });
}
const preguntasDistintas = new Set();
let revisadas = 0;
for (const p of paginas) {
  const rel = path.relative(DIST, p);
  const html = fs.readFileSync(p, 'utf8');
  if (/^google[a-f0-9]+\.html$/.test(rel) && html.trim() === `google-site-verification: ${rel}`) continue;
  if (/http-equiv="refresh"/i.test(html)) continue;
  revisadas++;
  const modulos = (html.match(/<section[^>]*\sdata-fwc-modulo[\s>]/g) || []).length;
  const modulo = (html.split(/<section[^>]*\sdata-fwc-modulo[\s>]/)[1] || '').split('</section>')[0];
  const visibles = [...modulo.matchAll(/class="faq__q[^"]*"[^>]*>([\s\S]*?)<\/(summary|button|span)>/g)].map((m) => texto(m[1]));
  // Pregunta → respuesta VISIBLE, para poder cotejar el par completo contra el
  // schema: comparar solo los nombres dejaba pasar un acceptedAnswer distinto del
  // texto en pantalla, que es exactamente lo que Google llama contenido oculto.
  const paresVisibles = [];
  const respuestaVisible = new Map();
  for (const it of modulo.matchAll(/<details[^>]*class="faq__item[^"]*"[\s\S]*?<\/details>/g)) {
    const q = it[0].match(/class="faq__q[^"]*"[^>]*>([\s\S]*?)<\/(summary|button|span)>/);
    const a = it[0].match(/class="faq__a[^"]*"[^>]*>([\s\S]*?)<\/div>/);
    if (q && a) {
      paresVisibles.push([texto(q[1]), texto(a[1])]);
      respuestaVisible.set(texto(q[1]), texto(a[1]));
    }
  }
  for (const [pregunta, respuesta] of respuestaVisible) {
    preguntasDistintas.add(pregunta);
    const excepcion = normativas.find(({ q, a }) => q === pregunta && a === respuesta);
    if (!excepcion?.rutas.includes(rel) && normativas.some(({ q, a }) => q === pregunta || a === respuesta)) {
      fallos.push(`Reutilización normativa fuera del par y ruta autorizados: ${rel}, ${pregunta}`);
    }
    registrar('preguntas', pregunta, rel);
    registrar('respuestas', respuesta, rel);
  }
  let esquemas = 0;
  const enSchema = [];
  const paresSchema = [];
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const j = JSON.parse(m[1]);
      for (const n of j['@graph'] || [j]) {
        if (n['@type'] !== 'FAQPage') continue;
        if (n.mainEntity.some(q => /<\/?[a-z][^>]*>/i.test(q.name + q.acceptedAnswer?.text))) fallos.push(`FAQPage con HTML en ${rel}`);
        esquemas++;
        enSchema.push(...n.mainEntity.map((q) => q.name.trim()));
        paresSchema.push(...n.mainEntity.map((q) => ({ q: q.name.trim(), a: plano(String(q.acceptedAnswer?.text ?? '')) })));
      }
    } catch { /* JSON-LD inválido: lo vigila check-seo */ }
  }
  const prob = [];
  if (modulos === 0) prob.push('sin módulo de preguntas');
  else if (modulos > 1) prob.push(`${modulos} módulos de preguntas`);
  if (modulos && !/<form\b[^>]*\bdata-lead-form\b/.test(modulo)) prob.push('sin formulario de cotización en el módulo');
  if (modulos && visibles.length < MIN) prob.push(`${visibles.length} preguntas (mínimo ${MIN})`);
  if (esquemas !== 1 || visibles.length < MIN || enSchema.length !== visibles.length || new Set(enSchema).size !== visibles.length || respuestaVisible.size !== visibles.length) prob.push('Se requieren al menos ocho pares distintos e idénticos y un FAQPage');
  if (!enSchema.length) prob.push('sin FAQPage en el JSON-LD');
  const ocultas = enSchema.filter((q) => !visibles.includes(q));
  if (ocultas.length) prob.push(`FAQPage con preguntas no visibles: «${ocultas[0]}»`);
  // El texto visible y el estructurado deben coincidir en el par completo.
  for (const [i, par] of paresSchema.entries()) {
    const [nombreVisible, vista] = paresVisibles[i] ?? [];
    if (nombreVisible !== par.q) prob.push('orden de preguntas distinto del FAQPage');
    if (vista === undefined) continue; // la pregunta ya se reportó como no visible
    if (!par.a) { prob.push(`FAQPage sin respuesta en «${par.q.slice(0, 50)}»`); continue; }
    if (vista !== par.a) {
      prob.push(`respuesta del FAQPage distinta de la visible en «${par.q.slice(0, 50)}»`);
    }
  }
  if (prob.length) fallos.push(`  /${rel} — ${prob.join('; ')}`);
}

// Cada entrada autoriza una aparición en una ruta concreta (incluso dentro de la misma página).
for (const [tipo, mapa] of Object.entries(usos)) {
  for (const apariciones of mapa.values()) {
    if (apariciones.length < 2) continue;
    const pendientes = new Map();
    for (const { valor, ruta } of apariciones) {
      if (!pendientes.has(valor)) pendientes.set(valor, [...(publicadas[tipo][valor] ?? [])]);
      const rutas = pendientes.get(valor);
      const indice = rutas.indexOf(ruta);
      if (indice < 0) fallos.push(`Repetición de ${tipo} fuera de la lista publicada: ${ruta}, ${valor}`);
      else rutas.splice(indice, 1);
    }
  }
}
if (fallos.length) {
  console.error(`✗ check-faq — ${fallos.length} incidencias CNV-07 en la revisión de ${revisadas} páginas con ${preguntasDistintas.size} preguntas distintas (módulo de preguntas de dos columnas, ${MIN} preguntas, FAQPage visible):\n${fallos.join('\n')}`);
  process.exit(1);
}
console.log(`✓ check-faq — ${revisadas} páginas, ${preguntasDistintas.size} preguntas distintas: un módulo de preguntas con ${MIN} preguntas y formulario de cotización, FAQPage con pregunta y respuesta iguales a lo visible.`);
