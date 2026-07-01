# New

The website for **New**, a media company focused on revealing depth. We take
subjects the world thinks it already understands and show them in ways that make
you feel like you are seeing them for the first time.

The site is a static Astro build. All content is written as Obsidian markdown, so
the whole team can read, write, and publish from an Obsidian vault (this repo).
No CMS, no database. Styling is editorial and cinematic: black background, a small
monospace catalog nav, light sans body, hairline rules.

> For the full canonical spec (structure, type and color tokens, media rules,
> conventions every change must follow), see [CLAUDE.md](./CLAUDE.md). This README
> is the overview and the day-to-day editing guide.

## The arms

New is a company of several arms. The site is a front door to each.

| Arm | What it is |
|-----|-----------|
| **New Studio** | Works directly with individuals and companies at the frontier of their domains, helping them express their vision through filmmaking. |
| **New Stadium** | Our physical space at 83 Walnut Avenue, Toronto. A collaborative third space where creatives, technologists, and academics host their own events and programming. |
| **The Other Stuff** | Long-form conversations exploring the modern world and different sides of interesting people, hosted by @internetVin. The Other Stuff Podcast. |
| **Research** | Writing, notes, and essays. |
| **Archive** | Older and one-off work: New Demos (a Toronto event series showcasing art, technology, games, food, and more) and New Builds (a multidisciplinary hackathon with team formation inspired by the NBA Draft). |

## Run it

```bash
npm install
npm run dev      # http://localhost:4323
npm run build    # static output to ./dist
```

## Site map

```
New (home, /)            company + arms overview
New Studio  /new-studio  filmmaking work + Projects
New Stadium /new-stadium the space + Photos
The Other Stuff          the podcast
Research    /research    Writing
Archive     /archive     New Demos + New Builds
```

The top-left nav lists the six sections. Projects, posts, and archive items each
get their own page under the relevant section.

## Editing content

The repo is the Obsidian vault. Open this folder as a vault in Obsidian.
Everything you edit lives under `src/content/`:

```
src/content/
  sections/      one note per nav page (home, new-studio, new-stadium,
                 the-other-stuff, research, archive)
  projects/      one note per project  -> /new-studio/<slug>
  posts/         one note per post     -> /research/<slug>
  archive/       new-demos, new-builds -> /archive/<slug>
```

The filename is the URL slug. `order` sets the order. Text goes in the body,
metadata in the frontmatter.

### Frontmatter (metadata only)

```yaml
---
title: New Studio          # page + section heading
nav: New Studio            # nav label (optional)
order: 1                   # position in nav / lists
arm: true                  # feature on the homepage overview
summary: One line shown on the homepage and under the page title.
links:                     # optional external link row
  - { label: Instagram, href: https://instagram.com }
draft: false               # true hides it from the live site
---
```

Projects add `role` and `date`. `home` adds `brand`, `tagline`, `email`,
`location`.

### Media and tables go in the body

Nothing about layout lives in frontmatter. Write it in the note body:

```
![[photo.jpg]]                     a single image
![[photo.jpg|A caption]]           captioned
![[clip.mp4]]                      a video

:::gallery                         a responsive grid of embeds
![[stadium-01.jpg]]
![[stadium-02.jpg]]
:::

:::gallery{cols=2}                 force a column count

::list{collection=projects label="Projects"}   drop a collection's table inline
::list{collection=posts label="Writing"}
::list{collection=archive label="Contents"}
```

Images resolve from `public/images/`. An embed whose file is not there yet shows a
labelled placeholder tile, so a gallery is useful before the photos land.

### Linking between notes

Obsidian wikilinks resolve to the right page by filename:

- `[[new-studio]]` links to `/new-studio`
- `[[the-other-stuff|the show]]` links there but shows "the show"

### Adding and drafting

- Add a project, post, or archive item: drop a new `.md` file in the folder. It
  lists automatically (where a `::list` for that collection appears) and gets its
  own page.
- After adding a brand new file, restart `npm run dev` once so the nav and links
  register it.
- `draft: true` keeps a note off the live site but visible in `npm run dev`.

## Publishing (team flow)

1. Edit notes in Obsidian.
2. Use the Obsidian Git plugin: run "Commit-and-sync". No terminal needed.
3. The push to `main` triggers a Netlify build and deploy.

Netlify is not connected yet. To wire it: import the GitHub repo, set build command
`npm run build` and publish directory `dist`.

## Structure

```
src/
  content/            the vault: sections, projects, posts, archive
  content.config.ts   collection schemas
  components/         Nav, SectionPage
  layouts/BaseLayout.astro
  pages/              home deck + section pages + detail pages
  lib/format.ts       date helpers
  styles/global.css   all design tokens and layout
remark-blocks.mjs     body directives (gallery, list, embeds)
remark-wikilinks.mjs  [[wikilink]] resolver
astro.config.mjs      slug map + remark plugins
```

## Notes

- Static Astro site, Obsidian-authored, published via Obsidian Git to Netlify.
- Repo: `newsystemss/newsystems-site`.
