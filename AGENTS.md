<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## AcePapers architecture
- Past paper data is generated JSON in `src/data/catalog` (rebuild with `npm run catalog`, read through `src/data/catalog.ts`), and PDFs are served through the `/files/$level/$code/$file` route. Topicals are still local typed mock data.
- Use semantic CSS tokens and shared components for the warm editorial visual system so every resource page stays consistent.
