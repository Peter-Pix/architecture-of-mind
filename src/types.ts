export type Grade = "A" | "B" | "C" | "D";

export type ChapterStatus = "planovano" | "koncept" | "hotovo";

export interface Chapter {
  id: string;
  title: string;
  question: string;
  status: ChapterStatus;
  summary: string;
  claims: string[];
  sources: string[];
  hasDraft?: boolean;
  words?: number;
  draftStatus?: string | null;
}

export interface Part {
  id: string;
  title: string;
  subtitle: string;
  chapters: Chapter[];
}

export interface Book {
  title: string;
  subtitle: string;
  workingTitle: string;
  thesis: string;
  method: string;
  parts: Part[];
}

export interface Claim {
  id: string;
  grade: Grade;
  part: string;
  statement: string;
  statementHtml?: string;
  evidence: string;
  counter: string;
  practice: string;
  test: string;
  tags: string[];
  sources: string[];
}

export interface SourceDoc {
  id: string;
  order: number;
  title: string;
  author: string;
  role: string;
  date: string;
  summary: string;
  citation?: string;
  doi?: string;
  url?: string;
  kind?: string;
  year?: string | number;
  tags: string[];
  html: string;
  plain: string;
  words: number;
  file: string;
}

export interface Draft {
  id: string;
  title: string;
  subtitle: string;
  status: string;
  note: string;
  order: number;
  html: string;
  words: number;
  file: string;
}

export interface Hypothesis {
  id: string;
  name: string;
  status: string;
  confidence: number;
  statement: string;
  mechanism: string;
  supports: string[];
  falsifies: string;
  note: string;
  sources: string[];
}

export interface Experiment {
  id: string;
  title: string;
  duration: string;
  status: string;
  hypothesis: string;
  setup: string;
  measures: string[];
  confounds: string;
  fail_if: string;
  ethics: string;
  sources: string[];
  phases?: { name: string; detail: string }[];
  stats?: string[];
}

export interface Stats {
  parts: number;
  chapters: number;
  chaptersWithDraft: number;
  texts: number;
  draftWords: number;
  sourceWords: number;
  sources: number;
  claims: number;
  hypotheses: number;
  experiments: number;
  journal: number;
  byGrade: Record<Grade, number>;
}

export interface JournalEntry {
  id: string;
  date: string;
  module: string;
  method: string;
  status: string;
  baseline: string;
  target: string;
  measurement: string;
  result: string;
  note: string;
  file: string;
}

export interface IndexEntry {
  kind: string;
  id: string;
  title: string;
  href: string;
  text: string;
}

export interface Content {
  generatedAt: string;
  book: Book;
  grades: Record<Grade, string>;
  claims: Claim[];
  claimsById: Record<string, Claim>;
  hypotheses: { intro: string; hypotheses: Hypothesis[] };
  experiments: { intro: string; experiments: Experiment[] };
  sources: SourceDoc[];
  journal: JournalEntry[];
  chapters: Draft[];
  chaptersById: Record<string, Draft>;
  stats: Stats;
  index: IndexEntry[];
}
