// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://uosddnb.github.io', // Change to https://www.ddnetbio.com once the custom domain is live
  base: '/DDNB_website/', // Required for GitHub Pages deployment
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
  trailingSlash: 'always'
});
