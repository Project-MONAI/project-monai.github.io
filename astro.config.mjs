import { defineConfig } from 'astro/config';
import fs from 'node:fs';
import path from 'node:path';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import mdTwins from './src/integrations/md-twins';
import llmsTxt from './src/integrations/llms-txt';

const SITE = 'https://project-monai.github.io';

// Redirect-only pages (a `metaRefresh` frontmatter key or a raw
// <meta http-equiv="refresh">) are left out of the sitemap.
function findRedirectPages(dir, base = '') {
  const found = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) found.push(...findRedirectPages(path.join(dir, e.name), rel));
    else if (/\.(astro|mdx?)$/.test(e.name)) {
      const src = fs.readFileSync(path.join(dir, e.name), 'utf8');
      if (/\bmetaRefresh\s*:|http-equiv="refresh"/.test(src)) found.push(rel.replace(/\.(astro|mdx?)$/, ''));
    }
  }
  return found;
}
const redirectUrls = new Set(findRedirectPages('./src/pages').map((p) => `${SITE}/${p}`));

export default defineConfig({
  site: SITE,
  outDir: './dist',
  publicDir: './public',
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !redirectUrls.has(page.replace(/\/$/, '')),
      // build.format 'file' emits core.html etc.; list the same .html URLs the
      // canonical tags use instead of the extensionless defaults.
      serialize: (item) => {
        const url = new URL(item.url);
        if (url.pathname !== '/' && !url.pathname.endsWith('.html')) {
          url.pathname = url.pathname.replace(/\/$/, '') + '.html';
        }
        return { ...item, url: url.href };
      },
    }),
    mdTwins(),
    llmsTxt(),
  ],
  build: {
    format: 'file',
  },
  // Astro 7 defaults to 'jsx', which drops whitespace between inline elements.
  compressHTML: true,
});
