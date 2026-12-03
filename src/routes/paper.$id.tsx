import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  BookmarkButton,
  Breadcrumbs,
  Download,
  ExternalLink,
  FileText,
} from "@/components/ui";
import { loadDocument, loadRelatedDocuments, sessions, SITE_URL, type PaperDocument } from "@/data/catalog";
import { qualifications } from "@/data/study-data";

const actionClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-border bg-card px-4 text-sm font-medium transition-colors hover:bg-muted";

function levelName(doc: PaperDocument) {
  return qualifications.find((q) => q.slug === doc.subject.level)?.name ?? doc.subject.level;
}

function sessionName(doc: PaperDocument) {
  return sessions.find((s) => s.source === doc.session)?.name ?? doc.session;
}

const stem = (fileName: string) => fileName.replace(/\.pdf$/i, "");

/** Text that matches how students search: the filename, the code, and the plain-English name. */
function seoText(doc: PaperDocument) {
  const level = levelName(doc);
  const title = `${doc.subject.name} ${doc.code} ${doc.title.replace(" · ", " ")} ${doc.type} ${doc.session} ${doc.year} (${stem(doc.fileName)})`;
  const description =
    `Free ${doc.subject.board} ${level} ${doc.subject.name} (${doc.subject.code}) ${doc.title} ` +
    `${doc.type.toLowerCase()} from ${sessionName(doc)} ${doc.year} — paper ${doc.code}, file ${doc.fileName}. ` +
    `View online or download the PDF, with the matching ${doc.type === "Mark Scheme" ? "question paper" : "mark scheme"}.`;
  return { level, title, description };
}

export const Route = createFileRoute("/paper/$id")({
  loader: async ({ params }) => {
    const document = await loadDocument(params.id);
    if (!document) throw notFound();
    return { document, related: await loadRelatedDocuments(document) };
  },
  head: ({ loaderData }) => {
    const r = loaderData?.document;
    if (!r) return { meta: [{ title: "Paper — AcePapers" }] };

    const { level, title, description } = seoText(r);
    const url = `${SITE_URL}/paper/${encodeURIComponent(r.id)}`;
    const subjectUrl = `${SITE_URL}/papers/${r.subject.level}/${r.subject.boardSlug}/${r.subject.slug}`;
    const structuredData = [
      {
        "@context": "https://schema.org",
        "@type": "LearningResource",
        name: `${r.subject.name} ${r.code} ${r.type} — ${r.session} ${r.year}`,
        alternateName: [stem(r.fileName), r.fileName],
        description,
        url,
        learningResourceType: r.type,
        educationalLevel: level,
        inLanguage: "en",
        isAccessibleForFree: true,
        about: { "@type": "Thing", name: `${r.subject.name} (${r.subject.code})` },
        provider: { "@type": "Organization", name: r.subject.board },
        encoding: {
          "@type": "MediaObject",
          contentUrl: `${SITE_URL}${r.href}?raw=1`,
          encodingFormat: "application/pdf",
          name: r.fileName,
        },
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Past Papers", item: `${SITE_URL}/papers` },
          { name: level, item: `${SITE_URL}/papers/${r.subject.level}` },
          { name: `${r.subject.name} (${r.subject.code})`, item: subjectUrl },
          { name: `${r.code} ${r.type}`, item: url },
        ].map((crumb, i) => ({ "@type": "ListItem", position: i + 1, ...crumb })),
      },
    ];

    return {
      meta: [
        { title: `${title} | AcePapers` },
        { name: "description", content: description },
        {
          name: "keywords",
          content: [
            stem(r.fileName),
            r.fileName,
            `${r.subject.code}/${r.code.split("/")[1] ?? ""}`,
            `${r.subject.name} ${r.code}`,
            `${r.subject.name} ${r.year} ${r.type.toLowerCase()}`,
            `${level} ${r.subject.name} past papers`,
          ].join(", "),
        },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary" },
        { "script:ld+json": structuredData },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: Page,
});

function Page() {
  const { document: r, related: more } = Route.useLoaderData();
  const level = levelName(r);
  const related = [
    { label: "Question Paper", id: r.questionPaperId },
    { label: "Mark Scheme", id: r.markSchemeId },
    { label: "Insert", id: r.insertId },
  ].filter((d) => d.id && d.id !== r.id);

  return (
    <main className="page-shell">
      <Breadcrumbs
        items={[
          { label: "Past Papers", to: "/papers" },
          { label: level, to: `/papers/${r.subject.level}` },
          {
            label: r.subject.name,
            to: `/papers/${r.subject.level}/${r.subject.boardSlug}/${r.subject.slug}`,
          },
          { label: `${r.code} ${r.type}` },
        ]}
      />
      <div className="grid gap-10 py-12 lg:grid-cols-[1fr_340px]">
        <section>
          <h1 className="mt-7 font-serif text-4xl -mb-5 font-bold md:text-4xl">{r.subject.name} - {r.code}</h1>
          <h2 className="my-7 text-lg text-muted-foreground font-medium md:text-xl">{r.title} - {r.type}</h2>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            {r.subject.board} {level} {r.subject.name} ({r.subject.code}) {r.title} {r.type.toLowerCase()},{" "}
            {sessionName(r)} {r.year}. File <span className="font-medium text-foreground">{r.fileName}</span>.
          </p>
          <p className="mt-4 flex gap-2 text-muted-foreground text-sm font-medium">
            <span className="border border-input bg-background px-3 py-1 rounded-full flex items-center">{r.subject.name}</span>
            <span className="border border-input bg-background px-3 py-1 rounded-full flex items-center">{r.session}</span>
            <span className="border border-input bg-background px-3 py-1 rounded-full flex items-center">{r.year}</span>
            <span className="border border-input bg-background px-3 py-1 rounded-full flex items-center">{r.code}</span>
            <span className="border border-input bg-background px-3 py-1 rounded-full flex items-center">{r.type}</span>
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a
              href={r.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <ExternalLink size={17} />
              Open {r.type}
            </a>
            {related.map((d) => (
              <Link key={d.label} to="/paper/$id" params={{ id: d.id! }} className={actionClass}>
                <FileText size={16} />
                {d.label}
              </Link>
            ))}
            <a href={`${r.href}?download=1`} download={r.fileName} className={actionClass}>
              <Download size={16} />
              Download
            </a>
            <BookmarkButton id={r.id} />
          </div>
        </section>
        <aside className="rounded-lg border border-border bg-card p-6">
          <h2 className="font-serif text-xl font-bold">Resource information</h2>
          <dl className="mt-6 grid gap-5 text-sm">
            {[
              ["Paper code", r.code],
              ["Session", `${r.session} ${r.year}`],
              ["Exam board", r.subject.board],
              ["File name", r.fileName],
            ].map(([a, b]) => (
              <div key={a} className="flex justify-between gap-4 border-b last:border-0 last:pb-0 border-border pb-4">
                <dt className="text-muted-foreground">{a}</dt>
                <dd className="font-medium">{b}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
      <iframe
        key={r.id}
        src={`${r.href}?raw=1`}
        title={`${r.subject.name} ${r.code} ${r.type}`}
        className="h-[85vh] w-full rounded-lg border border-border bg-card"
      />
      <RelatedPapers
        groups={[
          { title: `More from ${r.session} ${r.year}`, items: more.sameSession },
          { title: `${r.title} from other sessions`, items: more.sameComponent },
        ]}
      />
    </main>
  );
}

function RelatedPapers({
  groups,
}: {
  groups: { title: string; items: { id: string; label: string }[] }[];
}) {
  const visible = groups.filter((g) => g.items.length > 0);
  if (visible.length === 0) return null;
  return (
    <section className="grid gap-10 py-14 md:grid-cols-2">
      {visible.map((group) => (
        <div key={group.title}>
          <h2 className="font-serif text-xl font-bold">{group.title}</h2>
          <ul className="mt-5 grid gap-2">
            {group.items.map((item) => (
              <li key={item.id}>
                <Link
                  to="/paper/$id"
                  params={{ id: item.id }}
                  className="flex items-center gap-3 rounded-md border border-border bg-card px-4 py-3 text-sm font-medium transition-colors hover:bg-muted"
                >
                  <FileText size={16} className="shrink-0 text-muted-foreground" />
                  <span className="flex-1">{item.label}</span>
                  <span className="text-xs text-muted-foreground">{item.id}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
