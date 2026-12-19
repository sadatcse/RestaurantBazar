/** Generates the SVG packshots for demo products and simple text logos for brands. Run: npm run images:demo */
import { mkdirSync, writeFileSync } from 'node:fs';
import { demoRows, products } from '../src/lib/catalog/seed';
import { slugify } from '../src/lib/slug';

const pal = [
  ['#FFF4D1', '#FFC628', '#E0301E'], ['#FDE3DF', '#E0301E', '#4E1608'], ['#E7F4E9', '#3FA34D', '#4E1608'],
  ['#FFEBD1', '#FF9F1C', '#4E1608'], ['#F3E6E1', '#6B240F', '#FFC628'],
];
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const font = 'font-family="Poppins,Arial,sans-serif"';
function lines(name: string, max = 16) {
  const out = [''];
  for (const w of name.split(' ')) { const cur = out[out.length - 1]; if ((cur + ' ' + w).trim().length > max && cur) out.push(w); else out[out.length - 1] = (cur + ' ' + w).trim(); }
  return out.slice(0, 3);
}
function label(x: number, y: number, w: number, name: string, accent: string, brand: string) {
  const ls = lines(name);
  const h = 54 + ls.length * 34;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="#fff"/>
  <text x="${x + w / 2}" y="${y + 30}" text-anchor="middle" ${font} font-size="18" font-weight="700" fill="${accent}" letter-spacing="3">${esc(brand.toUpperCase())}</text>
  ${ls.map((l, i) => `<text x="${x + w / 2}" y="${y + 66 + i * 34}" text-anchor="middle" ${font} font-size="28" font-weight="800" fill="#2A0B04">${esc(l)}</text>`).join('')}`;
}
type C = string[];
const shapes: Record<string, (c: C, n: string, b: string) => string> = {
  sack: (c, n, b) => `<path d="M250 230 Q400 170 550 230 L590 640 Q400 690 210 640 Z" fill="${c[1]}"/><path d="M262 232 Q400 200 538 232 L530 270 Q400 245 270 270 Z" fill="#000" opacity=".12"/><path d="M300 215 Q400 150 500 215" stroke="${c[2]}" stroke-width="14" fill="none" stroke-linecap="round"/>${label(255, 340, 290, n, c[2], b)}`,
  pouch: (c, n, b) => `<path d="M260 200 H540 L560 640 Q400 670 240 640 Z" fill="${c[1]}"/><rect x="260" y="200" width="280" height="40" fill="#000" opacity=".12"/><circle cx="400" cy="222" r="9" fill="#fff"/>${label(270, 320, 260, n, c[2], b)}`,
  jerrycan: (c, n, b) => `<rect x="240" y="230" width="320" height="420" rx="40" fill="${c[1]}"/><path d="M300 230 V180 H430 V230" stroke="${c[1]}" stroke-width="30" fill="none"/><rect x="470" y="165" width="60" height="70" rx="10" fill="${c[2]}"/><rect x="250" y="240" width="40" height="400" rx="18" fill="#fff" opacity=".25"/>${label(270, 340, 260, n, c[2], b)}`,
  box: (c, n, b) => `<path d="M230 290 L400 230 L570 290 L570 610 L400 670 L230 610 Z" fill="${c[1]}"/><path d="M230 290 L400 350 L570 290 L400 230 Z" fill="#fff" opacity=".35"/><path d="M400 350 V670 L570 610 V290 Z" fill="#000" opacity=".1"/>${label(245, 385, 250, n, c[2], b)}`,
  carton: (c, n, b) => `<path d="M290 230 L400 180 L510 230 V650 H290 Z" fill="${c[1]}"/><path d="M290 230 L400 180 L510 230 L400 260 Z" fill="#fff" opacity=".4"/><rect x="380" y="150" width="40" height="40" rx="6" fill="${c[2]}"/>${label(285, 330, 230, n, c[2], b)}`,
  can: (c, n, b) => `<rect x="260" y="230" width="280" height="420" rx="24" fill="${c[1]}"/><ellipse cx="400" cy="232" rx="140" ry="28" fill="#D9DEE3"/><ellipse cx="400" cy="648" rx="140" ry="24" fill="#000" opacity=".15"/><rect x="270" y="245" width="30" height="390" rx="14" fill="#fff" opacity=".3"/>${label(275, 330, 250, n, c[2], b)}`,
  bottle: (c, n, b) => `<path d="M360 150 H440 V230 Q520 260 520 330 V630 Q520 660 490 660 H310 Q280 660 280 630 V330 Q280 260 360 230 Z" fill="${c[1]}"/><rect x="355" y="130" width="90" height="40" rx="8" fill="${c[2]}"/>${label(285, 360, 230, n, c[2], b)}`,
  crate: (c, n, b) => `<rect x="200" y="300" width="400" height="320" rx="20" fill="${c[1]}"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${220 + i * 76}" y="190" width="56" height="140" rx="22" fill="#fff" opacity=".85" stroke="${c[2]}" stroke-width="4"/>`).join('')}${label(240, 360, 320, n, c[2], b)}`,
  tray: (c, n, b) => `<rect x="180" y="420" width="440" height="200" rx="24" fill="${c[1]}"/>${Array.from({ length: 10 }, (_, i) => `<ellipse cx="${230 + (i % 5) * 85}" cy="${300 + Math.floor(i / 5) * 90}" rx="36" ry="46" fill="#F3D9B1" stroke="#C99A5B" stroke-width="3"/>`).join('')}${label(250, 450, 300, n, c[2], b).replace(/height="(\d+)"/, (_, h) => `height="${Math.min(Number(h), 150)}"`)}`,
  cups: (c, n, b) => `${[0, 1, 2].map((i) => `<path d="M${270 + i * 8} ${210 + i * 40} H${530 - i * 8} L${505 - i * 8} ${600 + i * 10} H${295 + i * 8} Z" fill="${i % 2 ? '#fff' : c[1]}" stroke="${c[2]}" stroke-width="6"/>`).join('')}${label(260, 400, 280, n, c[2], b)}`,
  roll: (c, n, b) => `<rect x="190" y="300" width="420" height="200" rx="20" fill="#CFD6DC"/><ellipse cx="190" cy="400" rx="40" ry="100" fill="#AEB7BF"/><ellipse cx="190" cy="400" rx="15" ry="40" fill="#6b7680"/><rect x="250" y="250" width="380" height="300" rx="24" fill="${c[1]}" opacity=".95"/>${label(290, 300, 300, n, c[2], b)}`,
};

mkdirSync(new URL('../public/products/demo/', import.meta.url), { recursive: true });
demoRows.forEach(([slug, name, , , shape, , , , brand], i) => {
  const c = pal[i % pal.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
  <rect width="800" height="800" fill="${c[0]}"/><circle cx="400" cy="430" r="300" fill="#fff" opacity=".55"/>
  <ellipse cx="400" cy="690" rx="230" ry="26" fill="#4E1608" opacity=".12"/>
  ${shapes[shape](c, name, brand ?? 'RB Select')}
  <rect x="610" y="30" width="160" height="44" rx="22" fill="#4E1608"/><text x="690" y="60" text-anchor="middle" ${font} font-size="20" font-weight="700" fill="#FFC628">DEMO</text>
</svg>`;
  writeFileSync(new URL(`../public/products/demo/${slug}.svg`, import.meta.url), svg);
});

// Brand logos: simple text marks, replace with the real logo from the admin panel.
mkdirSync(new URL('../public/brands/', import.meta.url), { recursive: true });
const brands = [...new Set(products.map((p) => p.brand))];
brands.forEach((b, i) => {
  const c = pal[i % pal.length];
  const ls = lines(b, 12);
  const slug = slugify(b);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <rect width="400" height="400" rx="48" fill="${c[0]}"/><circle cx="200" cy="200" r="150" fill="#fff"/><circle cx="200" cy="200" r="150" fill="none" stroke="${c[1]}" stroke-width="10"/>
  ${ls.map((l, k) => `<text x="200" y="${200 - (ls.length - 1) * 22 + k * 44 + 14}" text-anchor="middle" ${font} font-size="40" font-weight="800" fill="${c[2] === '#FFC628' ? '#6B240F' : c[2]}">${esc(l)}</text>`).join('')}
</svg>`;
  writeFileSync(new URL(`../public/brands/${slug}.svg`, import.meta.url), svg);
});
console.log(`generated ${demoRows.length} product images and ${brands.length} brand logos`);
