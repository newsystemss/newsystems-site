# New (prototype)

A static site for New, a company of several arms (a studio, a show, and more).
Content is written as Obsidian-style markdown notes, so the whole team can read,
write, and publish from inside Obsidian. No database, no server.

Styling is lifted from the New Systems brief tool (docs.newsystems.ca): black
background, light Arial headings, hairline rules, gold accent reserved for
emphasis. The top-left nav uses a small monospace catalog treatment.

## Run it

```bash
npm install
npm run dev      # http://localhost:4323
npm run build    # static output to ./dist
```

## Site map

```
New (home, /)            company + arms overview (masthead)
New Studio  /new-studio  explainer + links + projects   -> project page each
New Stadium /new-stadium explainer + links + photos
The Other Stuff          standalone page
Research    /research    explainer + writing posts       -> post page each
Archive     /archive     New Demos + New Builds           -> page each
```

The top-left nav lists the six sections; the active one brightens.

## How content works

The repo is the Obsidian vault. Open this whole folder as a vault in Obsidian.
Everything you edit lives under `src/content/`, split into four kinds of note:

```
src/content/
  sections/      top-level nav pages (one note each)
    home.md             -> the homepage masthead + overview
    new-studio.md       -> /new-studio   (arm)
    new-stadium.md      -> /new-stadium  (arm)
    the-other-stuff.md  -> /the-other-stuff (arm)
    research.md         -> /research     (intro for the posts list)
    archive.md          -> /archive      (intro for the archive list)
  projects/      one note per project -> /new-studio/<slug>
  posts/         one note per post    -> /research/<slug>
  archive/       new-demos.md, new-builds.md -> /archive/<slug>
```

The filename is the URL slug. Nav and list order are set by `order`.

### Section frontmatter

A nav section (`sections/`):

```yaml
---
title: New Studio          # page + section heading
nav: New Studio            # nav label (optional; defaults to title)
order: 1                   # position in the nav
arm: true                  # featured as an "arm" on the homepage overview
summary: One line shown on the homepage and under the page title.
links:                     # optional external links row
  - { label: Instagram, href: https://instagram.com }
draft: false
---

Explainer body in markdown.
```

`home.md` adds masthead fields: `brand`, `tagline`, `dateline`, `email`.
`new-stadium.md` adds a `photos:` list (`- { caption: ..., src: /images/... }`);
omit `src` to render a placeholder tile.

### Project / post / archive frontmatter

```yaml
# projects/<slug>.md
---
title: The Bazaar
role: Animation · 2026     # shown as the project meta line
date: 2026-03-01
summary: One line for the listing.
order: 1
draft: false
---
```

Posts use `title`, `date`, `summary`, `draft`. Archive items use `title`,
`order`, `summary`, `draft`.

### Add things

- New arm/nav page: add a note to `sections/` with `title` + `order` (+ `arm: true`
  to feature it on the homepage).
- New project: add a note to `projects/`. It lists on `/new-studio` and gets its
  own page automatically.
- New post: add a note to `posts/`. Lists on `/research`.

After adding a brand new note, restart `npm run dev` once so the nav and the
`[[wikilink]]` map pick it up.

### Linking between notes

Use Obsidian wikilinks. They resolve to the right page by filename:

- `[[new-studio]]` links to `/new-studio`, shown as "New Studio"
- `[[the-other-stuff|the show]]` links there but shows "the show"

After adding a brand new note, restart `npm run dev` once so the link map
registers it.

### Drafts

Set `draft: true` to keep a note off the live site. Drafts still show while
running `npm run dev`, so you can preview your own work. The production build
drops them. Set `draft: false` to publish.

### Images

Put images in `public/images/` and reference them as `/images/<file>` in the
body (`![alt](/images/<file>)`). A later pass can wire up Obsidian's
`![[file.png]]` attachment embeds directly.

## Publishing (team flow)

1. Edit notes in Obsidian.
2. Use the Obsidian Git community plugin to commit and push from inside Obsidian
   (no terminal). Push to the `main` branch.
3. A push to `main` triggers a Netlify build (`npm run build`) and deploys
   `./dist`.

To set up Obsidian Git: Settings > Community plugins > Browse > "Obsidian Git" >
Install > Enable. The folder is already a git repo (no remote yet).

## Structure

```
src/
  content/            # the vault (this is what you edit)
    sections/ projects/ posts/ archive/
  content.config.ts   # collection schemas (fields + draft flag)
  components/Nav.astro # top-left monospace catalog nav
  layouts/BaseLayout.astro
  pages/
    index.astro            # home: masthead + one overview section per arm
    new-studio/index + [slug]
    new-stadium/index
    the-other-stuff
    research/index + [slug]
    archive/index + [slug]
  lib/format.ts       # date helpers
  styles/global.css   # design tokens + all layout
remark-wikilinks.mjs  # [[wikilink]] -> route resolver
astro.config.mjs      # builds the slug map, wires the wikilink plugin
```
