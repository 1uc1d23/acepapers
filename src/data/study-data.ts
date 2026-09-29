export type Subject = { name: string; slug: string; code: string; papers: number; questions: number; icon: string };
export const qualifications = [
  { name: "IGCSE", slug: "igcse", description: "International secondary qualifications", subjects: 28 },
  { name: "A Level", slug: "a-level", description: "Advanced level examination resources", subjects: 34 },
  { name: "GCSE", slug: "gcse", description: "UK secondary qualification papers", subjects: 31 },
  { name: "AS Level", slug: "as-level", description: "First-year advanced level resources", subjects: 26 },
];
export const subjects: Subject[] = [
  { name: "Mathematics", slug: "mathematics", code: "9709", papers: 1260, questions: 1240, icon: "∑" },
  { name: "Chemistry", slug: "chemistry", code: "9701", papers: 980, questions: 860, icon: "C" },
  { name: "Physics", slug: "physics", code: "9702", papers: 1120, questions: 940, icon: "φ" },
  { name: "Biology", slug: "biology", code: "9700", papers: 1040, questions: 1110, icon: "B" },
  { name: "Computer Science", slug: "computer-science", code: "9618", papers: 680, questions: 720, icon: "⌘" },
  { name: "Economics", slug: "economics", code: "9708", papers: 790, questions: 640, icon: "E" },
];
export const years = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019];
export const sessions = [
  { name: "January", slug: "january", papers: 8 },
  { name: "May / June", slug: "may-june", papers: 18 },
  { name: "October / November", slug: "october-november", papers: 12 },
];
export const resources = [
  { id: "edexcel-mathematics-2026-01", paper: "Paper 1: Pure Mathematics 1", code: "9709/11", type: "Question Paper", size: "1.2 MB" },
  { id: "edexcel-mathematics-2026-01-ms", paper: "Paper 1: Pure Mathematics 1", code: "9709/11", type: "Mark Scheme", size: "864 KB" },
  { id: "edexcel-mathematics-2026-02", paper: "Paper 2: Pure Mathematics 2", code: "9709/21", type: "Question Paper", size: "1.4 MB" },
  { id: "edexcel-mathematics-2026-02-ms", paper: "Paper 2: Pure Mathematics 2", code: "9709/21", type: "Mark Scheme", size: "792 KB" },
  { id: "edexcel-mathematics-2026-03", paper: "Paper 3: Pure Mathematics 3", code: "9709/31", type: "Question Paper", size: "1.1 MB" },
  { id: "edexcel-mathematics-2026-03-ms", paper: "Paper 3: Pure Mathematics 3", code: "9709/31", type: "Mark Scheme", size: "801 KB" },
];
export const topics = [
  { name: "Atomic Structure", slug: "atomic-structure", count: 128 },
  { name: "Bonding", slug: "bonding", count: 94 },
  { name: "Energetics", slug: "energetics", count: 87 },
  { name: "Equilibria", slug: "equilibria", count: 102 },
  { name: "Organic Chemistry", slug: "organic-chemistry", count: 156 },
  { name: "Reaction Kinetics", slug: "reaction-kinetics", count: 76 },
];
export const questions = Array.from({ length: 8 }, (_, i) => ({
  id: `eq-${i + 1}`,
  number: i + 1,
  topic: "Equilibria",
  source: `${2025 - Math.floor(i / 2)} May/June · Paper ${(i % 3) + 2}`,
  marks: [4, 6, 8, 5, 7, 3, 9, 6][i],
  difficulty: (["Foundation", "Standard", "Challenge"] as const)[i % 3],
}));
export const examBoards = ["Cambridge", "Edexcel", "AQA", "OCR"];
export const searchItems = [
  ...subjects.map((s) => ({ type: "Subject", title: s.name, detail: s.code, href: `/papers/a-level/edexcel/${s.slug}` })),
  { type: "Paper", title: "Mathematics Paper 1", detail: "9709/11 · May/June 2026", href: "/paper/edexcel-mathematics-2026-01" },
  { type: "Topical", title: "Equilibria", detail: "Chemistry · 102 questions", href: "/topicals/chemistry/equilibria" },
  { type: "Resource", title: "2026 Mathematics Mark Scheme", detail: "9709/11", href: "/paper/edexcel-mathematics-2026-01" },
];
