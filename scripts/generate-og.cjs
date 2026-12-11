// Renders scripts/og-card.svg to public/og-image.png (the social preview card).
// Run with `npm run og` after editing the SVG.
//
// Fonts (Anton, Libre Caslon Text Italic — both OFL) are downloaded once into
// node_modules/.cache/og-fonts; they are not committed.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { Resvg } = require('@resvg/resvg-js');

const root = path.resolve(__dirname, '..');
const fontDir = path.join(root, 'node_modules', '.cache', 'og-fonts');
const FONTS = {
  'Anton-Regular.ttf':
    'https://raw.githubusercontent.com/google/fonts/main/ofl/anton/Anton-Regular.ttf',
  'LibreCaslonText-Italic.ttf':
    'https://raw.githubusercontent.com/google/fonts/main/ofl/librecaslontext/LibreCaslonText-Italic%5Bwght%5D.ttf'
};

fs.mkdirSync(fontDir, { recursive: true });
const fontFiles = Object.entries(FONTS).map(([name, url]) => {
  const file = path.join(fontDir, name);
  if (!fs.existsSync(file)) {
    console.log(`fetching ${name}...`);
    execFileSync('curl', ['-sL', '-o', file, url]);
  }
  return file;
});

const svg = fs.readFileSync(path.join(__dirname, 'og-card.svg'), 'utf8');
const resvg = new Resvg(svg, {
  fitTo: { mode: 'width', value: 1200 },
  font: { loadSystemFonts: false, fontFiles }
});
const out = path.join(root, 'public', 'og-image.png');
fs.writeFileSync(out, resvg.render().asPng());
console.log(`wrote ${path.relative(root, out)}`);
