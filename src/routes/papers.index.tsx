import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, QualificationCard } from "@/components/ui";
import { qualifications } from "@/data/study-data";

export const Route = createFileRoute("/papers/")({
  head: () => ({
    meta: [
      { title: "Past Papers — AcePapers" },
      {
        name: "description",
        content: "Browse past papers by qualification, exam board, subject, and year.",
      },
      { property: "og:title", content: "Past Papers — AcePapers" },
      {
        property: "og:description",
        content: "Find the exact paper, mark scheme, and exam session you need.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Papers,
});

function Papers() {
  return (
    <main className="page-shell">
      <PageHeader
        title="Past Papers"
        subtitle="Find the exact paper, mark scheme, and exam session you need."
      />
      <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {qualifications.map((q) => (
          <QualificationCard key={q.slug} q={q} />
        ))}
      </div>
    </main>
  );
}
