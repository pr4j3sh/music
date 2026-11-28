import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // @strudel/web is a big bundle; that's expected for an audio engine.
    chunkSizeWarningLimit: 2000,
  },
});
