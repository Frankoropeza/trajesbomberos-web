import { CONTACT } from '@config/site';

// Regla D4: el enlace de WhatsApp NUNCA se escribe a mano.
// Se genera aquí, tomando el número desde CONTACT.whatsapp (SSoT).
export function waUrl(message: string): string {
  return `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
}

// ── Celda de conversión de la franja (DIS-10) ────────────────────────────────
// La última celda de toda franja de secciones lleva a /contacto y su texto NO
// se escribe por página: si cada franja promete una cosa distinta, la página
// deja de ser comparable con el resto de la flota. En módulos de navegación
// —índices y artículos— la celda es interna: el WhatsApp vive en el chrome
// (CNV-06) y al final del recorrido (CNV-05).
export function franjaCta(sub?: string): { label: string; href: string; sub?: string } {
  return { label: 'Contacto y cotización', href: '/contacto/', sub };
}

export function telUrl(): string {
  return `tel:${CONTACT.telefonoHref}`;
}
