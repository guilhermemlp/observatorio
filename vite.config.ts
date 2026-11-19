import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Caminhos relativos: funciona igual em domínio próprio, no GitHub Pages
  // (que serve o app em /amparo/) e em qualquer subpasta.
  base: './',
  plugins: [react(), tailwindcss()],
});
