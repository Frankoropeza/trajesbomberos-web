import type { Modelo } from '../types';

export const data: { modelos: Modelo[] } = {
  modelos: [{
    id: 'skold-overol-rescate',
    seccion: 'trajes',
    familia: 'extricacion',
    marca: 'Sköld',
    fabricante: 'Sköld Safety',
    nombre: 'Overol de rescate',
    title: 'Overol de rescate Sköld | Configuración y cotización',
    description: 'Consulta las opciones del overol de rescate Sköld: cinta reflejante, porta radio, bolsas cargo y personalización. Solicita disponibilidad por talla y color.',
    material: 'Tela ignífuga con costuras de hilo Kevlar',
    estatusNorma: 'materiales',
    norma: 'NFPA 2112 declarada para la tela y la cinta reflejante',
    caracteristicas: [
      'Cierre frontal protegido por solapa con broches de presión.',
      'Bolsillo para radio en el pecho izquierdo y presillas para lámpara y micrófono.',
      'Bolsillos laterales de carga y ajuste elástico en la cintura.',
      'Cinta reflejante en brazos, piernas y espalda, disponible en plata o amarillo lima.',
    ],
    descripcion: [
      'El overol reúne pantalón y prenda superior en una pieza. Para equipar una cuadrilla, especifica la distribución de tallas, el color y el ancho de la cinta reflejante. Sköld ofrece cinta de una, dos o tres pulgadas.',
      'La marca ofrece acabado repelente al agua y personalización con costo adicional. Indica si necesitas bordado antes de pedir precio por lote. Disponibilidad y plazo se consultan por configuración.',
    ],
    faq: [
      { q: '¿Dónde queda el bolsillo para radio del overol Sköld?', a: 'El bolsillo está en el pecho izquierdo. La prenda también lleva presillas para lámpara y micrófono.' },
      { q: '¿Qué cubre la referencia NFPA 2112?', a: 'Sköld la menciona para la tela y la cinta. La página del fabricante no documenta una certificación del conjunto para extricación.' },
      { q: '¿Qué debo indicar para solicitar disponibilidad?', a: 'Cantidad por talla, color, tipo de reflejante y lugar de entrega. Si requieres bordado, agrega el diseño y su ubicación.' },
    ],
    imagen: {
      src: '/images/productos/traje-extricacion-rescate-vehicular.avif',
      alt: 'Familia de ropa de rescate',
      width: 1000, height: 1250, origen: 'ia',
    },
    fuenteFabricante: 'https://www.skoldsafety.com/overol-de-rescate',
    usoDeclarado: 'Ropa de rescate según Sköld. Confirmar con el fabricante la protección exigida por la tarea.',
  }],
};
