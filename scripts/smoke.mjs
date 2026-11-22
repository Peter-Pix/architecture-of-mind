#!/usr/bin/env node
/**
 * smoke.mjs — vyrenderuje každou routu přes React SSR a zkontroluje obsah.
 * Chytá runtime chyby, které typecheck nevidí. Nespouští efekty ani fetch.
 *
 * Routy kapitol se generují z content.json — žádný ručně udržovaný seznam.
 * Když se osnova předělá, test se přizpůsobí sám; ručně se doplňují jen
 * konkrétní fráze u kapitol, kde chceme ověřit, že se vykreslilo tělo.
 */
import { createServer } from "vite";
import { readFileSync } from "node:fs";
import React from "react";
import { renderToString } from "react-dom/server";

const stubWindow = {
  location: { hash: "#/" },
  addEventListener() {},
  removeEventListener() {},
  scrollTo() {},
  setTimeout,
  clearTimeout,
  matchMedia: () => ({ matches: false, addEventListener() {} }),
};
globalThis.window = stubWindow;
globalThis.document = { getElementById: () => null, addEventListener() {} };

const content = JSON.parse(readFileSync(new URL("../src/generated/content.json", import.meta.url), "utf8"));
const allChapters = content.book.parts.flatMap((p) => p.chapters);

// Tělo kapitoly musí obsahovat aspoň jednu větu, která je jen v něm.
const BODY_NEEDLES = {
  p: ["jen do toho stromu ne"],
  u: ["perpetuum mobile"],
  d0: ["pět kategorií"],
  d4: ["hlídání myšlenek, které nahradilo jednání"],
  c1: ["nemám na to ruku"],
  c4: ["Talent může ovlivnit, odkud startuješ"],
  c4b: ["open-label placebo"],
  c5: ["Telefon zůstane na stole"],
  c6: ["Hlas z osmé třídy"],
  c7: ["ty jsi vždycky byl nemehlo"],
  c8: ["Jistota totiž mluví"],
  c9: ["představa trénuje rozhodování, ne svaly"],
  c11: ["Nácvik proher"],
  c13: ["souvislost, ne zákon"],
  c14: ["Tři a půl hodiny"],
  c15: ["automatické napodobování"],
  c17: ["gorila"],
  c18: ["respirační sinusová arytmie"],
  c19: ["dvacet tisíc"],
  c20: ["Rok poté"],
  d1: ["co by tě vyvedlo z víry"],
  d2: ["no-signaling"],
  d3: ["Musím začít"],
};

const routes = [
  ["#/", ["The Architecture", "Rozložení důkazů", "Pokrytí osnovy"]],
  ["#/osnova", ["Osnova", "Nástroj", "Dodatky"]],
  ["#/texty", ["Co je napsané", "Manifest"]],
  ["#/text/manifest", ["Manifest", "Knih o síle myšlenek jsou tuny"]],
  ["#/zdroje", ["Odkud to všechno je", "Vlastní myšlenky"]],
  ["#/zdroj/s09", ["Reality Shaping", "Zdroj"]],
  ["#/tvrzeni", ["tvrzení, každé se známkou", "Korelace"]],
  ["#/hypotezy", ["Co si myslíme, že platí"]],
  ["#/experimenty", ["Experimenty", "121 ze 400"]],
  ["#/metodika", ["Jak tenhle projekt funguje", "Známky evidence"]],
  ["#/synchrony", ["Synchrony 001", "hranice"]],
  ["#/synchrony?seed=test1234&n=200&role=sender", ["Odesílatel", "Další karta"]],
  ["#/synchrony?seed=test1234&n=400&role=receiver", ["Příjemce", "Která barva to je?", "Klávesy 1–4"]],
  ["#/denik", ["Co se skutečně stalo", "Reprogramming the Past"]],
  ["#/neexistuje", ["Tahle stránka neexistuje"]],
];

// Každá kapitola: outline route musí znát titulek, text route musí mít i tělo.
for (const ch of allChapters) {
  const needles = [ch.title];
  if (BODY_NEEDLES[ch.id]) needles.push(...BODY_NEEDLES[ch.id]);
  routes.push([`#/kapitola/${ch.id}`, [ch.title]]);
  routes.push([`#/text/${ch.id}`, needles]);
}

const vite = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

let failed = 0;
try {
  const mod = await vite.ssrLoadModule("/src/App.tsx");
  const App = mod.default;
  for (const [hash, needles] of routes) {
    globalThis.window.location.hash = hash;
    let html = "";
    try {
      html = renderToString(React.createElement(App));
    } catch (err) {
      failed++;
      console.log(`✗ ${hash} — render error: ${err.message}`);
      continue;
    }
    const missing = needles.filter((n) => !html.includes(n));
    if (missing.length) {
      failed++;
      console.log(`✗ ${hash} — chybí: ${missing.join(", ")} (${html.length} znaků)`);
    } else {
      console.log(`✓ ${hash} — ${html.length} znaků`);
    }
  }
  console.log(`\n${routes.length} rout`);
} finally {
  await vite.close();
}

console.log(failed === 0 ? "VŠECHNY ROUTY OK" : `${failed} ROUT SELHALO`);
process.exit(failed === 0 ? 0 : 1);
