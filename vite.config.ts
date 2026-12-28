import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths, so the build also works from a sub-folder such as GitHub Pages.
  base: './',
  // Phaser alone is about 1.5 MB before compression.
  build: { chunkSizeWarningLimit: 2000 },
});
