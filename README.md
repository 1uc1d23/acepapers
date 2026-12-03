# AcePapers

**Free past papers and mark schemes for IGCSE, O Level, A Level and GCSE, all in one place.**

🌐 **Live site:** [acepapers.pages.dev](https://acepapers.pages.dev/)

AcePapers is a fast, clean study site for students revising for Cambridge and AQA exams. Browse by qualification and subject, open question papers with their matching mark schemes and inserts, and bookmark the ones you want to come back to.

## Features

- **13,800+ past papers** across 66 subjects
  - IGCSE: 25 subjects
  - A Level: 15 subjects
  - O Level: 12 subjects
  - GCSE (AQA): 14 subjects
- **Paired documents**: every question paper links to its mark scheme and insert
- **Browse by session**: Feb/Mar, May/Jun and Oct/Nov, grouped by paper and variant
- **In-browser PDF viewer** with proper tab titles, plus one-click downloads
- **Bookmarks** saved locally in your browser, with no account needed
- **Topical practice** pages, organised by subject and topic
- **SEO-ready**: server-rendered pages, canonical links, structured data, `robots.txt` and per-level XML sitemaps
- **Warm editorial design** that is responsive on desktop and mobile

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | [TanStack Start](https://tanstack.com/start) (React 19, file-based routing, SSR) |
| Styling | Tailwind CSS v4, Radix UI primitives, lucide icons |
| Build | Vite, Nitro |
| Hosting | Cloudflare Pages / Workers |

## Project structure

```
src/
  routes/          # Pages and server routes (papers, paper viewer, topicals, bookmarks, sitemaps)
  components/      # Shared UI and the design system
  data/
    catalog/       # Generated past-paper catalog (JSON, one file per subject)
    catalog.ts     # Typed access to the catalog
    sitemap.ts     # Sitemap helpers
scripts/
  build-catalog.mjs  # Regenerates src/data/catalog
public/            # Static assets
```

## Getting started

You need Node.js 22 or newer.

```sh
git clone https://github.com/1uc1d23/acepapers.git
cd acepapers
npm install
cp .env.example .env   # then fill in the values
npm run dev
```

### Environment variables

| Variable | Scope | Purpose |
| --- | --- | --- |
| `FILE_SOURCE` | Server only | Origin that PDF files are proxied from. Keep it out of the client: never give it a `VITE_` prefix. |
| `VITE_SITE_URL` | Public | Canonical site origin used for SEO links (for example `https://acepapers.pages.dev`). |

In production, set these as environment variables or secrets in Cloudflare.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server |
| `npm run build` | Builds for production |
| `npm run preview` | Previews the production build |
| `npm run catalog` | Rebuilds the past-paper catalog (needs `FILE_SOURCE`) |
| `npm run lint` | Lints the code |
| `npm run format` | Formats the code with Prettier |

## Disclaimer

AcePapers is an independent study resource. It is not affiliated with or endorsed by Cambridge International Education or AQA. All past papers and mark schemes remain the copyright of their respective exam boards.
