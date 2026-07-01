import { defineConfig } from 'astro/config';
import fs from 'node:fs';
import remarkDirective from 'remark-directive';
import remarkBlocks from './remark-blocks.mjs';
import remarkWikilinks from './remark-wikilinks.mjs';

// Build the slug -> route map for [[wikilinks]] by scanning content folders.
// New files need a dev-server restart to be picked up here.
function slugMap() {
  const map = {};
  const add = (dir, route) => {
    if (!fs.existsSync(dir)) return;
    for (const file of fs.readdirSync(dir)) {
      if (!file.endsWith('.md')) continue;
      const slug = file.replace(/\.md$/, '');
      map[slug.toLowerCase()] = route(slug);
    }
  };
  add('src/content/sections', (s) => (s === 'home' ? '/' : `/${s}`));
  add('src/content/projects', (s) => `/new-studio/${s}`);
  add('src/content/posts', (s) => `/research/${s}`);
  add('src/content/archive', (s) => `/archive/${s}`);
  return map;
}

export default defineConfig({
  server: { port: 4323 },
  markdown: {
    remarkPlugins: [
      remarkDirective,
      [remarkBlocks, { contentRoot: 'src/content', imageBase: '/images', publicDir: 'public' }],
      [remarkWikilinks, slugMap()],
    ],
  },
});
