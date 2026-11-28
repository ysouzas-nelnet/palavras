// Gera os ícones PNG do PWA a partir dos SVGs / Renders the PWA PNG icons from the SVG sources:
//   icons/icon.svg         tile arredondado, purpose "any" / rounded tile, purpose "any"
//   icons/maskable.svg     sangrado, desenho dentro do círculo seguro de 80% / full bleed, glyph inside the 80% safe circle
//   icons/apple-touch.svg  quadrado sangrado: o iOS arredonda sozinho e ignora o manifest
//                          full bleed square: iOS rounds the corners itself and ignores the manifest
//   favicon.svg            aba do navegador / browser tab
//
// O renderizador não é dependência do repo. Instale numa pasta temporária e aponte ICON_DEPS para ela:
// The renderer is not a repo dependency. Install it in any scratch folder and point ICON_DEPS at it:
//   mkdir /tmp/icongen && cd /tmp/icongen && npm i @resvg/resvg-js@2 png-to-ico@2
//   ICON_DEPS=/tmp/icongen node tools/build-icons.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(process.env.ICON_DEPS ? join(process.env.ICON_DEPS, 'noop.js') : import.meta.url);
const { Resvg } = require('@resvg/resvg-js');
const pngToIco = require('png-to-ico');

const root = join(import.meta.dirname, '..');
const read = (...p) => readFileSync(join(root, ...p));
const render = (svg, size) => new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();
const write = (name, png) => writeFileSync(join(root, name), png);

const icon = read('icons', 'icon.svg');
const maskable = read('icons', 'maskable.svg');
const apple = read('icons', 'apple-touch.svg');
const favicon = read('favicon.svg');

for (const size of [192, 512]) {
  write(`icons/icon-${size}.png`, render(icon, size));
  write(`icons/maskable-${size}.png`, render(maskable, size));
}
write('icons/apple-touch-icon.png', render(apple, 180));
write('favicon.ico', await pngToIco([16, 32, 48].map((size) => render(favicon, size))));

console.log('Ícones gerados / icons written: icons/*.png, favicon.ico');
