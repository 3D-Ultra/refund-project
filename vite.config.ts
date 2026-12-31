import {fileURLToPath} from 'node:url';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

const assetsDir = fileURLToPath(new URL('./assets', import.meta.url));

export default defineConfig({
  root: 'web',
  base: './',
  plugins: [react()],
  publicDir: assetsDir,
  build: {
    outDir: '../site',
    emptyOutDir: true,
  },
});
