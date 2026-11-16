#!/usr/bin/env node
// PDF z sample packu přes Chrome headless. Bez pandocu a bez LaTeXu.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const NAMES = process.argv[2] ? [process.argv[2]] : ["mysl-je-nastroj-sample", "vysvetleni-sample"];

const CHROME = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
].find((p) => existsSync(p));

if (!CHROME) {
  console.error("Chrome nenalezen — PDF se generuje jen přes Chrome headless.");
  process.exit(1);
}
for (const name of NAMES) {
  if (!existsSync(join(root, "sample", `${name}.html`))) {
    console.error(`Chybí sample/${name}.html — spusť \`npm run sample\`.`);
    process.exit(1);
  }
}
mkdirSync(join(root, "sample"), { recursive: true });

for (const name of NAMES) {
  execFileSync(
    CHROME,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-pdf-header-footer",
      "--no-sandbox",
      `--print-to-pdf=${join(root, "sample", `${name}.pdf`)}`,
      `file://${join(root, "sample", `${name}.html`)}`,
    ],
    { stdio: "inherit", timeout: 120_000 }
  );
  console.log(`✓ sample/${name}.pdf`);
}
