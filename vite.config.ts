import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  build: {
    chunkSizeWarningLimit: 1000, // the content chunk is ~100 lessons of text
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/tone/')) return 'tone';
          if (id.includes('node_modules/tonal') || id.includes('node_modules/@tonal') || id.includes('@tonejs/midi')) return 'theory';
          if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return 'react';
          if (id.split('\\').join('/').includes('/src/content/')) return 'content';
        },
      },
    },
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
