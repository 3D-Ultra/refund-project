// Runnable entry point: `node refund.js` (no tsx required).
import {existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const entry = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist', 'index.js');

if (!existsSync(entry)) {
  console.error('Compiled UI not found. Run `npm install && npm run build` inside refund-ink/ first.');
  process.exit(1);
}

import(pathToFileURL(entry).href).catch(error => {
  console.error(error);
  process.exit(1);
});
