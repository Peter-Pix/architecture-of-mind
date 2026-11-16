#!/usr/bin/env node
// PDF z sample packu přes Chrome headless. Bez pandocu a bez LaTeXu.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const html = join(root, "sample", "mysl-je-nastroj-sample.html");
const pdf = join(root, "sample", "mysl-je-nastroj-sample.pdf");

const CHROME = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
].find((p) => existsSync(p));

if (!CHROME) {
  console.error("Chrome nenalezen — PDF se generuje jen přes Chrome headless.");
  process.exit(1);
}
if (!existsSync(html)) {
  console.error("Chybí sample/mysl-je-nastroj-sample.html — spusť `npm run sample`.");
  process.exit(1);
}
mkdirSync(join(root, "sample"), { recursive: true });

execFileSync(
  CHROME,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-pdf-header-footer",
    "--no-sandbox",
    `--print-to-pdf=${pdf}`,
    `file://${html}`,
  ],
  { stdio: "inherit", timeout: 120_000 }
);
console.log(`✓ sample/mysl-je-nastroj-sample.pdf`);
