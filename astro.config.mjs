// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.ddnetbio.com',
  base: '/DDNB_website/', // Required for GitHub Pages deployment
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
  trailingSlash: 'always'
});
