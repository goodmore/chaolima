import fs from 'fs';
import path from 'path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const template = read('src/index.template.html');
const css = read('src/styles.css');
const libs = read('src/libraries.js');
const app = read('src/app.js');

const html = template
  .replace('/*__STYLES__*/', () => css)
  .replace('/*__LIBS__*/', () => libs)
  .replace('/*__APP__*/', () => app);

fs.writeFileSync(path.join(root, 'index.html'), html);
console.log('built index.html:', (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1) + ' KB');
