#!/usr/bin/env node
/**
 * restore-grades.mjs — obnoví známky A–E do frontmatterů content/claims/*.md.
 *
 * Kontext: při migraci tvrzení z monolitického claims.json do content/claims/*.md
 * (2026-11-22) se pole `grade` ztratilo a build je ticho nahrazuje "D"
 * (build-content.mjs: `grade: data.grade ?? "D"`). Tvhle skript známky vytáhne
 * z git historie a dopíše do frontmatterů.
 *
 * Zdroj: POSLEDNÍ revize content/claims.json v git historii, ve které je pole
 * "claims" neprázdné (tj. verze před vyprázdněním migrací).
 *
 * Použití:
 *   node scripts/restore-grades.mjs --check   # jen report, nic nezapisuje
 *   node scripts/restore-grades.mjs           # dopíše `grade: X` pod id:
 *
 * Idempotentní: soubory, které už ve frontmatteru grade mají, se nechávají být.
 * Neplatná známka (mimo A–E) se nezapisuje — jen se nahlásí.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const CLAIMS_DIR = path.join(ROOT, "content", "claims");
const REL = "content/claims.json";
const DRY = process.argv.includes("--check");
const VALID = new Set(["A", "B", "C", "D", "E"]);

const git = (args) =>
  execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

/* ---------- 1. najdi zdrojovou revizi ---------- */
const hashes = git(["log", "--follow", "--format=%H", "--", REL])
  .split("\n")
  .filter(Boolean);
if (hashes.length === 0) {
  console.error(`✗ ${REL} nemá v gitu žádnou historii`);
  process.exit(1);
}

let source = null; // { hash, date, claims }
for (const hash of hashes) {
  let raw;
  try {
    raw = git(["show", `${hash}:${REL}`]);
  } catch {
    continue; // v tomhle commitu soubor neexistoval
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    console.warn(`… ${hash.slice(0, 7)}: claims.json se nedá parsovat, jdu dál do minulosti`);
    continue;
  }
  if (Array.isArray(parsed.claims) && parsed.claims.length > 0) {
    source = {
      hash,
      date: git(["show", "-s", "--format=%ci", hash]).trim(),
      claims: parsed.claims,
    };
    break; // první (nejnovější) neprázdná verze
  }
}
if (!source) {
  console.error("✗ v git historii není žádná revize claims.json s neprázdnými tvrzeními");
  process.exit(1);
}
console.log(
  `✓ zdroj známek: claims.json @ ${source.hash.slice(0, 7)} (${source.date}) — ${source.claims.length} tvrzení`
);

const byId = new Map();
for (const c of source.claims) {
  if (c.id != null && c.grade != null) byId.set(String(c.id).trim(), String(c.grade).trim());
}

/* ---------- 2. projdi markdown soubory ---------- */
const missingInGit = [];
const badGrade = [];
const chapterMismatch = [];
let already = 0;
let wouldWrite = 0;
let written = 0;
let skipped = 0;

for (const file of fs.readdirSync(CLAIMS_DIR).filter((f) => f.endsWith(".md")).sort()) {
  const p = path.join(CLAIMS_DIR, file);
  const raw = fs.readFileSync(p, "utf8");
  if (!raw.startsWith("---")) {
    console.warn(`… ${file}: bez frontmatteru, přeskakuji`);
    skipped++;
    continue;
  }
  const endFm = raw.indexOf("\n---", 3);
  if (endFm === -1) {
    console.warn(`… ${file}: frontmatter neuzavřený, přeskakuji`);
    skipped++;
    continue;
  }
  const fm = raw.slice(0, endFm);
  const body = raw.slice(endFm);

  if (/^grade:/m.test(fm)) {
    already++;
    continue;
  }

  const idMatch = fm.match(/^id:\s*["']?([^"'\s#]+)["']?\s*$/m);
  const id = idMatch ? idMatch[1] : file.replace(".md", "");
  const grade = byId.get(id);

  if (grade == null) {
    missingInGit.push(`${file} (id ${id})`);
    continue;
  }
  if (!VALID.has(grade)) {
    badGrade.push(`${file}: "${grade}"`);
    continue;
  }

  // porovnej chapter s git verzí — pomoc i pro druhou opravu (ID konvence)
  const fmChapter = fm.match(/^chapter:\s*["']?([^"'\s#]+)["']?/m);
  const gitClaim = source.claims.find((c) => String(c.id).trim() === id);
  if (fmChapter && gitClaim?.chapter && String(gitClaim.chapter).trim() !== fmChapter[1]) {
    chapterMismatch.push(`${file}: md "${fmChapter[1]}" vs git "${gitClaim.chapter}"`);
  }

  if (DRY) {
    wouldWrite++;
    continue;
  }

  const insertAfter = idMatch ? fm.indexOf(idMatch[0]) + idMatch[0].length : 3;
  const next = fm.slice(0, insertAfter) + `\ngrade: ${grade}` + fm.slice(insertAfter);
  fs.writeFileSync(p, next + body);
  written++;
}

/* ---------- 3. report ---------- */
console.log(
  DRY
    ? `… suchý běh: ${wouldWrite} souborů by se doplnilo, ${already} už grade má, ${skipped} vynecháno`
    : `✓ hotovo: ${written} doplněno, ${already} už grade měly, ${skipped} vynecháno`
);
if (chapterMismatch.length > 0) {
  console.warn(`… rozdíly v chapter (md vs git) — jen pro informaci, nic neměněno:`);
  for (const m of chapterMismatch) console.warn(`   ${m}`);
}
if (missingInGit.length > 0)
  console.warn(`… bez možnosti obnovy (${missingInGit.length}): ${missingInGit.join(", ")}`);
if (badGrade.length > 0) {
  console.error(`✗ neplatné známky — NENÍ zapsáno: ${badGrade.join(", ")}`);
  process.exit(1);
}
