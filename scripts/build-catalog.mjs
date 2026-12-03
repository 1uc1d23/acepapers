// Rebuilds src/data/catalog from the upstream catalogs: `npm run catalog`.
import { mkdir, rm, writeFile } from "node:fs/promises";

const SOURCE = process.env.FILE_SOURCE?.replace(/\/$/, "");
if (!SOURCE) throw new Error("Set FILE_SOURCE (e.g. in .env) to the upstream file origin.");
const LEVELS = [
  { slug: "a-level", source: "a-level" },
  { slug: "igcse", source: "igcse" },
  { slug: "gcse", source: "gcse" },
  { slug: "o-level", source: "o-levels" },
];
const BOARDS = { CIE: { name: "Cambridge", slug: "cambridge" }, AQA: { name: "AQA", slug: "aqa" } };
const OUT = new URL("../src/data/catalog/", import.meta.url);

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const relativePath = (url) => (url ? url.slice(SOURCE.length + 1) : null);

function toRow(row) {
  const qp = /^Question Paper(?: (\d+))?(?: \((Foundation|Higher)\))?$/.exec(row.paper_type);
  const ms = /^Mark Scheme(?: (\d+))?$/.exec(row.paper_type);
  const match = qp ?? ms;
  if (!match) return null;
  return {
    paper: match[1] ?? "",
    tier: qp?.[2] ?? null,
    year: row.year,
    session: row.session,
    syllabus: row.syllabus_code,
    qp: qp ? relativePath(row.file_url) : null,
    ms: ms ? relativePath(row.file_url) : relativePath(row.mark_scheme_url),
    insert: relativePath(row.insert_url),
  };
}

await rm(OUT, { recursive: true, force: true });
const index = {};
// Filename prefix (e.g. "0450" in 0450_w25_qp_11.pdf) -> "level/code", so a paper URL can be just its filename.
const prefixes = {};

for (const level of LEVELS) {
  const res = await fetch(`${SOURCE}/catalog_${level.source}.json`);
  if (!res.ok) throw new Error(`catalog_${level.source}.json returned ${res.status}`);
  const rows = await res.json();

  const bySubject = new Map();
  let skipped = 0;
  for (const row of rows) {
    const parsed = toRow(row);
    if (!parsed) {
      skipped++;
      continue;
    }
    const board = BOARDS[row.exam_board];
    if (!board) throw new Error(`Unknown exam board: ${row.exam_board}`);
    if (!bySubject.has(row.subject_code)) {
      bySubject.set(row.subject_code, {
        level: level.slug,
        name: row.subject,
        code: row.subject_code,
        slug: `${slugify(row.subject)}-${row.subject_code}`,
        board: board.name,
        boardSlug: board.slug,
        rows: [],
      });
    }
    bySubject.get(row.subject_code).rows.push(parsed);
    for (const path of [parsed.qp, parsed.ms, parsed.insert]) {
      if (!path) continue;
      const prefix = path.slice(path.lastIndexOf("/") + 1).split("_")[0];
      const owner = `${level.slug}/${row.subject_code}`;
      if (prefixes[prefix] && prefixes[prefix] !== owner) {
        throw new Error(`Filename prefix ${prefix} is shared by ${prefixes[prefix]} and ${owner}`);
      }
      prefixes[prefix] = owner;
    }
  }

  await mkdir(new URL(`${level.slug}/`, OUT), { recursive: true });
  index[level.slug] = [];
  for (const subject of bySubject.values()) {
    await writeFile(new URL(`${level.slug}/${subject.code}.json`, OUT), JSON.stringify(subject));
    const { rows: subjectRows, ...summary } = subject;
    index[level.slug].push({ ...summary, papers: subjectRows.length });
  }
  index[level.slug].sort((a, b) => a.name.localeCompare(b.name));
  const kept = rows.length - skipped;
  console.log(`${level.slug}: ${bySubject.size} subjects, ${kept} papers, ${skipped} other documents skipped`);
}

await writeFile(new URL("index.json", OUT), JSON.stringify(index));
await writeFile(new URL("prefixes.json", OUT), JSON.stringify(prefixes));
