#!/usr/bin/env node
/**
 * build-content.mjs — skládá content/* do jednoho JSON pro web.
 *
 * Vstup:  content/book.json, claims.json, hypotheses.json, experiments.json,
 *         content/chapters/*.md, content/sources/*.md
 * Výstup: src/generated/content.json
 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

const ROOT = path.resolve(import.meta.dirname, "..");
const CONTENT = path.join(ROOT, "content");
const OUT = path.join(ROOT, "src", "generated");

marked.setOptions({ gfm: true, breaks: false });

const readJson = (p) => JSON.parse(fs.readFileSync(path.join(CONTENT, p), "utf8"));
const readDir = (dir) =>
  fs.existsSync(path.join(CONTENT, dir))
    ? fs
        .readdirSync(path.join(CONTENT, dir))
        .filter((f) => f.endsWith(".md"))
        .sort((a, b) => a.localeCompare(b, "cs"))
    : [];

const stripMd = (s) =>
  s
    .replace(/^---[\s\S]*?---/, "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`|~-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const countWords = (s) => (s.trim().match(/\S+/g) || []).length;

/* ---------- kapitoly ---------- */
const chapters = {};
const chapterList = [];
for (const file of readDir("chapters")) {
  const raw = fs.readFileSync(path.join(CONTENT, "chapters", file), "utf8");
  const { data, content } = matter(raw);
  const words = countWords(content);
  const entry = {
    id: String(data.id ?? file.replace(/\.md$/, "")),
    title: data.title ?? file,
    subtitle: data.subtitle ?? "",
    status: data.status ?? "koncept",
    note: data.note ?? "",
    order: data.order ?? 999,
    html: marked.parse(content),
    words,
    file: `content/chapters/${file}`,
  };
  chapters[entry.id] = entry;
  chapterList.push(entry);
}
chapterList.sort((a, b) => a.order - b.order);

/* ---------- zdroje ---------- */
const sources = [];
for (const file of readDir("sources")) {
  const raw = fs.readFileSync(path.join(CONTENT, "sources", file), "utf8");
  const { data, content } = matter(raw);
  sources.push({
    id: data.id ?? file.slice(0, 2),
    order: data.order ?? Number(file.slice(0, 2)),
    title: data.title ?? file,
    author: data.author ?? "petr",
    role: data.role ?? "vlastni-myslenka",
    date: data.date ?? "",
    summary: data.summary ?? "",
    citation: data.citation ?? "",
    doi: data.doi ?? "",
    url: data.url ?? "",
    kind: data.kind ?? "",
    year: data.year ?? "",
    tags: data.tags ?? [],
    html: marked.parse(content),
    plain: stripMd(content),
    words: countWords(content),
    file: `content/sources/${file}`,
  });
}
sources.sort((a, b) => a.order - b.order);

/* ---------- kniha ---------- */
const book = readJson("book.json");

/* ---------- guard: unikátní ID ----------
   Duplicitní ID tvrzení (typicky po dvojím appendu) se dřív tiše sloučilo
   v claimsById a build ho jen spočítal. Tvrzení tím zmizelo z databáze,
   ale nikde to nespadlo. Tohle je poslední místo, kde se to dá chytit. */
const dupErrors = [];
const checkUnique = (label, list) => {
  const seen = new Set();
  for (const item of list) {
    const id = item.id;
    if (!id) continue;
    if (seen.has(id)) dupErrors.push(`${label}: duplicitní id "${id}"`);
    seen.add(id);
  }
};
// Tvrzení: primární zdroj je content/claims/*.md (každé tvrzení jeden soubor,
// od 22. 11. 2026). claims.json zůstává jen jako legacy fallback pro záznamy,
// které ještě nemají vlastní soubor.
const claimFiles = fs.existsSync(path.join(CONTENT, "claims"))
  ? fs.readdirSync(path.join(CONTENT, "claims")).filter((f) => f.endsWith(".md"))
  : [];
const mdClaims = claimFiles.map((file) => {
  const raw = fs.readFileSync(path.join(CONTENT, "claims", file), "utf8");
  const { data, content } = matter(raw);
  const field = (label) => {
    const m = content.match(new RegExp(`\\*\\*${label}:\\*\\*\\s*([\\s\\S]*?)(?=\\n\\n|\\s*$)`));
    return m ? m[1].trim() : "";
  };
  return {
    id: data.id ?? file.replace(".md", ""),
    grade: data.grade ?? "D",
    part: String(data.part ?? "1"),
    tags: data.tags ?? [],
    chapter: data.chapter ?? "?",
    sources: data.sources ?? [],
    statement: field("Tvrzení"),
    evidence: field("Evidence"),
    counter: field("Protiargument"),
    practice: field("Praxe"),
    test: field("Test"),
    file: `content/claims/${file}`,
  };
});
const jsonClaims = readJson("claims.json").claims.filter(
  (c) => !mdClaims.some((m) => m.id === c.id)
);
const claimList = [...mdClaims, ...jsonClaims];
checkUnique("claims/*.md (+claims.json fallback)", claimList);
checkUnique("hypotheses.json", readJson("hypotheses.json").hypotheses);
checkUnique("experiments.json", readJson("experiments.json").experiments);
checkUnique("sources/*.md", sources);
checkUnique("chapters/*.md", chapterList);
if (dupErrors.length > 0) {
  console.error("✗ build zastaven – duplicitní ID:");
  for (const e of dupErrors) console.error(`   ${e}`);
  process.exit(1);
}

const claims = claimList.map((c) => {
  const html = marked.parseInline
    ? marked.parseInline(c.statement)
    : c.statement;
  return { ...c, statementHtml: html };
});
const claimsById = Object.fromEntries(claims.map((c) => [c.id, c]));
const grades = readJson("claims.json").grades;

for (const part of book.parts) {
  for (const ch of part.chapters) {
    const doc = chapters[ch.id];
    ch.hasDraft = Boolean(doc);
    ch.words = doc?.words ?? 0;
    ch.draftStatus = doc?.status ?? null;
    // automatická vazba tvrzení → kapitola podle pole chapter v databázi;
    // ruční seznamy v book.json se tímto nahrazují (jeden zdroj pravdy)
    ch.claims = claimList.filter((c) => c.chapter === ch.id).map((c) => c.id);
  }
}

/* ---------- deník ---------- */
const section = (md, name) => {
  const re = new RegExp(`## ${name}\\s*\\n([\\s\\S]*?)(?=\\n## |$)`);
  const m = md.match(re);
  return m ? m[1].trim() : "";
};

const journal = [];
for (const file of readDir("journal")) {
  const raw = fs.readFileSync(path.join(CONTENT, "journal", file), "utf8");
  const { data, content } = matter(raw);
  journal.push({
    id: data.id ?? file.replace(/\.md$/, ""),
    date: data.date ?? "",
    module: String(data.module ?? ""),
    method: data.method ?? file,
    status: data.status ?? "zaznamenano",
    baseline: section(content, "Výchozí stav"),
    target: section(content, "Cíl"),
    measurement: section(content, "Měření"),
    result: section(content, "Výsledek"),
    note: section(content, "Poznámka"),
    file: `content/journal/${file}`,
  });
}
journal.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id.localeCompare(b.id)));

/* ---------- stats ---------- */
const allChapters = book.parts.flatMap((p) => p.chapters);
const stats = {
  parts: book.parts.length,
  chapters: allChapters.length,
  chaptersWithDraft: allChapters.filter((c) => c.hasDraft).length,
  texts: chapterList.length,
  draftWords: chapterList.reduce((n, c) => n + c.words, 0),
  sourceWords: sources.reduce((n, s) => n + s.words, 0),
  sources: sources.length,
  claims: claims.length,
  hypotheses: readJson("hypotheses.json").hypotheses.length,
  experiments: readJson("experiments.json").experiments.length,
  journal: journal.length,
  byGrade: ["A", "B", "C", "D", "E"].reduce((acc, g) => {
    acc[g] = claims.filter((c) => c.grade === g).length;
    return acc;
  }, {}),
};

/* ---------- index pro hledání ---------- */
const index = [
  ...sources.map((s) => ({
    kind: "zdroj",
    id: s.id,
    title: s.title,
    href: `/zdroje/${s.id}`,
    text: `${s.summary} ${s.plain}`.slice(0, 6000),
  })),
  ...claims.map((c) => ({
    kind: "tvrzení",
    id: c.id,
    title: c.statement,
    href: `/tvrzeni#${c.id}`,
    text: `${c.statement} ${c.evidence} ${c.counter} ${c.practice}`,
  })),
  ...allChapters.map((c) => ({
    kind: "kapitola",
    id: c.id,
    title: `${c.id} ${c.title}`,
    href: `/kapitola/${c.id}`,
    text: `${c.question} ${c.summary} ${chapters[c.id] ? stripMd(chapters[c.id].html) : ""}`,
  })),
  ...chapterList.map((c) => ({
    kind: "text",
    id: c.id,
    title: c.title,
    href: `/text/${c.id}`,
    text: stripMd(c.html),
  })),
];

fs.mkdirSync(OUT, { recursive: true });
const payload = {
  generatedAt: new Date().toISOString(),
  book,
  grades,
  claims,
  claimsById,
  hypotheses: readJson("hypotheses.json"),
  experiments: readJson("experiments.json"),
  sources,
  journal,
  chapters: chapterList,
  chaptersById: chapters,
  stats,
  index,
};
fs.writeFileSync(path.join(OUT, "content.json"), JSON.stringify(payload));

const kb = (fs.statSync(path.join(OUT, "content.json")).size / 1024).toFixed(0);
console.log(
  `✓ content.json (${kb} kB) · ${stats.parts} částí · ${stats.chapters} kapitol (${stats.chaptersWithDraft} s textem) · ` +
    `${stats.sources} zdrojů · ${stats.claims} tvrzení (A${stats.byGrade.A} B${stats.byGrade.B} C${stats.byGrade.C} D${stats.byGrade.D} E${stats.byGrade.E}) · ` +
    `${stats.hypotheses} hypotéz · ${stats.experiments} experimentů · ${stats.journal} zápisů v deníku · ${stats.sourceWords + stats.draftWords} slov celkem`
);
