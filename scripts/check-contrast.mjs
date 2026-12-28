#!/usr/bin/env node
// check-contrast.mjs — gate de contraste WCAG sobre los tokens de color.
// Lee los `--c-*: #hex` de src/styles/tokens.css (gana la primera declaración) y
// falla si algún par texto/fondo de PARES queda bajo su mínimo (4.5:1 = AA texto
// normal). Un token ausente o que no es hex OPACO (#rgb / #rrggbb) también falla: un
// color con alfa (#rrggbbaa) depende de lo que tenga debajo y el par no se puede medir.
// Uso: node scripts/check-contrast.mjs [ruta/tokens.css]
import { readFileSync } from 'node:fs';

const file = process.argv[2] ?? 'src/styles/tokens.css';
const css = readFileSync(file, 'utf8');

const tokens = {};
for (const m of css.matchAll(/--(?:c|color)-([a-z0-9-]+)\s*:\s*(#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3}))\s*;/g)) tokens[m[1]] ??= m[2];

// [texto, fondo, mínimo]
const PARES = [["ink", "white", 4.5], ["ink", "light", 4.5], ["ink-soft", "white", 4.5], ["ink-soft", "light", 4.5], ["gray", "white", 4.5], ["gray", "light", 4.5], ["gray-soft", "white", 4.5], ["gray-soft", "light", 4.5], ["primary", "white", 4.5], ["primary", "light", 4.5], ["primary-dark", "white", 4.5], ["primary-dark", "light", 4.5], ["white", "primary", 4.5], ["white", "ink", 4.5], ["white", "wa", 4.5], ["wa-dark", "white", 4.5], ["ink", "accent", 4.5], ["accent", "ink", 4.5]];

const rgb = (hex) => {
  let h = hex.slice(1);
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
};
const lum = (hex) => {
  const [r, g, b] = rgb(hex).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

let fallos = 0;
for (const [fg, bg, min] of PARES) {
  const a = tokens[fg], b = tokens[bg];
  if (!a || !b) {
    console.error(`✗ --c-${fg} sobre --c-${bg}: token ausente o no hex (${!a ? fg : bg})`);
    fallos++;
    continue;
  }
  const r = ratio(a, b);
  if (r < min) {
    console.error(`✗ --c-${fg} (${a}) sobre --c-${bg} (${b}): ${r.toFixed(2)}:1 < ${min}:1`);
    fallos++;
  }
}
if (fallos) {
  console.error(`check-contrast: ${fallos} par(es) bajo el mínimo en ${file}`);
  process.exit(1);
}
console.log(`✓ check-contrast — ${PARES.length} pares de color cumplen su mínimo WCAG.`);
