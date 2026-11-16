#!/usr/bin/env node
// Sestaví sample pack knihy "Mysl je nástroj": titulní strana, obsah, úvod, afirmace, 3 kapitoly.
// Čte přímo content/ — nikdy needituj výstup, edituj zdroj.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");

const book = JSON.parse(read("content/book.json"));
const SAMPLE = ["p", "0", "0.1", "k1", "k4", "k16"];

const files = {
  p: "content/chapters/00-predmluva.md",
  "0": "content/chapters/00-uvod.md",
  "0.1": "content/chapters/00-afirmace.md",
  k1: "content/chapters/k1-hlava-je-nastroj.md",
  k4: "content/chapters/k4-co-dokaze-a-co-ne.md",
  k5: "content/chapters/k5-prvni-minuta.md",
  k16: "content/chapters/k16-cviceni-pred-zrcadlem.md",
};

const chapters = SAMPLE.map((id) => {
  const { data, content } = matter(read(files[id]));
  return { ...data, body: content.trim() };
});

const words = chapters.reduce((n, ch) => n + ch.body.split(/\s+/).length, 0);
const out = [];
out.push(`# ${book.title}`);
out.push(`### ${book.subtitle}`);
out.push("");
out.push("*Ukázka z rukopisu — předmluva, úvod, afirmace a tři kapitoly*");
out.push("");
out.push("Petr Piskacek");
out.push("");
out.push("---");
out.push("");
out.push("## Obsah ukázky");
out.push("");
chapters.forEach((ch, i) => out.push(`${i + 1}. ${ch.title}`));
out.push("");
out.push(`*${words} slov.` + ` Plná kniha: 7 částí, ${(book.parts.find((x) => x.id === "N").chapters.length)} kapitol.` + "*");
out.push("");
out.push("---");
out.push("");
for (const ch of chapters) {
  out.push(`# ${ch.title}`);
  if (ch.subtitle) out.push(`### ${ch.subtitle}`);
  out.push("");
  out.push(ch.body);
  out.push("");
  out.push("---");
  out.push("");
}
out.push(`*${book.title} — ${book.subtitle}. © Petr Piskacek.`);

mkdirSync(join(root, "sample"), { recursive: true });
const md = out.join("\n");
writeFileSync(join(root, "sample", "mysl-je-nastroj-sample.md"), md);

// Print-ready HTML pro "Uložit jako PDF" z prohlížeče (bez závislosti na pandoc/LaTeXu).
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const htmlBody = esc(md)
  .replace(/^### (.+)$/gm, "<h3>$1</h3>")
  .replace(/^## (.+)$/gm, "<h2>$1</h2>")
  .replace(/^# (.+)$/gm, "<h1>$1</h1>")
  .replace(/^\*\*(.+)\*\*$/gm, "<p><strong>$1</strong></p>")
  .replace(/^&gt; (.+)$/gm, "<blockquote>$1</blockquote>")
  .replace(/^---$/gm, "<hr>")
  .split(/\n{2,}/)
  .map((b) => (/^<(h1|h2|h3|hr|blockquote|p)/.test(b.trim()) ? b : `<p>${b.trim().replace(/\n/g, " ")}</p>`))
  .join("\n")
  .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
  .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
const css = `
@page { size: A5; margin: 18mm 16mm; }
body { font: 11pt/1.55 Georgia, "Times New Roman", serif; color: #1a1a1a; max-width: 34em; margin: 0 auto; padding: 24px; }
h1 { font-size: 20pt; margin: 2.2em 0 .4em; line-height: 1.15; }
h1:first-of-type { margin-top: 0; }
h2 { font-size: 14pt; margin: 1.6em 0 .3em; }
h3 { font-size: 11.5pt; font-style: italic; font-weight: normal; color: #555; margin: 0 0 1.2em; }
p { margin: 0 0 .85em; }
blockquote { margin: .8em 0; padding-left: 1em; border-left: 2px solid #bbb; font-style: italic; }
hr { border: 0; border-top: 1px solid #ddd; margin: 2.4em 0; page-break-after: always; }
h1 { page-break-before: always; }
h1:first-of-type { page-break-before: avoid; }
p { orphans: 3; widows: 3; }
h2, h3 { page-break-after: avoid; }
strong { font-weight: 700; }
`;
writeFileSync(
  join(root, "sample", "mysl-je-nastroj-sample.html"),
  `<!doctype html><html lang="cs"><meta charset="utf-8"><title>${esc(book.title)} — ukázka</title><style>${css}</style><body>${htmlBody}</body></html>`
);
console.log(`✓ sample/mysl-je-nastroj-sample.md + .html · ${chapters.length} textů · ${words} slov`);
