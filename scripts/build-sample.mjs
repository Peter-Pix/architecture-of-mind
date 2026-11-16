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
const SAMPLE = ["0", "0.1", "k1", "k4", "k5"];

const files = {
  "0": "content/chapters/00-uvod.md",
  "0.1": "content/chapters/00-afirmace.md",
  k1: "content/chapters/k1-hlava-je-nastroj.md",
  k4: "content/chapters/k4-co-dokaze-a-co-ne.md",
  k5: "content/chapters/k5-prvni-minuta.md",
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
out.push("*Ukázka z rukopisu — úvod, afirmace a tři kapitoly*");
out.push("");
out.push("Petr Piskacek");
out.push("");
out.push("---");
out.push("");
out.push("## Obsah ukázky");
out.push("");
chapters.forEach((ch, i) => out.push(`${i + 1}. ${ch.title}`));
out.push("");
out.push(`*${words} slov.` + " Plná kniha: 6 částí, 24 kapitol." + "*");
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

mkdirSync(join(root, "dist"), { recursive: true });
const target = join(root, "dist", "mysl-je-nastroj-sample.md");
writeFileSync(target, out.join("\n"));
console.log(`✓ dist/mysl-je-nastroj-sample.md · ${chapters.length} textů · ${words} slov`);
