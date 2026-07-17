// Generates self-contained SVG artwork with Kachin-inspired geometric motifs.
// Run: node scripts/generate-images.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const OUT_PRODUCTS = join(process.cwd(), "public", "images", "products");
const OUT_CAT = join(process.cwd(), "public", "images", "categories");
const OUT_MISC = join(process.cwd(), "public", "images");
mkdirSync(OUT_PRODUCTS, { recursive: true });
mkdirSync(OUT_CAT, { recursive: true });

const PALETTES = {
  crimson: { bg: "#5E0E14", deep: "#3F0B10", motif: "#D4AF37", motif2: "#F4ECDD", accent: "#A4161A" },
  obsidian: { bg: "#141416", deep: "#0B0B0C", motif: "#D4AF37", motif2: "#CBCBD3", accent: "#A4161A" },
  gold: { bg: "#1E1E21", deep: "#0B0B0C", motif: "#E4C77A", motif2: "#A4161A", accent: "#D4AF37" },
  ivory: { bg: "#F4ECDD", deep: "#E8DCC3", motif: "#A4161A", motif2: "#1A1416", accent: "#D4AF37" },
  scarlet: { bg: "#A4161A", deep: "#83121A", motif: "#F4ECDD", motif2: "#D4AF37", accent: "#3F0B10" },
  silver: { bg: "#2E2E33", deep: "#1E1E21", motif: "#CBCBD3", motif2: "#D4AF37", accent: "#A4161A" },
};

// A band of Kachin-style diamonds + zigzag, drawn across width w at vertical y.
function band(w, y, h, color, accent) {
  const step = h * 1.15;
  let d = "";
  for (let x = -step; x < w + step; x += step) {
    d += `M${x} ${y + h / 2} L${x + step / 2} ${y} L${x + step} ${y + h / 2} L${x + step / 2} ${y + h} Z `;
  }
  const zig = (yy) => {
    let p = `M0 ${yy} `;
    for (let x = 0; x < w + step; x += step) p += `L${x + step / 2} ${yy - h / 3} L${x + step} ${yy} `;
    return p;
  };
  return `
    <path d="${d}" fill="${color}" opacity="0.92"/>
    <path d="${zig(y - h * 0.25)}" fill="none" stroke="${accent}" stroke-width="${h * 0.12}" opacity="0.8"/>
    <path d="${zig(y + h * 1.25)}" fill="none" stroke="${accent}" stroke-width="${h * 0.12}" opacity="0.8"/>`;
}

function lozenge(cx, cy, r, color, accent) {
  return `
    <path d="M${cx} ${cy - r} L${cx + r * 0.7} ${cy} L${cx} ${cy + r} L${cx - r * 0.7} ${cy} Z" fill="${color}"/>
    <path d="M${cx} ${cy - r * 0.55} L${cx + r * 0.38} ${cy} L${cx} ${cy + r * 0.55} L${cx - r * 0.38} ${cy} Z" fill="${accent}"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.12}" fill="${color}"/>`;
}

function productSVG(p, w = 900, h = 1125) {
  const seed = (p.charCodeAt(0) + p.charCodeAt(p.length - 1)) % 6;
  const keys = Object.keys(PALETTES);
  const pal = PALETTES[keys[seed % keys.length]];
  const bands = [];
  for (let i = 0; i < 5; i++) {
    const y = h * (0.12 + i * 0.18);
    bands.push(band(w, y, h * 0.05, i % 2 ? pal.motif : pal.motif2, pal.accent));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${pal.bg}"/>
      <stop offset="1" stop-color="${pal.deep}"/>
    </linearGradient>
    <radialGradient id="v" cx="0.5" cy="0.4" r="0.8">
      <stop offset="0.55" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.35"/>
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#g)"/>
  ${bands.join("\n")}
  ${lozenge(w / 2, h / 2, h * 0.13, pal.motif, pal.accent)}
  ${lozenge(w / 2, h / 2 - h * 0.21, h * 0.05, pal.motif2, pal.accent)}
  ${lozenge(w / 2, h / 2 + h * 0.21, h * 0.05, pal.motif2, pal.accent)}
  <rect width="${w}" height="${h}" fill="url(#v)"/>
  <rect x="14" y="14" width="${w - 28}" height="${h - 28}" fill="none" stroke="${pal.motif}" stroke-width="2" opacity="0.35"/>
</svg>`;
}

function categorySVG(name, palKey, w = 800, h = 1000) {
  const pal = PALETTES[palKey];
  const bands = [];
  for (let i = 0; i < 7; i++) {
    const y = h * (0.06 + i * 0.13);
    bands.push(band(w, y, h * 0.04, i % 2 ? pal.motif : pal.motif2, pal.accent));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0.3" y2="1">
    <stop offset="0" stop-color="${pal.bg}"/><stop offset="1" stop-color="${pal.deep}"/>
  </linearGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#g)"/>
  ${bands.join("\n")}
  <rect width="${w}" height="${h}" fill="#000" opacity="0.18"/>
</svg>`;
}

function heroSVG(w = 1920, h = 1080) {
  const pal = PALETTES.crimson;
  const bands = [];
  for (let i = 0; i < 9; i++) {
    const y = h * (0.04 + i * 0.11);
    bands.push(band(w, y, h * 0.035, i % 2 ? pal.motif : pal.motif2, pal.accent));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0" stop-color="#3F0B10"/><stop offset="0.5" stop-color="#5E0E14"/><stop offset="1" stop-color="#0B0B0C"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.3" cy="0.35" r="0.7">
      <stop offset="0" stop-color="#A4161A" stop-opacity="0.5"/><stop offset="1" stop-color="#A4161A" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#g)"/>
  <g opacity="0.5">${bands.join("\n")}</g>
  <rect width="${w}" height="${h}" fill="url(#glow)"/>
  <rect width="${w}" height="${h}" fill="#000" opacity="0.25"/>
</svg>`;
}

// ---- Generate products ----
const products = [
  "ningwawt-ceremonial",
  "manau-festival-dress",
  "handwoven-shawl-crimson",
  "silver-headdress",
  "jinghpaw-longyi",
  "naga-silver-collar",
  "heritage-jacket-mens",
  "woven-shoulder-bag",
  "bridal-silver-set",
  "highland-wool-skirt",
  "embroidered-blouse",
  "ceremonial-belt-silver",
];
for (const p of products) {
  for (let i = 1; i <= 3; i++) {
    writeFileSync(join(OUT_PRODUCTS, `${p}-${i}.svg`), productSVG(p + i));
  }
}

// ---- Categories ----
const cats = [
  ["traditional-dress", "crimson"],
  ["handwoven-textiles", "scarlet"],
  ["silver-jewelry", "silver"],
  ["bags-accessories", "gold"],
  ["mens-heritage", "obsidian"],
];
for (const [c, pal] of cats) writeFileSync(join(OUT_CAT, `${c}.svg`), categorySVG(c, pal));

// ---- Hero ----
writeFileSync(join(OUT_MISC, "hero.svg"), heroSVG());

console.log(`Generated ${products.length * 3} product images, ${cats.length} categories, 1 hero.`);
