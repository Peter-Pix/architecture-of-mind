#!/usr/bin/env node
/**
 * ingest-source.mjs — uloží pasted text jako zdrojový dokument do content/sources/.
 *
 * Použití:
 *   node scripts/ingest-source.mjs <soubor.txt> --title "Název" --author petr|ai \
 *     --role vlastni-myslenka|reserse|analyza|osnova|rozhovor \
 *     --summary "Dvě věty o čem to je" --tags "mysl,emoce" [--slug muj-slug]
 *
 * Co dělá:
 *  1. vyčistí artefakty copy-paste z ChatGPT (\: \. \# \& &#x20;)
 *  2. najde další volné číslo (01-, 02-, ...)
 *  3. zapíše content/sources/NN-slug.md s YAML frontmatterem
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const ROOT = path.resolve(import.meta.dirname, "..");
const SOURCES = path.join(ROOT, "content", "sources");

const args = process.argv.slice(2);
const file = args[0];
if (!file) {
  console.error("Použití: node scripts/ingest-source.mjs <soubor.txt> --title ... --author petr|ai");
  process.exit(1);
}

const flags = {};
for (let i = 1; i < args.length; i += 2) {
  const key = args[i]?.replace(/^--/, "");
  if (key) flags[key] = args[i + 1] ?? "";
}

const clean = (s) =>
  s
    .replace(/&#x20;/g, " ")
    .replace(/\\([.:#&*_[\]()`~<>+=-])/g, "$1")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{4,}/g, "\n\n\n")
    .trim();

const slugify = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

const title = flags.title || path.basename(file, path.extname(file));
const author = flags.author || "petr";
const role = flags.role || "vlastni-myslenka";
const summary = flags.summary || "";
const tags = (flags.tags || "").split(",").map((t) => t.trim()).filter(Boolean);
const slug = flags.slug || slugify(title);

fs.mkdirSync(SOURCES, { recursive: true });
const existing = fs.readdirSync(SOURCES).filter((f) => /^\d\d-.*\.md$/.test(f));
const next = String(existing.length + 1).padStart(2, "0");
const filename = `${next}-${slug}.md`;

const raw = clean(fs.readFileSync(file, "utf8"));
const date = new Date().toISOString().slice(0, 10);

const body = `---
id: s${next}
order: ${Number(next)}
title: ${JSON.stringify(title)}
author: ${author}
role: ${role}
date: ${date}
summary: ${JSON.stringify(summary)}
tags: [${tags.map((t) => JSON.stringify(t)).join(", ")}]
---

${raw}
`;

fs.writeFileSync(path.join(SOURCES, filename), body);
console.log(`✓ content/sources/${filename}  (${raw.length} znaků)`);
