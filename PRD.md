# PRD: New Systems Landing Page Prototype

## 1. Summary

Build a single-page studio portfolio landing page for New Systems, restyled to match the visual language of their brief/docs tool at `docs.newsystems.ca`. The goal is a clean, content-first prototype that nails the look and feel, with real content slotted in by Tommy. This is a prototype, not production: prioritize fidelity to the reference aesthetic and clean structure over completeness.

Reference for styling: https://docs.newsystems.ca/b/9c02713dc195/

## 2. Goals and non-goals

### Goals
- A single scrollable landing page that reads as a New Systems studio portfolio.
- Visual styling extracted from the live New Systems docs site so colors, fonts, and spacing match precisely.
- Real content provided by Tommy, dropped into clearly marked, easy-to-edit slots.
- Built in Astro so it can graduate beyond a prototype if it works.

### Non-goals
- No CMS, no Are.na integration, no dynamic data fetching.
- No multi-page routing (single page only for this round).
- No backend, forms-processing, or analytics.
- No production deploy pipeline (local dev is enough; Netlify later if it sticks).

## 3. Audience and purpose

Primary visitor: a prospective client or collaborator evaluating New Systems. The page should establish who the studio is, show the work, convey the approach, and make it easy to get in touch. Credibility and aesthetic feel are the point.

## 4. Tech stack and location

- Framework: Astro 5.x (matches Tommy's existing tommytrinh.me setup).
- Location: `~/Documents/Dev/new-systems-prototype` (standalone project, this folder).
- Dev server: `npm run dev`.
- Single route: `/` only.
- Plain static output. No server-side runtime.

## 5. Styling: extract from the live reference

Before building, extract the real design tokens from the live New Systems docs page rather than approximating. Steps for the implementer:

1. Pull the rendered page and its linked stylesheets from `docs.newsystems.ca/b/9c02713dc195/` (the page renders content dynamically, so inspect the loaded CSS, not just the initial HTML). Use a headless fetch or browser inspection to read computed styles.
2. Capture exact values for:
   - Color palette: background, text, borders, and accent colors. The reference uses a warm-to-cool accent set described as Cream, Gold, Coral, Blue, Teal. Record the actual hex values in use.
   - Typography: font families (and whether self-hosted or webfont), weights, sizes for headings vs body, line-height, letter-spacing.
   - Spacing scale: section padding, gaps, max content width, vertical rhythm.
   - Any distinctive treatments: contents-nav styling, numbered-section labels (the reference numbers sections 01 through 08), rule lines, logo placement.
3. Encode these as CSS custom properties (design tokens) in one global stylesheet so they are easy to tweak in one place.

If a value cannot be extracted cleanly, fall back to a close visual match and leave a comment marking it as approximate.

### Observed aesthetic (from the reference, to guide judgment)
- Professional minimalism. Content hierarchy over decoration.
- Generous whitespace separating sections.
- Numbered sections with a contents list near the top that links down the page.
- Logos in header and footer.
- Scannable, modular content blocks.

## 6. Page structure and sections

Single page, top to bottom. Each section is a clearly marked component or block so content slots are obvious.

1. Header / contents nav
   - New Systems logo/wordmark.
   - Optional contents list linking to the sections below, styled like the reference's numbered contents.

2. Hero / intro
   - Studio name.
   - One-line positioning statement.
   - Optional logo mark.

3. Work / projects
   - Grid or list of projects, each with an image and short label/title.
   - Layout should hold up with 3 to 8 items.

4. About / approach
   - Who New Systems is, how they work, services offered.

5. Contact / footer CTA
   - Call to action to get in touch.
   - Email and social links.
   - Footer logo, mirroring the reference's header/footer logo treatment.

## 7. Content handling

Content is real and supplied by Tommy. Until provided:
- Use clearly marked placeholder slots, for example `<!-- CONTENT: hero tagline -->` or obvious `TODO` copy.
- Keep all editable copy in an obvious location (either inline in the page component with clear comments, or a small `src/content` data file) so Tommy can swap it without touching layout code.
- For project images, reference a `public/images/` folder and use placeholder images until real assets arrive.

## 8. Responsive behavior

- Mobile-first, looks right from roughly 375px up to wide desktop.
- Single-column stack on mobile; the work grid can go multi-column on wider screens.
- Match the reference's generous spacing, tightening padding on small screens.

## 9. Acceptance criteria

- `npm run dev` serves a single landing page at `/`.
- Design tokens (colors, fonts, spacing) are extracted from the live reference and live in one stylesheet as CSS custom properties.
- All four content areas are present: hero, work, about, contact/footer.
- A contents nav and numbered-section feel echo the reference.
- Content lives in clearly marked, easy-to-edit slots.
- Page is responsive and readable on mobile and desktop.
- No console errors on load.

## 10. Open items for Tommy

- Provide final copy: studio one-liner, about/approach text, project titles and images, contact links.
- Confirm the logo/wordmark asset for header and footer.
- Confirm whether the contents nav should list sections by number (01, 02, ...) like the reference, or stay minimal.
