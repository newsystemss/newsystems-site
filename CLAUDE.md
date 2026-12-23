# CLAUDE.md — New

Canonical spec for the New website. Every session must follow this. If you change
a rule here, update this file in the same change so it stays the source of truth.

Writing rule: no em-dashes and no double hyphens in prose (files, commits, notes).
Use periods, commas, colons, or parentheses. CSS custom properties (`--text-w`)
and CLI flags (`npm run dev`) are code and stay as written.

## What this is

The real website for **New**, a media company. It is a static Astro site whose
content is authored as Obsidian markdown. The whole team reads, writes, and
publishes from an Obsidian vault (this repo). This is the production site.

Mission: New is a media company focused on revealing depth. We take subjects the
world thinks it already understands and show them in ways that make you feel like
you are seeing them for the first time.

Primary audience: the people who experience the work (watch, read, listen). The
site is a front door to the company's arms.

Aesthetic north star: the New Systems brief tool at docs.newsystems.ca. Black,
editorial, cinematic. A small monospace catalog nav, light sans body, hairline
rules, generous space.

## The company and its arms (content map)

| Nav item | What it is | Route |
|----------|-----------|-------|
| New (home) | Company overview + the arms | `/` |
| New Studio | Works directly with individuals and companies at the frontier of their domains, helping them express their vision through filmmaking. Has Projects. | `/new-studio` |
| The Other Stuff | Long-form conversations exploring the development of the modern world and different sides of interesting people, hosted by @internetVin. The Other Stuff Podcast. | `/the-other-stuff` |
| Research | Writing, notes, and essays. Has Posts. | `/research` |
| Archive | Older and one-off work. Holds New Demos and New Builds. | `/archive` |

Within the Archive:
- **New Demos**: an event series in Toronto showcasing unique creations in art, technology, games, food, and more.
- **New Builds**: a multidisciplinary hackathon that combines intensive project development with new team formation mechanics inspired by the NBA Draft.

## Invariant 1: page structure

- **Persistent header** (fixed, top-left, `Nav.astro`): a row of monospace nav
  items (New, New Studio, The Other Stuff, Research, Archive) with no
  numbering, then a line directly below it with the email and location
  (`HELLO@NEWSYSTEMS.CA  TORONTO`). The active nav item brightens; it stays active
  on child routes.
- **Content top offset** is the same on every page: the title sits at `--pt`
  (112px) below the top. Do not center content vertically on sub-pages. The one
  exception is the homepage cover and arm slides, which are top-aligned to the
  same offset.
- **No back-links.** The nav is the only way back; every arm's parent is in the nav.
- **Homepage** (`src/pages/index.astro`): a scroll-snap deck. Slide 0 is the
  cover (wordmark + tagline). Then one top-aligned overview slide per arm flagged
  `arm: true`, each showing the arm name, its `summary`, and an `Enter ->` link.
- **Section pages** (New Studio, The Other Stuff, Research, Archive)
  all render through one component, `SectionPage.astro`: title, lead (`summary`),
  then the body. There is NO per-page rendering logic. Grids and tables live in
  the body as directives (see Invariant 3).
- **Detail pages** (a project, a post, an archive item) render title, a mono meta
  line, then the body.

Routes:

```
/                         home (deck)
/new-studio               section     ::list{collection=projects}
/new-studio/<slug>        project detail
/the-other-stuff          section
/research                 section     ::list{collection=posts}
/research/<slug>          post detail
/archive                  section     ::list{collection=archive}
/archive/<slug>           archive item detail (new-demos, new-builds)
```

## Invariant 2: type, color, spacing, width

All defined as tokens at the top of `src/styles/global.css`. Never introduce a
new size, color, or ad-hoc margin. Point new rules at these tokens.

**Fonts**
- Sans: `--font` = Arial, Helvetica Neue, Helvetica, sans-serif.
- Mono: `--mono` = SF Mono, SFMono-Regular, ui-monospace, Menlo, Consolas, monospace.

**Type: four roles only**
| Role | Token | Value | Style | Used for |
|------|-------|-------|-------|----------|
| h1 | `--t-h1` | clamp(22px, 2.3vw, 26px) | sans, UPPERCASE | page titles, wordmark |
| h2 | `--t-h2` | 17px | sans, UPPERCASE | in-body subheadings |
| body | `--t-body` | 15px | sans, sentence case | all prose |
| caption | `--t-caption` | 11px | mono, UPPERCASE | nav, labels, meta, dates, page counter |

Body line-height is `--lh` (1.5). Subtitles and leads are body, not titles.

**Color tiers** (this is the consistency that keeps getting flagged, hold it)
| Token | Value | Used for |
|-------|-------|----------|
| `--ink` | #eaeae8 | page titles (h1/h2) and hover/active states ONLY |
| `--body` | #bdbdbb | ALL readable text: paragraphs, leads, summaries, table row titles, table descriptions, links |
| `--mute` | #9a9a95 | mono labels, inactive nav |
| `--faint` | #74746f | smallest mono chrome: dates, page counter, meta, year |
| `--flag` | #e3b24c | gold accent, emphasis / draft flags only |
| `--bg` | #000 | background |
| `--line` | rgba(255,255,255,.14) | hairline borders |
| `--panel` | #0a0a0a | image/tile backing |

Rule: any text a reader reads is `--body`, except h1/h2 which are `--ink`. Links
rest at `--body` and brighten to `--ink` on hover.

**Spacing** (`--sp-1` 8, `--sp-2` 12, `--sp-3` 22, `--sp-p` 10 paragraph gap,
`--sp-section` 42 divider). Keep it tight and shared.

**Width model**
- `--gx` (34px): the left gutter. All content left-aligns here, flush with the nav.
- `--text-w` (424px): the prose column. It ends at the right edge of "Archive" in
  the nav. All prose caps here.
- `--media-w` (1000px): media, galleries, and tables extend wider, to the right of
  the text column. Page containers cap here.
- `--pt` (112px) / `--pt-wrap` (142px when the header wraps): the content top offset.

## Invariant 3: media and content are body-driven

Nothing page-specific goes in frontmatter. Frontmatter is metadata only. All media
and tables are written in the note body with directives, handled by
`remark-blocks.mjs` (which needs `remark-directive` to parse the syntax).

- Single image or video (Obsidian embed): `![[photo.jpg]]`, `![[photo.jpg|Caption]]`, `![[clip.mp4]]`.
- Gallery grid: a `:::gallery` block wrapping embeds. `:::gallery{cols=2}` forces columns.
- Collection table, inline anywhere: `::list{collection=projects label="Projects"}`
  (collections: `projects`, `posts`, `archive`).

Images resolve from `public/images/`. An embed whose file is not there yet renders
as a labelled placeholder tile, so a gallery is useful before assets land.

Never add a frontmatter media list or per-page grid/table rendering code. If a page
needs a grid or a table, it goes in the body as a directive.

## Content model and frontmatter

The repo is the Obsidian vault. Content lives under `src/content/`:

```
sections/   one note per nav page: home, new-studio,
            the-other-stuff, research, archive
projects/   one note per project -> /new-studio/<slug>
posts/      one note per post    -> /research/<slug>
archive/    new-demos, new-builds -> /archive/<slug>
```

Filename is the slug. `order` sets nav and list order. `draft: true` hides from the
live build but still shows in `npm run dev`.

Frontmatter fields:
- Section note: `title`, `nav`, `order`, `arm` (feature on homepage), `summary`,
  `links` (external link row), `draft`. The `home` note adds `brand`, `tagline`,
  `dateline`, `email`, `location`.
- Project: `title`, `role`, `date`, `summary`, `cover`, `order`, `draft`.
- Post: `title`, `date`, `summary`, `draft`.
- Archive item: `title`, `nav`, `order`, `summary`, `date`, `draft`.

Wikilinks: `[[slug]]` or `[[slug|label]]` resolve to the right nested route across
all four folders. After adding a brand new file, restart `npm run dev` once so the
nav and the wikilink map register it.

## Editing content from Obsidian (the team workflow)

1. Open the repo folder as an Obsidian vault.
2. Edit or add notes under `src/content/`. Text goes in the body. Media and tables
   go in the body as directives. Metadata goes in frontmatter.
3. Add images by dropping files into `public/images/` and embedding them.
4. Publish with the Obsidian Git plugin: run "Commit-and-sync". It pushes to
   `main`, which triggers a Netlify rebuild.

## Build, deploy, and git state

- Dev: `npm run dev` at http://localhost:4323. Build: `npm run build` to `./dist`.
- Static output. No server, no CMS, no database. Keep it that way unless a real
  need appears; reach for a Netlify Function only for an isolated dynamic bit.
- GitHub repo: `newsystemss/newsystems-site`, pushed. This machine pushes via
  the `gh` account `t0mmytr1nh` (it has org access). `fr0mn3w` does not.
- The live newsystems.ca is NOT this repo: it is served from `newsystemss/website`
  (an Obsidian vault the team backs up with Obsidian Git, not cloned on this Mac).
  New Stadium was removed from both on 2026-12-23 when New moved out of the space,
  and brief.newsystems.ca (`new-stadium-brief`) now redirects to newsystems.ca.
- Netlify: NOT connected yet. When wiring it: import the GitHub repo, build command
  `npm run build`, publish directory `dist`, deploy on push to `main`.

## Key files

| File | Purpose |
|------|---------|
| `src/styles/global.css` | All tokens and layout. The design system lives here. |
| `src/layouts/BaseLayout.astro` | Shell: head, Nav, slot. |
| `src/components/Nav.astro` | Fixed header: nav row + email/location line. |
| `src/components/SectionPage.astro` | Generic section renderer (title + lead + body). |
| `src/pages/index.astro` | Homepage deck (cover + arm overview slides). |
| `src/pages/*/index.astro` | Section pages (all delegate to SectionPage). |
| `src/pages/*/[slug].astro` | Detail pages for projects, posts, archive items. |
| `src/content.config.ts` | Collection schemas. |
| `remark-blocks.mjs` | Body directives: gallery, list, embeds. |
| `remark-wikilinks.mjs` | `[[wikilink]]` resolver. |
| `astro.config.mjs` | Builds the slug map, wires the remark plugins. |
| `src/lib/format.ts` | Date helpers. |

## Rules for Claude

- Preserve the four type roles and the color tiers. Do not add sizes or colors.
- All readable text is `--body`. Only h1/h2 are `--ink`.
- Media and tables go in the body via directives. Never frontmatter media lists,
  never per-page grid/table code.
- Every page's title sits at `--pt`; all content left-aligns at `--gx`; prose caps
  at `--text-w`, media at `--media-w`.
- No em-dashes or double hyphens in prose, content, or commit messages.
- The markdown renderer is not sanitized. Content is trusted local only.
- Verify visible changes in the preview and run `npm run build` before saying done.
- Commit or push only when asked.

## Known gaps and roadmap

- Netlify is not connected. Site is on GitHub but not hosted yet.
- Arm bodies are still partly placeholder. Real one-line definitions are in the
  arms table above; write them into the section notes and flesh out each arm's page.
- `links` still lives in frontmatter. Could move into the body as a directive for
  full body-driven consistency.
- Embedded `::list` refreshes when its host page re-transforms. In `npm run dev`,
  re-save the section note (or restart) after changing a collection to see new rows.
- Some legacy CSS blocks in `global.css` are unused (toc, fitslide, board, frame,
  scopelist, credits, poststream, photogrid, prose, coverfoot, backlink, indexwrap).
  Safe to delete when convenient.
- No search or RSS yet.

## Notes

- Created 2026-07-01. Site framework built across a prior session (structure,
  four-role type system, color tiers, width model, body-driven directive media).
