import { createFileRoute } from "@tanstack/react-router";
import { getLevelSubjects, loadSubjectDocumentIds } from "@/data/catalog";
import { sitemapResponse } from "@/data/sitemap";

// One sitemap per subject listing every paper page, read live from the catalog.
async function subjectSitemap({
  request,
  params,
}: {
  request: Request;
  params: { level: string; file: string };
}) {
  const origin = new URL(request.url).origin;

  const code = params.file.replace(/\.xml$/, "");
  if (code === params.file) return new Response("Not found", { status: 404 });

  const subject = getLevelSubjects(params.level).find((s) => s.code === code);
  const ids = subject ? await loadSubjectDocumentIds(subject.level, subject.code) : null;
  if (!subject || !ids) return new Response("Not found", { status: 404 });

  const urls = ids.map((id) => ({
    loc: `${origin}/paper/${encodeURIComponent(id)}`,
    priority: "0.7",
  }));
  return sitemapResponse(urls);
}

export const Route = createFileRoute("/sitemaps/$level/$file")({
  server: { handlers: { GET: subjectSitemap } },
});
