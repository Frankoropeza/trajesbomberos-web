// ============================================================================
// remark-sin-faq.mjs — quita del CUERPO la sección «## Preguntas frecuentes».
// ----------------------------------------------------------------------------
// Las preguntas de cada artículo viven en su Markdown, y el molde las pinta en
// el módulo con formulario (CNV-07). Dejarlas también en el cuerpo las
// publicaba DOS veces en la misma página —y dos veces en el FAQPage—, que es lo
// que encontró la revisión cruzada.
//
// Se hace aquí, en el pipeline, y no editando los 54 artículos: la fuente sigue
// siendo el Markdown (quien escribe no cambia de costumbre) y el módulo sigue
// leyéndolas con faqsDePost(). Si mañana se quieren en el cuerpo, se quita el
// plugin y vuelven.
// ============================================================================
const TITULO = /^preguntas frecuentes/i;

/** @returns {import('unified').Plugin} */
export default function remarkSinFaq() {
  return (tree, file) => {
    const ruta = file?.history?.[0] ?? '';
    if (!ruta.includes('/src/content/articulos/')) return;

    const hijos = tree.children ?? [];
    const inicio = hijos.findIndex(
      (n) => n.type === 'heading' && n.depth === 2 && TITULO.test(texto(n)),
    );
    if (inicio === -1) return;

    let fin = hijos.length;
    for (let i = inicio + 1; i < hijos.length; i++) {
      if (hijos[i].type === 'heading' && hijos[i].depth <= 2) { fin = i; break; }
    }
    tree.children = [...hijos.slice(0, inicio), ...hijos.slice(fin)];
  };
}

function texto(nodo) {
  if (typeof nodo.value === 'string') return nodo.value;
  return (nodo.children ?? []).map(texto).join('');
}
