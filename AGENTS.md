## AcePapers architecture
- Past paper data is generated JSON in `src/data/catalog` (rebuild with `npm run catalog`, read through `src/data/catalog.ts`), and PDFs are served through the `/files/$level/$code/$file` route. Topicals are still local typed mock data.
- Use semantic CSS tokens and shared components for the warm editorial visual system so every resource page stays consistent.
