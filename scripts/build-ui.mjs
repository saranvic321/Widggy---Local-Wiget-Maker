// Builds the studio UI into dist/index.html by joining the files in studio/.
// Runs automatically before `npm run dev` and `npm run build`.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = (f) => readFileSync(join(root, 'studio', f), 'utf8');

const html = ['0-head.html', '1-css2.html', '1b-v3.html'].map(src).join('');
const scripts = ['2-core', '3-render', '4-templates', '4b-signature', '4c-v3', '4e-catalog', '5-app', '6-views', '7-desk', '7a-desk', '8-dev', '9-editor', '9b-home', '10-boot']
  .map((f) => src(f + '.js') + '\n').join('');

const out = html + '<script>\n(()=>{"use strict";\n' + scripts + '})();\n</script>\n</body></html>\n';
mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist', 'index.html'), out);
console.log('[widggy] Built dist/index.html (' + Math.round(out.length / 1024) + ' KB)');
