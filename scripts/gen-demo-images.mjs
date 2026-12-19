// Generates simple branded SVG packshots for the demo (placeholder) products.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const seed = readFileSync(new URL('../src/lib/catalog/seed.ts', import.meta.url), 'utf8');
const rows = [...seed.matchAll(/\['([a-z0-9-]+)', '([^']+)', '[^']+', '([a-z-]+)', '(sack|pouch|jerrycan|box|cups|roll)'/g)];
const pal = [
  ['#FFF4D1', '#FFC628', '#E0301E'], ['#FDE3DF', '#E0301E', '#4E1608'], ['#E7F4E9', '#3FA34D', '#4E1608'],
  ['#FFEBD1', '#FF9F1C', '#4E1608'], ['#F3E6E1', '#6B240F', '#FFC628'],
];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function lines(name) {
  const words = name.split(' '); const out = ['']; for (const w of words) { if ((out.at(-1) + ' ' + w).trim().length > 16 && out.at(-1)) out.push(w); else out[out.length - 1] = (out.at(-1) + ' ' + w).trim(); } return out.slice(0, 3);
}
function label(x, y, w, name, ink, accent) {
  const ls = lines(name); const h = 54 + ls.length * 34;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="#fff"/>
  <text x="${x + w / 2}" y="${y + 30}" text-anchor="middle" font-family="Poppins,Arial,sans-serif" font-size="18" font-weight="700" fill="${accent}" letter-spacing="3">RB SELECT</text>
  ${ls.map((l, i) => `<text x="${x + w / 2}" y="${y + 66 + i * 34}" text-anchor="middle" font-family="Poppins,Arial,sans-serif" font-size="28" font-weight="800" fill="${ink}">${esc(l)}</text>`).join('')}`;
}
const shapes = {
  sack: (c, n) => `<path d="M250 230 Q400 170 550 230 L590 640 Q400 690 210 640 Z" fill="${c[1]}"/><path d="M262 232 Q400 200 538 232 L530 270 Q400 245 270 270 Z" fill="#000" opacity=".12"/><path d="M300 215 Q400 150 500 215" stroke="${c[2]}" stroke-width="14" fill="none" stroke-linecap="round"/>${label(255, 340, 290, n, '#2A0B04', c[2])}`,
  pouch: (c, n) => `<path d="M260 200 H540 L560 640 Q400 670 240 640 Z" fill="${c[1]}"/><rect x="260" y="200" width="280" height="40" fill="#000" opacity=".12"/><circle cx="400" cy="222" r="9" fill="#fff"/>${label(270, 320, 260, n, '#2A0B04', c[2])}`,
  jerrycan: (c, n) => `<rect x="240" y="230" width="320" height="420" rx="40" fill="${c[1]}"/><path d="M300 230 V180 H430 V230" stroke="${c[1]}" stroke-width="30" fill="none"/><rect x="470" y="165" width="60" height="70" rx="10" fill="${c[2]}"/><rect x="250" y="240" width="40" height="400" rx="18" fill="#fff" opacity=".25"/>${label(270, 340, 260, n, '#2A0B04', c[2])}`,
  box: (c, n) => `<path d="M230 290 L400 230 L570 290 L570 610 L400 670 L230 610 Z" fill="${c[1]}"/><path d="M230 290 L400 350 L570 290 L400 230 Z" fill="#fff" opacity=".35"/><path d="M400 350 V670 L570 610 V290 Z" fill="#000" opacity=".1"/>${label(245, 385, 250, n, '#2A0B04', c[2])}`,
  cups: (c, n) => `${[0, 1, 2].map((i) => `<path d="M${270 + i * 8} ${210 + i * 40} H${530 - i * 8} L${505 - i * 8} ${600 + i * 10} H${295 + i * 8} Z" fill="${i % 2 ? '#fff' : c[1]}" stroke="${c[2]}" stroke-width="6"/>`).join('')}${label(260, 400, 280, n, '#2A0B04', c[2])}`,
  roll: (c, n) => `<rect x="190" y="300" width="420" height="200" rx="20" fill="#CFD6DC"/><ellipse cx="190" cy="400" rx="40" ry="100" fill="#AEB7BF"/><ellipse cx="190" cy="400" rx="15" ry="40" fill="#6b7680"/><rect x="250" y="250" width="380" height="300" rx="24" fill="${c[1]}" opacity=".95"/>${label(290, 300, 300, n, '#2A0B04', c[2])}`,
};
mkdirSync(new URL('../public/products/demo/', import.meta.url), { recursive: true });
rows.forEach(([, slug, name, , shape], i) => {
  const c = pal[i % pal.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
  <rect width="800" height="800" fill="${c[0]}"/>
  <circle cx="400" cy="430" r="300" fill="#fff" opacity=".55"/>
  <ellipse cx="400" cy="690" rx="230" ry="26" fill="#4E1608" opacity=".12"/>
  ${shapes[shape](c, name)}
  <rect x="610" y="30" width="160" height="44" rx="22" fill="#4E1608"/><text x="690" y="60" text-anchor="middle" font-family="Poppins,Arial,sans-serif" font-size="20" font-weight="700" fill="#FFC628">DEMO</text>
</svg>`;
  writeFileSync(new URL(`../public/products/demo/${slug}.svg`, import.meta.url), svg);
});
console.log('generated', rows.length);
