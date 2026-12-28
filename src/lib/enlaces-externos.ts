// Las fuentes y los sitios del portafolio conservan su enlace editorial.
export function relExterno(href: string): string {
  const url = new URL(href, 'https://trajesbomberos.com');
  if (url.protocol === 'tel:') return 'nofollow';
  const social = /(^|\.)(wa\.me|whatsapp\.com|facebook\.com|fb\.com|instagram\.com|linkedin\.com|x\.com|twitter\.com|youtube\.com|youtu\.be|tiktok\.com)$/i;
  return social.test(url.hostname) ? 'noopener nofollow' : 'noopener external';
}
