import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Caminhos relativos permitem publicar em domínio próprio ou em subpastas,
  // incluindo o caminho de projeto usado pelo GitHub Pages.
  base: './',
  plugins: [react(), tailwindcss()],
});
