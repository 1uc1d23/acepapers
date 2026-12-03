import { createFileRoute } from "@tanstack/react-router";
import { resolveFileUrl, SITE_URL } from "@/data/catalog";

const FORWARDED_HEADERS = ["content-type", "content-length", "content-range", "accept-ranges", "etag"];

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

// A PDF opened directly can't set its tab title or icon (browsers show its metadata title,
// often "Untitled"), so page navigations get a tiny HTML shell that frames the raw PDF.
function viewerPage(fileName: string, rawUrl: string) {
  const name = escapeHtml(fileName);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name}</title>
<link rel="icon" type="image/png" href="/assets/icon.png">
<link rel="canonical" href="${escapeHtml(paperPageUrl(fileName))}">
<style>html,body{margin:0;height:100%;background:#525659}iframe{display:block;width:100%;height:100%;border:0}</style>
</head>
<body><iframe src="${escapeHtml(rawUrl)}" title="${name}"></iframe></body>
</html>`;
}

// The /paper page is the one search engines should rank; the viewer and raw PDF defer to it.
function paperPageUrl(fileName: string) {
  return `${SITE_URL}/paper/${encodeURIComponent(fileName)}`;
}

function wantsViewerPage(request: Request, url: URL) {
  if (request.method !== "GET" || url.searchParams.has("raw") || url.searchParams.has("download")) {
    return false;
  }
  const dest = request.headers.get("sec-fetch-dest");
  if (dest) return dest === "document";
  return (request.headers.get("accept") ?? "").includes("text/html");
}

async function serveFile({
  request,
  params,
}: {
  request: Request;
  params: { level: string; code: string; file: string };
}) {
  const url = await resolveFileUrl(params.level, params.code, params.file);
  if (!url) return new Response("Not found", { status: 404 });

  const requestUrl = new URL(request.url);
  if (wantsViewerPage(request, requestUrl)) {
    return new Response(viewerPage(params.file, `${requestUrl.pathname}?raw=1`), {
      headers: { "content-type": "text/html; charset=utf-8", vary: "sec-fetch-dest, accept" },
    });
  }
  const disposition = requestUrl.searchParams.has("download") ? "attachment" : "inline";

  const range = request.headers.get("range");
  const upstream = await fetch(url, {
    method: request.method,
    ...(range ? { headers: { range } } : {}),
  });
  if (!upstream.ok) {
    return new Response("File unavailable", { status: upstream.status === 404 ? 404 : 502 });
  }

  const headers = new Headers({
    "cache-control": "public, max-age=604800",
    "content-disposition": `${disposition}; filename="${params.file}"`,
    vary: "sec-fetch-dest, accept",
    link: `<${paperPageUrl(params.file)}>; rel="canonical"`,
  });
  for (const name of FORWARDED_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new Response(upstream.body, { status: upstream.status, headers });
}

export const Route = createFileRoute("/files/$level/$code/$file")({
  server: { handlers: { GET: serveFile, HEAD: serveFile } },
});
