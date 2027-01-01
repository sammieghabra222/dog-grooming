import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Everything ends up in one HTML file, so the game can be hosted anywhere.
export default defineConfig({
  base: './',
  plugins: [viteSingleFile()],
  build: { assetsInlineLimit: 1e8, chunkSizeWarningLimit: 5000 },
  assetsInclude: ['**/*.bin'],
});
