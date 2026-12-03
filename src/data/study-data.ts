import { getLevelSubjects, sessions } from "./catalog";
import { Atom, Cpu, Dna, FlaskConical, Sigma, TrendingUp, type LucideIcon } from "lucide-react";

export type Subject = { name: string; slug: string; code: string; papers: number; questions: number; icon: LucideIcon };
export const qualifications = [
  { name: "IGCSE", slug: "igcse", board: "Cambridge", description: "International secondary qualification" },
  { name: "GCSE", slug: "gcse", board: "AQA", description: "UK secondary qualification papers" },
  { name: "O Level", slug: "o-level", board: "Cambridge", description: "International secondary qualification" },
  { name: "AS/A Level", slug: "a-level", board: "Cambridge", description: "Advanced level qualification" },
];
export const subjects: Subject[] = [
  { name: "Mathematics", slug: "mathematics", code: "9709", papers: 1260, questions: 1240, icon: Sigma },
  { name: "Chemistry", slug: "chemistry", code: "9701", papers: 980, questions: 860, icon: FlaskConical },
  { name: "Physics", slug: "physics", code: "9702", papers: 1120, questions: 940, icon: Atom },
  { name: "Biology", slug: "biology", code: "9700", papers: 1040, questions: 1110, icon: Dna },
  { name: "Computer Science", slug: "computer-science", code: "9618", papers: 680, questions: 720, icon: Cpu },
  { name: "Economics", slug: "economics", code: "9708", papers: 790, questions: 640, icon: TrendingUp },
];
export const years = Array.from({ length: 17 }, (_, i) => 2026 - i);
export { sessions };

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
export const examBoards = ["Cambridge", "AQA"];
export const searchItems = [
  ...qualifications.flatMap((q) =>
    getLevelSubjects(q.slug).map((s) => ({
      type: "Subject",
      title: s.name,
      detail: `${q.name} · ${s.code}`,
      href: `/papers/${s.level}/${s.boardSlug}/${s.slug}`,
    })),
  ),
  { type: "Topical", title: "Equilibria", detail: "Chemistry · 102 questions", href: "/topicals/chemistry/equilibria" },
];
