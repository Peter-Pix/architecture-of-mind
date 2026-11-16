#!/usr/bin/env node
// Sestaví sample pack knihy "Mysl je nástroj" — dvě sady:
//   1) mysl-je-nastroj-sample: titulní strana, obsah, předmluva, úvod, afirmace, 3 kapitoly
//   2) vysvetleni-sample: vysvětlovací části (rychlá a stručná vysvětlení složitých věcí)
// Čte přímo content/ — nikdy needituj výstup, edituj zdroj.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Pevná mezera za jednopísmennou předložkou/spojkou. Jen pro sazbu (HTML → PDF).
// Do content/ se nesahá: zdroj má obyčejné mezery, aby se v něm dobře editovalo.
// Bez tohohle zůstávají na konci řádku „v", „k", „a" — v tisku je to vidět na první pohled.
const PREPS = "ksvzouaiKSVZOUAI";
function nbsp(html) {
  const re = new RegExp(`(^|[\\s(„"“‘–/])[${PREPS}] `, "g");
  return html
    .split(/(<[^>]+>)/g)
    .map((part) =>
      part.startsWith("<")
        ? part
        : part.replace(re, (m, pre) => `${pre}${m.slice(pre.length, pre.length + 1)}\u00a0`)
    )
    .join("");
}

const read = (p) => readFileSync(join(root, p), "utf8");

const book = JSON.parse(read("content/book.json"));

// Mapa id → soubor se čte z frontmatteru, ne ručně. Při změně osnovy
// se sample nerozbije na přejmenovaném souboru.
const files = {};
for (const f of readdirSync(join(root, "content", "chapters"))) {
  if (!f.endsWith(".md")) continue;
  const raw = readFileSync(join(root, "content", "chapters", f), "utf8");
  const idm = raw.match(/^id:\s*"?([^"\n]+)"?/m);
  if (idm) files[idm[1].trim()] = `content/chapters/${f}`;
}

const SETS = [
  {
    name: "mysl-je-nastroj-sample",
    ids: ["p", "u", "c1", "c4", "c5", "c14"],
    intro: "*Ukázka z rukopisu — předmluva, úvod a čtyři kapitoly*",
    footer: () => {
      const parts = book.parts.filter((x) => /^[1-6]$/.test(x.id));
      const chapters = parts.reduce((n, x) => n + x.chapters.length, 0);
      return ` Plná kniha: ${parts.length} částí, ${chapters} kapitol.`;
    },
  },
  {
    name: "vysvetleni-sample",
    ids: ["d2", "d1", "d3"],
    intro: "*Dodatky — pro toho, kdo chce vědět, kde je hranice*",
    footer: () => " Vzniklo bez Petra; k přečtení a přepsání.",
  },
];

const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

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

mkdirSync(join(root, "sample"), { recursive: true });

for (const set of SETS) {
  const chapters = set.ids.map((id) => {
    const { data, content } = matter(read(files[id]));
    return { ...data, body: content.trim() };
  });

  const words = chapters.reduce((n, ch) => n + ch.body.split(/\s+/).length, 0);
  const out = [];
  out.push(`# ${book.title}`);
  out.push(`### ${book.subtitle}`);
  out.push("");
  out.push(set.intro);
  out.push("");
  out.push("Petr Piskacek");
  out.push("");
  out.push("---");
  out.push("");
  out.push("## Obsah");
  out.push("");
  chapters.forEach((ch, i) => out.push(`${i + 1}. ${ch.title}`));
  out.push("");
  out.push(`*${words} slov.` + set.footer() + "*");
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

  const md = out.join("\n");
  writeFileSync(join(root, "sample", `${set.name}.md`), md);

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

  writeFileSync(
    join(root, "sample", `${set.name}.html`),
    `<!doctype html><html lang="cs"><meta charset="utf-8"><title>${esc(book.title)} — ${set.name}</title><style>${css}</style><body>${nbsp(htmlBody)}</body></html>`
  );
  console.log(`✓ sample/${set.name}.md + .html · ${chapters.length} textů · ${words} slov`);
}
