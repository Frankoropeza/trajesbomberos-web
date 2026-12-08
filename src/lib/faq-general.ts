/**
 * Preguntas generales del sitio (CNV-07 / ARQ-01).
 *
 * Son las que la portada publica desde el arranque; vivían dentro de
 * `src/pages/index.astro`, así que un artículo no podía completarse con ellas
 * sin copiarlas. Aquí son la fuente única: la portada las importa y el
 * artículo las usa para llegar al mínimo de 8 preguntas visibles.
 *
 * No se agrega una pregunta que el sitio no responda ya en una página
 * publicada: cada respuesta es la que está en vivo.
 */
export interface Faq {
  q: string;
  a: string;
}

export const FAQ_GENERAL: Faq[] = [
  {
    q: '¿Cuál es la norma vigente para trajes de bombero?',
    a: 'NFPA 1970, edición 2025. Absorbió a la NFPA 1971 junto con las normas 1975, 1981 y 1982; los requisitos del traje estructural son hoy sus capítulos 5 a 9. Muchas licitaciones todavía redactan "NFPA 1971 Edición 2018" y podemos documentar la correspondencia entre ambas.',
  },
  {
    q: '¿La ley mexicana obliga a comprar equipo certificado NFPA?',
    a: 'No. En México no existe NOM ni NMX de producto para trajes de bombero, y la Ley General de Protección Civil no exige certificación NFPA. Lo que sí es obligatorio es la NOM-017-STPS-2024, que obliga a proporcionar EPP adecuado sin costo, y la NOM-002-STPS-2010 para brigadas. NFPA se vuelve exigible cuando un pliego de licitación la incorpora al contrato.',
  },
  {
    q: '¿Qué diferencia hay entre un traje de brigadista y uno estructural?',
    a: 'El alcance de protección. El estructural lleva tres capas obligatorias (exterior, barrera de humedad y barrera térmica) y está pensado para ataque interior en edificaciones. El de brigadista está pensado para fuego incipiente en industria. Se parecen a la vista y cuestan muy distinto. Te decimos cuál corresponde a tu operación antes de cotizar.',
  },
  {
    q: '¿Qué son TPP y THL, y por qué importan?',
    a: 'TPP mide la protección térmica y THL la capacidad de disipar calor del cuerpo. Los mínimos de referencia NFPA son TPP 35 y THL 205. Buscar el TPP más alto posible es un error: si el THL queda bajo, aumenta el estrés térmico de quien trabaja dentro del traje. Por eso conviene fijar ambos valores en el pliego, medidos sobre el mismo composite.',
  },
  {
    q: '¿Cuánto dura un traje estructural?',
    a: 'Bajo NFPA 1850, el retiro es a los 10 años desde la fecha de fabricación, incluso si el traje nunca se usó. Además requiere inspección avanzada anual y dos lavados avanzados por año. Revisa siempre la fecha de fabricación en la etiqueta antes de aceptar un pedido.',
  },
  {
    q: '¿Cuánto cuestan los trajes de bombero?',
    a: 'No publicamos precios porque el costo depende del composite (PBI, Nomex o Kevlar en cada capa), la norma que exige tu pliego, las tallas y si compras por pieza o el conjunto completo. Cotizamos en día hábil con ficha técnica por partida y precio por escrito, sin compra mínima. Un traje de brigadista y uno estructural certificado se parecen a la vista y cuestan muy distinto: por eso preguntamos primero por tu operación.',
  },
  {
    q: '¿Cuánto pesa un traje de bombero?',
    a: 'Depende de la familia y del modelo. En el Romak Fire Protector, la ficha declara 2.5 kg de chaquetón y 1.88 kg de pantalón: unos 4.4 kg el traje estructural sin tirantes. Con casco, monja, botas, guantes y equipo de respiración autónoma, un conjunto completo queda como referencia entre 20 y 35 kg según configuración y cilindro. El peso exacto se confirma en la ficha técnica de cada modelo.',
  },
  {
    q: '¿Qué tipos de trajes para bomberos existen?',
    a: 'Hay siete familias y no son intercambiables. Estructural para ataque interior en edificaciones, brigadista para conato en industria y forestal para incendio de vegetación. De aproximación o aluminizado para calor radiante y de entrada para un ingreso breve a la flama. De extricación para rescate vehicular y Hazmat para protección química. Cada una se elige por el riesgo de tu operación, no por el precio.',
  },
  {
    q: '¿Cómo se llama el traje que usan los bomberos?',
    a: 'La vestimenta del bombero para la emergencia se llama traje de bombero. En México también se le dice traje estructural, traje contra incendio o equipo de protección estructural; en el habla común, uniforme de bombero, y en los buscadores aparece como traje bombero. En catálogos de importación aparece como turnout gear o bunker gear. Se compone de chaquetón y pantalonera de tres capas, y se completa con casco, monja, guantes, botas y equipo de respiración autónoma (ERA). El traje de brigadista, el forestal y el de aproximación son familias distintas, no sinónimos.',
  },
  {
    q: '¿Cómo es el uniforme de los bomberos?',
    a: 'Son dos prendas distintas. El uniforme de estación es la ropa del turno: camisola, pantalón y playera, pensados para la comodidad del día. El traje de bombero es el equipo para situaciones de combate: chaquetón y pantalonera con tiras reflectantes de alta visibilidad, más casco, monja, guantes, botas y ERA. Tu seguridad frente al fuego depende del segundo; el primero no está diseñado para proteger de las llamas. Lo mismo vale para el traje de bombero brigadista: es equipo de protección, no uniforme.',
  },
  {
    q: '¿Qué necesito para una licitación o compra de gobierno?',
    a: 'Normalmente ficha técnica en formato de licitación, certificado de laboratorio del conjunto, carta de distribuidor autorizado, CFDI 4.0 con las partidas correspondientes y acta de entrega-recepción. Preparamos el expediente y asistimos a junta de aclaraciones.',
  },
  {
    q: '¿LORICA entrega trajes para bomberos en todo México?',
    a: 'Sí. Con más de 35 años equipando bomberos, atendemos, cotizamos y entregamos en los 32 estados de la República. La cotización por WhatsApp incluye ficha técnica y CFDI; enviamos a estación o domicilio, por pieza o conjunto completo.',
  },
];

const clave = (q: string) =>
  q
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/**
 * Completa las preguntas propias de una página con las generales hasta
 * `minimo`, sin repetir una pregunta que la página ya responde.
 */
export function completarFaq(propias: Faq[] = [], minimo = 8, generales: Faq[] = FAQ_GENERAL): Faq[] {
  const resultado = propias.filter((faq) => faq?.q && faq?.a);
  const vistas = new Set(resultado.map((faq) => clave(faq.q)));
  for (const general of generales) {
    if (resultado.length >= minimo) break;
    const k = clave(general.q);
    if (vistas.has(k)) continue;
    vistas.add(k);
    resultado.push(general);
  }
  if (resultado.length < minimo) {
    // Publicar con siete preguntas es justo lo que CNV-07 prohíbe, y en
    // silencio no se nota: el build se detiene.
    throw new Error(
      `CNV-07: solo se reunieron ${resultado.length} preguntas de ${minimo}. ` +
        `La página trae ${propias.length} propias y el banco general ${generales.length}.`,
    );
  }
  return resultado;
}
