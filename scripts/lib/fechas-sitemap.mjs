// La fecha proviene de la plantilla y de los datos que generan la ruta.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

function fechasDelHistorial() {
  // Fechas comprobadas en 95edd54 para los checkouts de Actions sin historial.
  const base = JSON.parse(readFileSync(new URL('./fechas-base.json', import.meta.url), 'utf8'));
  const fechas = new Map(Object.entries(base).flatMap(([fecha, rutas]) => rutas.map(ruta => [ruta, fecha])));
  try {
    const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
    const vistos = new Set();
    const shallow = git('rev-parse', '--is-shallow-repository').trim() === 'true';
    const limite = shallow ? new Set(readFileSync(git('rev-parse', '--git-path', 'shallow').trim(), 'utf8').trim().split(/\s+/)) : new Set();
    for (const bloque of git('log', '--format=%x00%H %cI', '--name-only', '--', 'src').split('\0')) {
      const [cabecera, ...archivos] = bloque.trim().split(/\n+/);
      const [hash, fecha] = cabecera.split(' ');
      if (!fecha || limite.has(hash)) continue;
      for (const archivo of archivos) {
        if (vistos.has(archivo)) continue;
        vistos.add(archivo);
        fechas.set(archivo, fecha);
      }
    }
  } catch { /* En un archivo sin historial se omite la fecha desconocida. */ }
  return fechas;
}
const fechas = fechasDelHistorial();
const catalogos = new Map();
for (const archivo of fechas.keys()) {
  if (!/^src\/lib\/catalogo\/(?:data\/[^/]+|modelos)\.ts$/.test(archivo)) continue;
  let fuente;
  try { fuente = readFileSync(archivo, 'utf8'); } catch { continue; }
  for (const [, slug] of fuente.matchAll(/["']?(?:id|slug)["']?\s*:\s*['"]([a-z0-9-]+)['"]/g)) {
    const archivos = catalogos.get(slug) ?? [];
    archivos.push(archivo);
    catalogos.set(slug, archivos);
  }
}

export function fechaDeRuta(ruta) {
  const segmentos = ruta.split('/').filter(Boolean);
  const [seccion, familia, pieza] = segmentos;
  const slug = segmentos.at(-1);
  const archivos = [
    'src/pages' + ruta + 'index.astro', 'src/pages' + ruta.slice(0, -1) + '.astro',
    'src/content/legal/' + seccion + '.md', 'src/content/categorias/' + seccion + '.md',
  ];
  if (seccion === 'estaciones-de-bomberos') {
    archivos.push('src/data/estaciones.json');
    if (pieza === 'ley-de-proteccion-civil') archivos.push(`src/data/leyes-proteccion-civil/${familia}.json`);
    else if (pieza) archivos.push(`src/data/directorio-municipios/${familia}--${pieza}.json`);
    else if (familia) archivos.push(`src/data/directorio-estados/${familia}.json`);
  } else if (seccion === 'blog') {
    archivos.push('src/lib/blog.ts', 'src/config/site.ts');
  } else if (seccion === 'trajes') {
    archivos.push(`src/content/categorias/trajes-${familia}.md`, 'src/lib/familias.ts');
    if (pieza) archivos.push('src/lib/piezas.ts');
  } else if (familia) {
    archivos.push('src/pages/[seccion]/[slug].astro');
  }
  archivos.push(...(catalogos.get(slug) ?? []));
  const ultima = archivos.map(archivo => fechas.get(archivo)).filter(Boolean).sort((a,b) => Date.parse(b) - Date.parse(a))[0];
  return ultima ? new Date(ultima) : undefined;
}
