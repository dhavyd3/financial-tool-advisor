// Renders the PWA icons from an inline SVG (the WealthConnect growth-spark mark)
// into public/icons/*.png. Run once with `npm run gen:icons`; outputs are
// committed so a clean clone doesn't need to regenerate them.
import sharp from "sharp";
import { promises as fs } from "node:fs";
import path from "node:path";

const outDir = path.resolve(process.cwd(), "public/icons");
await fs.mkdir(outDir, { recursive: true });

function iconSvg(size, maskable) {
  // Maskable icons need the mark inside the ~80% safe zone and a full-bleed bg.
  const scale = maskable ? 0.72 : 1;
  const translate = maskable ? (100 * (1 - scale)) / 2 : 0;
  const bgRadius = maskable ? 0 : 26;
  return `
<svg width="${size}" height="${size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="100" x2="100" y2="0">
      <stop offset="0" stop-color="#8B5CF6"/>
      <stop offset="1" stop-color="#F5C451"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="32%" r="60%">
      <stop offset="0" stop-color="#8B5CF6" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#8B5CF6" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="100" height="100" rx="${bgRadius}" fill="#0B0B12"/>
  <rect width="100" height="100" rx="${bgRadius}" fill="url(#glow)"/>
  <g transform="translate(${translate} ${translate}) scale(${scale})">
    <g fill="url(#g)">
      <rect x="26" y="58" width="12" height="24" rx="6"/>
      <rect x="44" y="44" width="12" height="38" rx="6"/>
      <rect x="62" y="28" width="12" height="54" rx="6"/>
    </g>
    <circle cx="68" cy="22" r="6" fill="#F5C451"/>
  </g>
</svg>`;
}

const targets = [
  { file: "icon-192.png", size: 192, maskable: false },
  { file: "icon-512.png", size: 512, maskable: false },
  { file: "maskable-512.png", size: 512, maskable: true },
  { file: "apple-touch-icon.png", size: 180, maskable: false },
  { file: "favicon-32.png", size: 32, maskable: false },
];

for (const t of targets) {
  const buf = Buffer.from(iconSvg(t.size, t.maskable));
  await sharp(buf).png().toFile(path.join(outDir, t.file));
  console.log(`✓ public/icons/${t.file}`);
}
