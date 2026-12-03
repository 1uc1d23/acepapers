import { createFileRoute, notFound } from "@tanstack/react-router";
import { Breadcrumbs, CatalogSubjectCard, PageHeader } from "@/components/ui";
import { getLevelSubjects } from "@/data/catalog";
import { qualifications } from "@/data/study-data";

const findQualification = (slug: string) => qualifications.find((q) => q.slug === slug);

export const Route = createFileRoute("/papers/$qualification/")({
  loader: ({ params }) => {
    if (!findQualification(params.qualification)) throw notFound();
  },
  head: ({ params }) => {
    const n = findQualification(params.qualification)?.name ?? "Qualification";
    return {
      meta: [
        { title: `${n} Past Papers — AcePapers` },
        { name: "description", content: `Browse ${n} past papers and mark schemes by subject.` },
        { property: "og:title", content: `${n} Past Papers — AcePapers` },
        { property: "og:description", content: `Explore organized ${n} exam resources.` },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Page,
});

function Page() {
  const { qualification } = Route.useParams();
  const name = findQualification(qualification)!.name;

  return (
    <main className="page-shell">
      <Breadcrumbs items={[{ label: "Past Papers", to: "/papers" }, { label: name }]} />
      <PageHeader
        title={`${name} Past Papers`}
        subtitle="Choose a subject to see all of its papers and mark schemes on one page."
      />
      <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {getLevelSubjects(qualification).map((s) => (
          <CatalogSubjectCard key={s.slug} subject={s} />
        ))}
      </div>
    </main>
  );
}
