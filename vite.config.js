import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  clearScreen: false,
  root: resolve(__dirname, 'src'),
  publicDir: resolve(__dirname, 'assets'),
  server: {
    port: 1420,
    strictPort: true,
  },
  build: {
    target: 'es2021',
    minify: 'esbuild',
    sourcemap: false,
    outDir: resolve(__dirname, 'dist'),
    emptyOutDir: true,
  },
});
