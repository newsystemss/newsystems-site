/**
 * Obsidian-style [[wikilink]] support for markdown bodies.
 *
 * [[the-bazaar]]            -> link to /work/the-bazaar  (text: "The Bazaar")
 * [[the-bazaar|that film]] -> link to /work/the-bazaar  (text: "that film")
 *
 * The slug -> href map is built at config time (see astro.config.mjs) by
 * scanning the projects/ and writing/ folders. Image embeds (![[file.png]])
 * are left untouched.
 */
const RE = /(?<!!)\[\[([^\]|]+?)(?:\|([^\]]+?))?\]\]/g;

const titleOf = (slug) =>
  slug.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export default function remarkWikilinks(map = {}) {
  return (tree) => walk(tree);

  function walk(node) {
    if (!node.children) return;
    const next = [];
    for (const child of node.children) {
      if (child.type === 'text' && child.value.includes('[[')) {
        next.push(...split(child.value));
      } else {
        walk(child);
        next.push(child);
      }
    }
    node.children = next;
  }

  function split(value) {
    const out = [];
    let last = 0;
    let m;
    RE.lastIndex = 0;
    while ((m = RE.exec(value))) {
      if (m.index > last) out.push({ type: 'text', value: value.slice(last, m.index) });
      const target = m[1].trim();
      const label = (m[2] || '').trim();
      const href = map[target.toLowerCase()];
      if (href) {
        out.push({
          type: 'link',
          url: href,
          children: [{ type: 'text', value: label || titleOf(target) }],
        });
      } else {
        // unresolved link: render the label/target as plain text rather than breaking
        out.push({ type: 'text', value: label || titleOf(target) });
      }
      last = m.index + m[0].length;
    }
    if (last < value.length) out.push({ type: 'text', value: value.slice(last) });
    return out;
  }
}
