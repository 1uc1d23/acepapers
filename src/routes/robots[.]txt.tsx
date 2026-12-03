import { createFileRoute } from "@tanstack/react-router";

// Served dynamically so the Sitemap line always carries the deployed domain.
function robots({ request }: { request: Request }) {
  const origin = new URL(request.url).origin;
  const body = `User-agent: *
Allow: /
Disallow: /*?raw=
Disallow: /*?download=

Sitemap: ${origin}/sitemap.xml
`;
  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}

export const Route = createFileRoute("/robots.txt")({
  server: { handlers: { GET: robots } },
});
