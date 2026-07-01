/**
 * Body-driven media + collection blocks. Everything is written in the markdown
 * body — nothing in frontmatter, no per-page rendering code.
 *
 *   :::gallery            wrap image/video embeds in a responsive grid
 *   ![[a.jpg]]
 *   ![[b.jpg]]
 *   :::
 *
 *   :::gallery{cols=2}    force a column count
 *
 *   ![[photo.jpg]]        a single image (Obsidian embed). ![[clip.mp4]] -> video.
 *   ![[photo.jpg|Caption]]  caption / placeholder label
 *
 *   ::list{collection=projects label="Projects"}   drop a collection's table inline
 *
 * Images that don't exist yet in /public render as labelled placeholder tiles,
 * so a gallery is useful before the real assets land.
 *
 * Requires remark-directive to run first (parses the ::: / :: syntax).
 */
import fs from 'node:fs';
import path from 'node:path';

const COLLECTION_ROUTES = { projects: '/new-studio', posts: '/research', archive: '/archive' };
const VID_EXT = /\.(mp4|webm|mov|m4v)$/i;
const EMBED_RE = /!\[\[([^\]]+?)\]\]/g;

const esc = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// minimal flat-frontmatter parser (the collection files are flat key: value)
function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const mm = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!mm) continue;
    const v = mm[2].trim();
    if (v === '') continue;
    if (v === 'true') data[mm[1]] = true;
    else if (v === 'false') data[mm[1]] = false;
    else data[mm[1]] = v.replace(/^["']|["']$/g, '');
  }
  return data;
}

function readCollection(contentRoot, name) {
  const dir = path.join(contentRoot, name);
  if (!fs.existsSync(dir)) return [];
  const showDrafts = process.env.NODE_ENV !== 'production';
  const items = [];
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.md')) continue;
    const fm = parseFrontmatter(fs.readFileSync(path.join(dir, file), 'utf8'));
    if (fm.draft === true && !showDrafts) continue;
    items.push({ slug: file.replace(/\.md$/, ''), ...fm });
  }
  items.sort(
    (a, b) =>
      Number(a.order ?? 99) - Number(b.order ?? 99) ||
      String(b.date || '').localeCompare(String(a.date || '')),
  );
  return items;
}

function listHTML(items, route, label) {
  const rows = items
    .map((it) => {
      const mid = it.role || it.summary || '';
      const year = it.date ? String(it.date).slice(0, 4) : '';
      const draftTag = it.draft === true ? '<em class="ix-draft"> · draft</em>' : '';
      return `<a href="${esc(route)}/${esc(it.slug)}"><span class="ix-t">${esc(it.title || it.slug)}${draftTag}</span><span class="ix-m">${esc(mid)}</span><span class="ix-y">${esc(year)}</span></a>`;
    })
    .join('');
  return `${label ? `<div class="seclabel">${esc(label)}</div>` : ''}<nav class="indexlist">${rows}</nav>`;
}

function resolveEmbed(target, opts) {
  const [rawFile, caption] = target.split('|').map((s) => s.trim());
  const url = rawFile.startsWith('/') || rawFile.startsWith('http') ? rawFile : `${opts.imageBase}/${rawFile}`;
  const isVideo = VID_EXT.test(rawFile);
  const exists = url.startsWith('/') ? fs.existsSync(path.join(opts.publicDir, url)) : true;
  const label = caption || rawFile.replace(/\.[^.]+$/, '');
  return { isVideo, url, exists, label };
}

// a cropped grid cell (used inside :::gallery)
function tileHTML(m) {
  if (m.isVideo) return `<figure class="shot"><video class="media-video" controls src="${esc(m.url)}"></video></figure>`;
  if (!m.exists) return `<figure class="shot"><div class="ph"><span class="cap">${esc(m.label)}</span></div></figure>`;
  return `<figure class="shot"><img src="${esc(m.url)}" alt="${esc(m.label)}"></figure>`;
}

// a standalone embed in flowing text (natural size, not cropped)
function singleHTML(m) {
  if (m.isVideo) return `<figure class="media-single"><video class="media-video" controls src="${esc(m.url)}"></video></figure>`;
  if (!m.exists) return `<figure class="media-single"><div class="ph"><span class="cap">${esc(m.label)}</span></div></figure>`;
  return `<figure class="media-single"><img src="${esc(m.url)}" alt="${esc(m.label)}"></figure>`;
}

// gather image/video embeds (and standard image nodes) from a subtree
function collectMedia(node, opts, out) {
  if (node.type === 'image') {
    out.push({ url: node.url, isVideo: VID_EXT.test(node.url), exists: true, label: node.alt || '' });
    return;
  }
  if (node.type === 'text' && node.value.includes('![[')) {
    let m;
    EMBED_RE.lastIndex = 0;
    while ((m = EMBED_RE.exec(node.value))) out.push(resolveEmbed(m[1], opts));
    return;
  }
  if (node.children) for (const c of node.children) collectMedia(c, opts, out);
}

export default function remarkBlocks(options = {}) {
  const opts = {
    contentRoot: options.contentRoot || 'src/content',
    imageBase: options.imageBase || '/images',
    publicDir: options.publicDir || 'public',
  };

  return (tree) => walk(tree);

  function walk(node) {
    if (!node.children) return;
    const next = [];
    for (const child of node.children) {
      // ::list{collection=projects label="Projects"}
      if (child.type === 'leafDirective' && child.name === 'list') {
        const coll = child.attributes && child.attributes.collection;
        const route = COLLECTION_ROUTES[coll];
        if (route) {
          next.push({
            type: 'html',
            value: listHTML(readCollection(opts.contentRoot, coll), route, child.attributes.label),
          });
          continue;
        }
      }
      // :::gallery / :::grid{cols=N}
      if (child.type === 'containerDirective' && (child.name === 'gallery' || child.name === 'grid')) {
        const media = [];
        collectMedia(child, opts, media);
        const cols = child.attributes && child.attributes.cols;
        const style = cols ? ` style="--cols:${esc(cols)}"` : '';
        next.push({ type: 'html', value: `<div class="gallery"${style}>${media.map(tileHTML).join('')}</div>` });
        continue;
      }
      // ![[file]] single embeds inside flowing text
      if (child.type === 'text' && child.value.includes('![[')) {
        next.push(...splitEmbeds(child.value));
        continue;
      }
      walk(child);
      next.push(child);
    }
    node.children = next;
  }

  function splitEmbeds(value) {
    const out = [];
    let last = 0;
    let m;
    EMBED_RE.lastIndex = 0;
    while ((m = EMBED_RE.exec(value))) {
      if (m.index > last) out.push({ type: 'text', value: value.slice(last, m.index) });
      out.push({ type: 'html', value: singleHTML(resolveEmbed(m[1], opts)) });
      last = m.index + m[0].length;
    }
    if (last < value.length) out.push({ type: 'text', value: value.slice(last) });
    return out;
  }
}
