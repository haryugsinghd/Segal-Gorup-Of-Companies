// Renders each carousel SVG to a 1080x1350 PNG.
// Uses sharp from the kiro-agent node_modules (rsvg backend).
// Sandbox only has Noto Sans installed — we rewrite font-family in each SVG
// to use Noto Sans so rendering is consistent. Designed SVGs (in chat) use
// Playfair Display + Inter; PNGs here fall back to Noto Sans Bold for headings.

const fs = require('fs');
const path = require('path');
const sharp = require('/opt/amazon/kiro-agent/node_modules/sharp');

const dir = __dirname;
const slides = fs.readdirSync(dir).filter(f => f.startsWith('slide-') && f.endsWith('.svg'));

(async () => {
  for (const file of slides.sort()) {
    const inPath = path.join(dir, file);
    let svg = fs.readFileSync(inPath, 'utf8');

    // Force every text element to use Noto Sans (only font installed in sandbox).
    // Keep weights and styles intact.
    svg = svg.replace(
      /font-family="[^"]*"/g,
      'font-family="Noto Sans"'
    );

    const outPath = path.join(dir, file.replace(/\.svg$/, '.png'));
    await sharp(Buffer.from(svg), { density: 144 })
      .resize(1080, 1350, { fit: 'fill' })
      .png({ compressionLevel: 9 })
      .toFile(outPath);

    const { size } = fs.statSync(outPath);
    console.log(`${file} -> ${path.basename(outPath)}  (${(size/1024).toFixed(1)} KB)`);
  }
  console.log('\nAll PNGs written to:', dir);
})();
