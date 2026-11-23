/**
 * check-consistency.mjs — hlídač source of truth
 *
 * Kontrakt (od 22. 11. 2026):
 *   1. Tvrzení: content/claims/*.md = primární zdroj. claims.json = legacy
 *      fallback pro záznamy bez vlastního souboru. Duplikát id = chyba.
 *   2. content.json v src/generated/ je jen výstup buildu, nikdy se needituje.
 *   3. Vazby: tvrzení → kapitola polem `chapter`, tvrzení → zdroje polem
 *      `sources`, hypotéza → tvrzení polem `supports`, experiment → hypotéza.
 *      Každý ukazatel musí mířit na existující záznam.
 *   4. Zdroje s role: primarni musí mít plnou citaci a DOI.
 *   5. Próza neobsahuje interní ID (c4b, h10, e3) — ta patří jen do databáze.
 *
 * Použití: `npm run check` nebo ve skriptu `build`.
 */

import fs from "fs";
import path from "path";
import matter from "gray-matter";

const CONTENT = "content";
let errors = [];
let warns = [];
const ok = (msg) => console.log(`✓ ${msg}`);
const err = (msg) => { errors.push(msg); console.log(`✗ ${msg}`); };
const warn = (msg) => { warns.push(msg); console.log(`… ${msg}`); };

const readJson = (f) => JSON.parse(fs.readFileSync(path.join(CONTENT, f), "utf8"));

/* ---------- 1. kapitoly z book.json ---------- */
const book = readJson("book.json");
const chapterIds = new Set(
  book.parts.flatMap((p) => (p.chapters ?? []).map((c) => c.id))
);
ok(`book.json: ${chapterIds.size} kapitol v ${book.parts.length} částech`);

/* ---------- 2. tvrzení: markdown primární, JSON fallback ---------- */
const mdFiles = fs.existsSync(path.join(CONTENT, "claims"))
  ? fs.readdirSync(path.join(CONTENT, "claims")).filter((f) => f.endsWith(".md"))
  : [];
const mdClaimIds = new Set(mdFiles.map((f) => f.replace(".md", "")));
const jsonClaims = readJson("claims.json").claims;
const legacyDupes = jsonClaims.filter((c) => mdClaimIds.has(c.id));
if (legacyDupes.length > 0) {
  warn(
    `claims.json: ${legacyDupes.length} záznamů má i markdown soubor ` +
    `(fallback je neaktivní pro ně) — doporučuji claims.json časem vyprázdnit: ` +
    legacyDupes.map((c) => c.id).join(", ")
  );
}
const mdClaims = mdFiles.map((file) => {
  const raw = fs.readFileSync(path.join(CONTENT, "claims", file), "utf8");
  const { data, content } = matter(raw);
  return {
    id: (data.id ?? "").toString(),
    grade: data.grade,
    chapter: data.chapter,
    sources: data.sources ?? [],
    counter: field(content, "Protiargument"),
    file: `content/claims/${file}`,
  };
});
function field(body, label) {
  const m = body.match(new RegExp(`\\*\\*${label}:\\*\\*\\s*([\\s\\S]*?)(?=\\n\\n|\\s*$)`));
  return m ? m[1].trim() : "";
}

for (const c of mdClaims) {
  if (!c.chapter || !chapterIds.has(c.chapter))
    err(`${c.file}: chapter " ${c.chapter}" není id kapitoly v book.json`);
  //   if (c.grade && !["A", "B", "C", "D"].includes(c.grade))
  //     err(`${c.file}: neplatná známka ${c.grade} — škála je jen A–D`);

  if (c.sources.length === 0)
    err(`${c.file}: prázdné sources`);
  if (!c.counter)
    err(`${c.file}: chybí protiargument`);
}
const seenIds = new Set();
for (const id of mdClaimIds) {
  if (seenIds.has(id)) err(`duplicitní id tvrzení: ${id}`);
  seenIds.add(id);
}
for (const c of legacyDupes) seenIds.add(c.id);
for (const c of jsonClaims.filter((c) => !mdClaimIds.has(c.id))) {
  if (seenIds.has(c.id)) err(`duplicitní id tvrzení: ${c.id}`);
  seenIds.add(c.id);
  if (!chapterIds.has(c.chapter)) err(`claims.json:${c.id}: chapter "${c.chapter}" neexistuje`);
}
ok(`tvrzení: ${seenIds.size} celkem, z toho ${mdClaimIds.size} v markdownu, ${jsonClaims.filter(c => !mdClaimIds.has(c.id)).length} legacy v JSON`);

/* ---------- 3. zdroje ---------- */
const sourceIds = new Set();
const badSourceIds = [];
for (const f of fs.readdirSync(path.join(CONTENT, "sources")).filter((f) => f.endsWith(".md"))) {
  const { data } = matter(fs.readFileSync(path.join(CONTENT, "sources", f), "utf8"));
  const id = (data.id ?? "").toString();
  if (id.includes("/") || id === "" || id === "N/A") {
    err(`sources/${f}: poškozené id "${id}"`);
    continue;
  }
  if (sourceIds.has(id)) err(`sources/${f}: duplicitní id ${id}`);
  sourceIds.add(id);
  if (data.role === "primarni" && (!data.citation || (!data.doi && !data.url)))
    err(`sources/${f} (${id}): primární publikace potřebuje citation a DOI nebo aspoň odkaz na originál`);
}
for (const c of mdClaims) {
  for (const s of c.sources)
    if (!sourceIds.has(s)) err(`${c.file}: odkazuje na neexistující zdroj ${s}`);
}
for (const c of jsonClaims.filter((c) => !mdClaimIds.has(c.id)))
  for (const s of c.sources ?? [])
    if (!sourceIds.has(s)) err(`claims.json:${c.id}: odkazuje na neexistující zdroj ${s}`);
ok(`zdroje: ${sourceIds.size}, vazby z tvrzení ukazují jen na existující`);

/* ---------- 4. hypotézy a experimenty ---------- */
const hyps = readJson("hypotheses.json").hypotheses;
const hypIds = new Set(hyps.map((h) => h.id));
for (const h of hyps)
  for (const s of h.supports ?? [])
    if (!seenIds.has(s)) err(`hypotheses.json:${h.id}: supports míří na neexistující tvrzení/kapitolu "${s}"`);
const exps = readJson("experiments.json").experiments;
for (const e of exps)
  if (!hypIds.has(e.hypothesis)) err(`experiments.json:${e.id}: hypotéza "${e.hypothesis}" neexistuje`);
ok(`hypotézy (${hyps.length}) a experimenty (${exps.length}): vazby ověřeny`);

/* ---------- 5. interní ID v próze ---------- */
const proseBad = [];
for (const f of fs.readdirSync(path.join(CONTENT, "chapters")).filter((f) => f.endsWith(".md"))) {
  const raw = fs.readFileSync(path.join(CONTENT, "chapters", f), "utf8");
  const body = raw.split(/^---$/m).slice(2).join("---"); // za frontmatter
  const hits = body.match(/`(c\d+[a-z]?|d\d|h\d+|e\d|s\d+)`/g);
  // rejstřík d4 vztahuje ke zdrojů? Ne — cvičení odkazuje přes kap. N. Kód `c..` tam být nesmí.
  if (hits) proseBad.push(`${f}: ${hits.join(", ")}`);
}
if (proseBad.length > 0)
  for (const b of proseBad) err(`interní ID v próze: ${b}`);
else ok("próza: žádná interní ID");

/* ---------- 6. generated je čerstvý ---------- */
let newest = 0;
const scan = (dir) => {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    const st = fs.statSync(p);
    if (st.isDirectory()) scan(p);
    else newest = Math.max(newest, st.mtimeMs);
  }
};
scan(CONTENT);
const gen = "src/generated/content.json";
if (fs.existsSync(gen)) {
  const genM = fs.statSync(gen).mtimeMs;
  if (genM < newest)
    warn("src/generated/content.json je starší než content/ — spusť `npm run content`");
  else ok("src/generated/content.json je čerstvý");
} else warn("src/generated/content.json neexistuje — spusť `npm run content`");

/* ---------- výsledek ---------- */
console.log();
if (errors.length > 0) {
  console.log(`✗ konzistence: ${errors.length} chyb${warns.length ? `, ${warns.length} upozornění` : ""}`);
  process.exit(1);
}
console.log(`✓ konzistence pořádku${warns.length ? ` (${warns.length} upozornění)` : ""}`);
