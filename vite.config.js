
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react()],

  // Ruta para publicar en GitHub Pages
  base: '/TuCompra_EnRuta/',

  // Alias de archivos
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },

  // Configuracion de desarrollo local
  server: {
    host: '127.0.0.1',
    port: 5173,
    proxy: {
      '/track-order': 'http://localhost:3001',
      '/health': 'http://localhost:3001',
      '/document-types': 'http://localhost:3001',
    },
  },

  // Compilacion para produccion
  build: {
    outDir: 'dist',
  },
});
