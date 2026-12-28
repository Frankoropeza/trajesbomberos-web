import { CONTACT, MARCA } from '@config/site';
import preguntasPorRuta from '../data/preguntas-por-ruta.json';
import { SERVICIO_LABEL, TIPO_PLURAL, cuenta, type Estacion } from './directorio';

export interface Pregunta { q: string; a: string }

export function completarFaq(publicadas: Pregunta[], propias: Pregunta[]): Pregunta[] {
  const preguntas = new Set(publicadas.map(item => item.q));
  const respuestas = new Set(publicadas.map(item => item.a));
  const resultado = [...publicadas];
  for (const item of propias) {
    if (resultado.length >= 8) break;
    if (preguntas.has(item.q) || respuestas.has(item.a)) continue;
    resultado.push(item);
    preguntas.add(item.q);
    respuestas.add(item.a);
  }
  return resultado;
}

export function preguntasDirectorio(publicadas: Pregunta[], zona: string, estaciones: Estacion[]) {
  const tipos = cuenta(estaciones, estacion => estacion.tipo);
  const servicios = cuenta(estaciones.flatMap(estacion => estacion.servicios ?? []), servicio => servicio);
  const conTelefono = estaciones.filter(estacion => estacion.telefono).length;
  const conDireccion = estaciones.filter(estacion => estacion.direccion).length;
  const lista = new Intl.ListFormat('es-MX');
  return completarFaq(publicadas, [
    { q: `¿Qué tipos de estación aparecen en el directorio de ${zona}?`,
      a: `La clasificación de ${zona} incluye estas bases: ${lista.format(tipos.map(([tipo, n]) => `${TIPO_PLURAL[tipo] ?? tipo} (${n})`))}.` },
    { q: `¿Cuántas fichas de ${zona} incluyen teléfono?`,
      a: `En ${zona}, ${conTelefono} de las ${estaciones.length} fichas tienen teléfono registrado. Para una emergencia, llama al 911.` },
    { q: `¿Cuántas estaciones de ${zona} tienen dirección registrada?`,
      a: `El directorio de ${zona} muestra dirección en ${conDireccion} de sus ${estaciones.length} fichas.` },
    ...(servicios.length ? [{ q: `¿Qué servicios registran las corporaciones en ${zona}?`,
      a: `Las fichas de ${zona} registran ${lista.format(servicios.map(([servicio]) => (SERVICIO_LABEL[servicio] ?? servicio).toLowerCase()))}.` }] : []),
    { q: `¿Dónde se consultan las referencias de las estaciones de ${zona}?`,
      a: `En la ficha de cada estación de ${zona}, abre el apartado de fuentes para identificar de dónde provienen los datos publicados.` },
  ]);
}

export function completarFaqDePagina(ruta: string, publicadas: Pregunta[] = []): Pregunta[] {
  const indice = preguntasPorRuta as Record<string, Pregunta[]>;
  const propias = (indice[ruta] ?? []).map(({ q, a }) => ({
    q, a: a.replaceAll('{correo}', CONTACT.email).replaceAll('{experiencia}', MARCA.experiencia),
  }));
  return completarFaq(publicadas, propias);
}
