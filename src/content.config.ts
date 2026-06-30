import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const linkItem = z.object({ label: z.string(), href: z.string() });

// Top-level nav pages, one note each. The `home` note feeds the homepage
// masthead; the rest are the nav items and their landing pages.
//   home, new-studio, new-stadium, the-other-stuff, research, archive
const sections = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/sections' }),
  schema: z.object({
    title: z.string(),
    nav: z.string().optional(), // nav label; defaults to title
    order: z.number().default(99),
    arm: z.boolean().default(false), // featured as a company "arm" on the homepage
    summary: z.string().optional(),
    draft: z.boolean().default(false),
    links: z.array(linkItem).optional(),
    // masthead fields (home only):
    brand: z.string().optional(),
    tagline: z.string().optional(),
    dateline: z.string().optional(),
    email: z.string().optional(),
    location: z.string().optional(),
    // photo gallery (new-stadium):
    photos: z
      .array(z.object({ caption: z.string().optional(), src: z.string().optional() }))
      .optional(),
  }),
});

// Projects belong to New Studio -> /new-studio/<slug>
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    role: z.string().optional(),
    date: z.coerce.date().optional(),
    summary: z.string().optional(),
    cover: z.string().optional(),
    order: z.number().optional(),
    draft: z.boolean().default(false),
  }),
});

// Writing posts belong to Research -> /research/<slug>
const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date().optional(),
    summary: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

// Archive items (New Demos, New Builds) -> /archive/<slug>
const archive = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/archive' }),
  schema: z.object({
    title: z.string(),
    nav: z.string().optional(),
    order: z.number().default(99),
    summary: z.string().optional(),
    date: z.coerce.date().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { sections, projects, posts, archive };
