import {cpSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {defineConfig} from 'vite';
import {renderEditorialPricing} from './pricing.mjs';

let mediaSource;
let mediaDestination;

export default defineConfig({
  publicDir: false,
  build: {assetsInlineLimit: 0},
  plugins: [{
    name: 'multi-static-landing',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const landing = readFileSync(new URL('./landing.html', import.meta.url), 'utf8');
        return html.replace('<!-- STATIC_LANDING -->', landing.replace('<!-- EDITORIAL_PRICING -->', renderEditorialPricing()));
      },
    },
    configResolved(config) {
      mediaSource = resolve(config.root, 'media');
      mediaDestination = resolve(config.root, config.build.outDir, 'media');
    },
    closeBundle() {
      cpSync(mediaSource, mediaDestination, {recursive: true});
    },
  }],
});
