import { createFileRoute } from "@tanstack/react-router";
import { allCatalogSubjects } from "@/data/catalog";

// Sitemap index: one child sitemap per subject keeps each file far below the 50,000 URL limit
// and picks up new subjects automatically whenever the catalog is rebuilt.
function sitemapIndex({ request }: { request: Request }) {
  const origin = new URL(request.url).origin;
  const entries = [
    `${origin}/sitemaps/pages.xml`,
    ...allCatalogSubjects().map((s) => `${origin}/sitemaps/${s.level}/${s.code}.xml`),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((loc) => `  <sitemap><loc>${loc}</loc></sitemap>`).join("\n")}
</sitemapindex>`;
  return new Response(body, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}

export const Route = createFileRoute("/sitemap.xml")({
  server: { handlers: { GET: sitemapIndex } },
});
