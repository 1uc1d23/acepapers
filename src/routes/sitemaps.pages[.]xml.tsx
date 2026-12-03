import { createFileRoute } from "@tanstack/react-router";
import { allCatalogSubjects } from "@/data/catalog";
import { sitemapResponse } from "@/data/sitemap";
import { qualifications } from "@/data/study-data";

// The browse pages: home, qualification levels, and every subject listing.
function pagesSitemap({ request }: { request: Request }) {
  const origin = new URL(request.url).origin;
  return sitemapResponse([
    { loc: `${origin}/`, priority: "1.0" },
    { loc: `${origin}/papers`, priority: "0.9" },
    ...qualifications.map((q) => ({ loc: `${origin}/papers/${q.slug}`, priority: "0.9" })),
    ...allCatalogSubjects().map((s) => ({
      loc: `${origin}/papers/${s.level}/${s.boardSlug}/${s.slug}`,
      priority: "0.8",
    })),
  ]);
}

export const Route = createFileRoute("/sitemaps/pages.xml")({
  server: { handlers: { GET: pagesSitemap } },
});
