#!/usr/bin/env node
/**
 * smoke.mjs — vyrenderuje každou routu přes React SSR a zkontroluje obsah.
 * Chytá runtime chyby, které typecheck nevidí. Nespouští efekt y ani fetch.
 */
import { createServer } from "vite";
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

const routes = [
  ["#/", ["The Architecture", "Rozložení důkazů", "Pokrytí osnovy"]],
  ["#/osnova", ["Deset částí", "Co je realita?", "Sociální rezonance"]],
  ["#/texty", ["Co je napsané", "Manifest"]],
  ["#/text/manifest", ["Manifest", "Knih o síle myšlenek jsou tuny"]],
  ["#/text/k1", ["nemám na to ruku", "Přelož diagnózu na dovednost"]],
  ["#/text/k6", ["Telefon zůstane na stole", "Tři věty, které noc nezachrání"]],
  ["#/text/k7", ["Hlas z osmé třídy", "Ochránce", "Vnitřní dialog"]],
  ["#/text/k10", ["Test lži", "Mluvím první, neomlouvám se"]],
  ["#/text/k14", ["ranní scénář", "tři věty"]],
  ["#/text/k15", ["deník dominantních myšlenek", "souvislost, ne zákon"]],
  ["#/experimenty", ["Deník dominantních myšlenek"]],
  ["#/text/k16", ["Tři a půl hodiny", "zrcadlo"]],
  ["#/text/k23", ["Když ti nikdo neřekne ne", "dvacet tisíc"]],
  ["#/text/k27", ["Mysl je nástroj, který se dá trénovat"]],
  ["#/text/k28", ["Rok poté"]],
  ["#/text/k29", ["Šest otázek skeptika", "co by tě vyvedlo z víry"]],
  ["#/text/3.3", ["Srdce, HRV a koherence", "respirační sinusová arytmie"]],
  ["#/text/3.4", ["Placebo a nocebo", "open-label placebo"]],
  ["#/text/5.1", ["Paměť není videozáznam", "Jistota totiž mluví"]],
  ["#/text/6.3", ["Emoční nákaza", "automatické napodobování"]],
  ["#/text/9.1", ["Energie, hmota, informace", "účetní veličina"]],
  ["#/text/9.2", ["Co kvantová mechanika skutečně říká", "no-signaling"]],
  ["#/text/p", ["soused a sáně", "tak si ty sáně sežer", "Nikdo mu nic neudělal"]],
  ["#/kapitola/0", ["Úvod: proč tahle kniha vzniká"]],
  ["#/text/0", ["Začalo to jedním večerem", "perpetuum mobile"]],
  ["#/text/0.1", ["Afirmace na ráno a na noc", "Musím začít", "Nikdo to za mě neudělá"]],
  ["#/kapitola/2.2", ["Pozornost jako filtr"]],
  ["#/text/2.2", ["Pozornost jako filtr", "gorila", "Protiargument"]],
  ["#/kapitola/3.5", ["Voda, buňky", "Co má kapitola říct"]],
  ["#/kapitola/8.6", ["Jak bychom kolektivní vědomí testovali"]],
  ["#/zdroje", ["Odkud to všechno je", "Vlastní myšlenky"]],
  ["#/zdroj/s09", ["Reality Shaping", "Kapitoly, které z toho čerpají"]],
  ["#/tvrzeni", ["tvrzení, každé se známkou", "Korelace"]],
  ["#/hypotezy", ["Co si myslíme, že platí", "Social Resonance"]],
  ["#/experimenty", ["Experimenty", "Social Resonance Test", "121 ze 400", "Fáze B"]],
  ["#/kapitola/6.7", ["Synchronizace vědomí"]],
  ["#/hypotezy", ["Synchronizace blízkých lidí"]],
  ["#/metodika", ["Jak tenhle projekt funguje", "Známky evidence"]],
  ["#/synchrony", ["Synchrony 001", "hranice"]],
  ["#/synchrony?seed=test1234&n=200&role=sender", ["Odesílatel", "Další karta"]],
  ["#/synchrony?seed=test1234&n=400&role=receiver", ["Příjemce", "Která barva to je?", "Klávesy 1–4"]],
  ["#/denik", ["Co se skutečně stalo", "Reprogramming the Past"]],
  ["#/neexistuje", ["Tahle stránka neexistuje"]],
];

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
} finally {
  await vite.close();
}

console.log(failed === 0 ? "\nVŠECHNY ROUTY OK" : `\n${failed} ROUT SELHALO`);
process.exit(failed === 0 ? 0 : 1);
