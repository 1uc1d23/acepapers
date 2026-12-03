import { createFileRoute, notFound } from "@tanstack/react-router";
import { Breadcrumbs, PageHeader, PaperAccordion } from "@/components/ui";
import { findCatalogSubject, loadSubjectPapers } from "@/data/catalog";
import { qualifications } from "@/data/study-data";

export const Route = createFileRoute("/papers/$qualification/$board/$subject/")({
  loader: async ({ params }) => {
    const subject = findCatalogSubject(params.qualification, params.subject);
    if (!subject || subject.boardSlug !== params.board) throw notFound();
    return { subject, papers: await loadSubjectPapers(subject) };
  },
  head: ({ loaderData }) => {
    const n = loaderData?.subject.name ?? "Subject";
    return {
      meta: [
        { title: `${n} Past Papers — AcePapers` },
        { name: "description", content: `Every ${n} question paper and mark scheme on one page.` },
        { property: "og:title", content: `${n} Past Papers — AcePapers` },
        {
          property: "og:description",
          content: `Every ${n} question paper and mark scheme on one page.`,
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Page,
});

function Page() {
  const { subject, papers } = Route.useLoaderData();
  const qualification = qualifications.find((q) => q.slug === subject.level)?.name ?? subject.level;

  return (
    <main className="page-shell">
      <Breadcrumbs
        items={[
          { label: "Past Papers", to: "/papers" },
          { label: qualification, to: `/papers/${subject.level}` },
          { label: subject.name },
        ]}
      />
      <PageHeader
        eyebrow={`${subject.board} · ${subject.code}`}
        title={`${qualification} ${subject.name}`}
        subtitle="Every question paper and mark scheme in one place. Open a paper to see all of its sessions."
      />
      <PaperAccordion papers={papers} />
    </main>
  );
}
