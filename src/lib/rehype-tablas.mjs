// Una tabla conserva su semántica dentro de una región desplazable con nombre.
export default function rehypeTablas() {
  return function transformar(tree) {
    let titulo = 'Tabla comparativa';
    function visitar(node) {
      if (!node.children) return;
      node.children = node.children.map(child => {
        if (/^h[1-6]$/.test(child.tagName)) {
          titulo = texto(child) || titulo;
        }
        if (child.tagName === 'li' && child.properties?.className?.includes('task-list-item')) {
          const grupo = child.children.find(item => item.tagName === 'p') ?? child;
          if (grupo.children.some(item => item.tagName === 'input' && item.properties.type === 'checkbox')) {
            grupo.children = [{ type: 'element', tagName: 'label', properties: {}, children: grupo.children }];
          }
        }
        visitar(child);
        if (child.tagName !== 'table') return child;
        return { type: 'element', tagName: 'div',
          properties: { className: ['tabla-scroll'], tabIndex: 0, role: 'region', ariaLabel: titulo },
          children: [child] };
      });
    }
    visitar(tree);
  };
}
function texto(node) {
  return node.value ?? (node.children ?? []).map(texto).join('');
}
