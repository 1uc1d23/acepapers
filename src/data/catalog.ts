import catalogIndex from "./catalog/index.json";
import filePrefixes from "./catalog/prefixes.json";

// Origin the PDFs are proxied from. Server-only: set FILE_SOURCE in the environment
// (.env / .dev.vars locally, a Cloudflare variable in production). Never use a VITE_ prefix.
function fileSource() {
  const source = typeof process === "undefined" ? undefined : process.env["FILE_SOURCE"];
  return source ? source.replace(/\/$/, "") : null;
}

export type CatalogSubject = {
  level: string;
  name: string;
  code: string;
  slug: string;
  board: string;
  boardSlug: string;
  papers: number;
};

type CatalogRow = {
  paper: string;
  tier: string | null;
  year: number;
  session: string;
  syllabus: string;
  qp: string | null;
  ms: string | null;
  insert: string | null;
};

type CatalogSubjectFile = Omit<CatalogSubject, "papers"> & { rows: CatalogRow[] };

export const sessions = [
  { name: "February / March", shortName: "Feb/Mar", slug: "february-march", source: "Feb/March" },
  { name: "May / June", shortName: "May/Jun", slug: "may-june", source: "May/June" },
  { name: "October / November", shortName: "Oct/Nov", slug: "october-november", source: "Oct/Nov" },
];

export type PaperSitting = {
  session: (typeof sessions)[number];
  year: number;
  variant: number | null;
  code: string;
  questionPaperId: string | null;
  markSchemeId: string | null;
};

export type SubjectPaper = { key: string; label: string; title: string; sittings: PaperSitting[] };

export type PaperDocument = {
  id: string;
  href: string;
  fileName: string;
  type: "Question Paper" | "Mark Scheme" | "Insert";
  title: string;
  code: string;
  session: string;
  year: number;
  subject: CatalogSubject;
  questionPaperId: string | null;
  markSchemeId: string | null;
  insertId: string | null;
};

const subjectsByLevel = catalogIndex as Record<string, CatalogSubject[]>;

const subjectFiles = import.meta.glob<CatalogSubjectFile>("./catalog/*/*.json", {
  import: "default",
});

const fileNameOf = (path: string) => path.slice(path.lastIndexOf("/") + 1);

// A document's id is its filename (e.g. 0450_w25_qp_11.pdf); filenames are unique across the catalog.
const documentId = (path: string | null) => (path ? fileNameOf(path) : null);

function subjectForFile(fileName: string) {
  const owner = (filePrefixes as Record<string, string>)[fileName.split("_")[0] ?? ""];
  if (!owner) return null;
  const [level = "", code = ""] = owner.split("/");
  return getLevelSubjects(level).find((s) => s.code === code) ?? null;
}

export function getLevelSubjects(level: string) {
  return subjectsByLevel[level] ?? [];
}

export function findCatalogSubject(level: string, slug: string) {
  return getLevelSubjects(level).find((s) => s.slug === slug);
}

function loadSubjectFile(level: string, code: string) {
  return subjectFiles[`./catalog/${level}/${code}.json`]?.() ?? Promise.resolve(null);
}

function sittingCode(row: CatalogRow) {
  if (!row.paper) return row.syllabus;
  return `${row.syllabus}/${row.paper}${row.tier ? row.tier[0] : ""}`;
}

export async function loadSubjectPapers(subject: CatalogSubject): Promise<SubjectPaper[]> {
  const file = await loadSubjectFile(subject.level, subject.code);
  if (!file) return [];

  const papers = new Map<string, SubjectPaper>();
  for (const row of file.rows) {
    const session = sessions.find((s) => s.source === row.session);
    if (!session) continue;
    const number = row.paper[0] ?? "";
    const key = `${number}-${row.tier ?? ""}`;
    if (!papers.has(key)) {
      papers.set(key, {
        key,
        label: number ? `Paper ${number}` : "Paper",
        title: row.tier ?? "",
        sittings: [],
      });
    }
    papers.get(key)!.sittings.push({
      session,
      year: row.year,
      variant: row.paper.length > 1 ? Number(row.paper.slice(1)) : null,
      code: sittingCode(row),
      questionPaperId: documentId(row.qp),
      markSchemeId: documentId(row.ms),
    });
  }

  const sessionOrder = (s: PaperSitting) => sessions.indexOf(s.session);
  return [...papers.values()]
    .sort((a, b) => a.key.localeCompare(b.key))
    .map((paper) => ({
      ...paper,
      sittings: paper.sittings.sort(
        (a, b) =>
          b.year - a.year ||
          sessionOrder(b) - sessionOrder(a) ||
          (a.variant ?? 0) - (b.variant ?? 0),
      ),
    }));
}

export async function loadDocument(fileName: string): Promise<PaperDocument | null> {
  const subject = subjectForFile(fileName);
  if (!subject) return null;
  const { level, code } = subject;
  const file = await loadSubjectFile(level, code);
  if (!file) return null;

  for (const row of file.rows) {
    const kinds = [
      ["Question Paper", row.qp],
      ["Mark Scheme", row.ms],
      ["Insert", row.insert],
    ] as const;
    const match = kinds.find(([, path]) => path && fileNameOf(path) === fileName);
    if (!match) continue;
    return {
      id: fileName,
      href: `/files/${level}/${code}/${fileName}`,
      fileName,
      type: match[0],
      title: `${row.paper ? `Paper ${row.paper[0]}` : "Paper"}${row.tier ? ` · ${row.tier}` : ""}`,
      code: sittingCode(row),
      session: row.session,
      year: row.year,
      subject,
      questionPaperId: documentId(row.qp),
      markSchemeId: documentId(row.ms),
      insertId: documentId(row.insert),
    };
  }
  return null;
}

// Only files listed in the catalog resolve, so the file route can't fetch arbitrary upstream URLs.
export async function resolveFileUrl(level: string, code: string, fileName: string) {
  const source = fileSource();
  if (!source) return null;
  const file = await loadSubjectFile(level, code);
  for (const row of file?.rows ?? []) {
    for (const path of [row.qp, row.ms, row.insert]) {
      if (path && fileNameOf(path) === fileName) return `${source}/${path}`;
    }
  }
  return null;
}

// Public origin used for canonical links and structured data. Set VITE_SITE_URL in production
// (e.g. https://acepapers.com); without it, canonical links fall back to root-relative paths.
export const SITE_URL = (import.meta.env["VITE_SITE_URL"] ?? "").replace(/\/$/, "");

export function allCatalogSubjects() {
  return Object.values(subjectsByLevel).flat();
}

/** Every document filename in a subject, newest first — drives the per-subject sitemap. */
export async function loadSubjectDocumentIds(level: string, code: string) {
  const file = await loadSubjectFile(level, code);
  if (!file) return null;
  const rows = [...file.rows].sort((a, b) => b.year - a.year);
  return rows.flatMap((row) =>
    [row.qp, row.ms, row.insert].map(documentId).filter((id): id is string => !!id),
  );
}

export type RelatedDocument = { id: string; label: string };

/**
 * Internal links for a paper page: the other components sat in the same session, and the
 * same component from other sessions. Helps visitors move on and search engines crawl.
 */
export async function loadRelatedDocuments(doc: PaperDocument) {
  const file = await loadSubjectFile(doc.subject.level, doc.subject.code);
  const sameSession: RelatedDocument[] = [];
  const sameComponent: RelatedDocument[] = [];
  const component = doc.code.split("/")[1]?.[0];

  for (const row of file?.rows ?? []) {
    const id = documentId(row.qp);
    if (!id || id === doc.questionPaperId) continue;
    const code = sittingCode(row);
    if (row.year === doc.year && row.session === doc.session) {
      sameSession.push({ id, label: `${code} Question Paper` });
    } else if (component && row.paper[0] === component) {
      sameComponent.push({ id, label: `${code} · ${row.session} ${row.year}` });
    }
  }

  // Nearest sittings first so the links stay relevant to what the visitor is revising.
  sameComponent.sort(
    (a, b) => Math.abs(yearOf(a.id) - doc.year) - Math.abs(yearOf(b.id) - doc.year),
  );
  return { sameSession: sameSession.slice(0, 12), sameComponent: sameComponent.slice(0, 12) };
}

function yearOf(fileName: string) {
  const year = /_[a-z](\d{2})_/.exec(fileName)?.[1];
  return year ? 2000 + Number(year) : 0;
}
