# studyy — Premium revision platform

## Goal
Build the complete mock-data MVP from the uploaded brief as **studyy**: a calm, polished revision website for browsing past papers, topical questions, mark schemes, and saved resources.

## Experience
- Apply the exact light editorial direction from the brief: warm off-white background, charcoal accents, Libre Baskerville headings, DM Sans interface text, restrained borders, small corner radii, and subtle motion.
- Add a sticky shared navigation bar, responsive mobile menu, global command-style search, footer, breadcrumbs, filters, populated empty states, and bookmark interactions stored locally for the MVP.
- Keep every screen responsive, readable, and touch-friendly without dashboard clutter, strong gradients, or excessive animation.

## Pages
- **Home:** searchable introduction, qualification choices, popular subjects, and a topical-practice feature.
- **Past papers:** filterable subject catalogue, qualification view, subject/year/session drill-down, paired question papers and mark schemes, and paper details.
- **Topicals:** subject catalogue, topic list, filterable question results, and linked mark schemes.
- **Bookmarks:** grouped saved papers, topics, and questions with useful empty states.
- Add original, route-specific titles and descriptions for all public pages.

## Data and interaction
- Create realistic local TypeScript mock data for qualifications, boards, subjects, years, sessions, resources, topics, questions, and starter bookmarks.
- Make search, filters, mobile navigation, links, viewing actions, downloads, and bookmarks behave convincingly within the mock MVP.
- Use typed dynamic routes and reusable page patterns so all requested URLs work directly.

## Technical details
- Keep the existing TanStack Start architecture while using React, TypeScript, Tailwind CSS, Lucide icons, and existing UI dependencies.
- Define all colors, fonts, shadows, spacing roles, and animations as semantic design tokens in the global design system.
- Use shared components for navigation, page headers, search, cards, resource rows, filters, breadcrumbs, and footer.
- Record the project’s reusable architecture decisions in `AGENTS.md`.
- Verify the central browse-to-paper and topical-to-question flows on desktop and mobile, then confirm the preview has no build or runtime errors.
