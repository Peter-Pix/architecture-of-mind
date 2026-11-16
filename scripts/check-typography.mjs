#!/usr/bin/env node
// Kontrola české typografie v kapitolách. Zdroj pravdy = content/chapters/*.md.
// Raw poznámky v content/sources/ se nekontrolují — jsou to surové přepisy.
// Návratový kód 1 = nález.
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const dir = join(root, "content", "chapters");
const files = readdirSync(dir).filter((f) => f.endsWith(".md")).sort();

const rules = [
  { id: "pomlcka", re: /—/g, msg: "em dash — patří do angličtiny; česky je pomlčka –" },
  { id: "trojtecka", re: /\.\.\./g, msg: "tři tečky mají být jeden znak …" },
  { id: "dvojita-mezera", re: / {2,}/g, msg: "dvojitá mezera" },
  { id: "mezera-pred-interpunkci", re: / [,.;:!?](?!\d)/g, msg: "mezera před interpunkcí" },
  { id: "rovna-uvozovka", re: /"/g, msg: "rovná uvozovka; česky „text“" },
];

const findings = [];
for (const name of files) {
  const file = relative(root, join(dir, name));
  const lines = readFileSync(join(dir, name), "utf8").split("\n");
  // frontmatter končí druhým ---, uvnitř jsou rovné uvozovky legitimní
  let fmEnd = 0;
  if (lines[0] === "---") {
    for (let i = 1; i < lines.length; i++) {
      if (lines[i] === "---") { fmEnd = i; break; }
    }
  }
  lines.forEach((line, ln) => {
    if (ln <= fmEnd) return;
    for (const rule of rules) {
      rule.re.lastIndex = 0;
      let m;
      while ((m = rule.re.exec(line)) !== null) {
        if (rule.id === "dvojita-mezera" && m.index === 0) continue;
        const from = Math.max(0, m.index - 30);
        const to = m.index + 30;
        findings.push({
          file, line: ln + 1, rule: rule.id, msg: rule.msg,
          context: `…${line.slice(from, to).trim()}…`,
        });
      }
    }
  });
}

if (findings.length === 0) {
  console.log(`✓ typografie OK (${files.length} kapitol)`);
  process.exit(0);
}
for (const f of findings) {
  console.log(`${f.file}:${f.line}  [${f.rule}] ${f.msg}`);
  console.log(`   ${f.context}`);
}
console.log(`\n✗ ${findings.length} nálezů`);
process.exit(1);
