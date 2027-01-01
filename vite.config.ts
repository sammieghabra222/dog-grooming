import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Code, styles and fonts end up in one HTML file. Dog models stay beside it in dogs/, and load when chosen.
export default defineConfig({
  base: './',
  plugins: [viteSingleFile()],
  build: { chunkSizeWarningLimit: 5000 },
});
