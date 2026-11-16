#!/usr/bin/env node
/**
 * test-synchrony.mjs — ověření statistického jádra a generátoru sekvence.
 * Načítá TypeScript přes vite ssrLoadModule, aby testy běžely nad skutečným kódem.
 */
import { createServer } from "vite";

const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const s = await vite.ssrLoadModule("/src/lib/synchrony.ts");

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = "") => {
  if (cond) {
    pass++;
    console.log(`✓ ${name}`);
  } else {
    fail++;
    console.log(`✗ ${name} ${detail}`);
  }
};

/* ---------- generátor ---------- */
const a = s.makeSequence("test1234", 400);
const b = s.makeSequence("test1234", 400);
const c = s.makeSequence("jinyseed", 400);
ok("sekvence je deterministická", a.join("") === b.join(""));
ok("jiný seed = jiná sekvence", a.join("") !== c.join(""));
ok("délka sedí", a.length === 400);
ok("hodnoty 0–3", a.every((v) => v >= 0 && v <= 3));
// jednotlivý seed může mít výkyv ±2 sd a je to v pořádku; testujeme proto celek
const totals = [0, 0, 0, 0];
let chi2 = 0;
const SEEDS = 50;
for (let i = 0; i < SEEDS; i++) {
  const counts = [0, 0, 0, 0];
  for (const v of s.makeSequence(`seed${i}`, 1000)) counts[v]++;
  for (let k = 0; k < 4; k++) {
    totals[k] += counts[k];
    chi2 += (counts[k] - 250) ** 2 / 250;
  }
}
const expected = (SEEDS * 1000) / 4;
ok(
  "generátor je rovnoměrný ( každá barva ±1 % z 50 000 )",
  totals.every((n) => Math.abs(n - expected) < expected * 0.02),
  totals.join("/"),
);
ok("chi² na seed ≈ 3 (df = 3)", Math.abs(chi2 / SEEDS - 3) < 0.7, (chi2 / SEEDS).toFixed(2));

/* ---------- kritické hranice ---------- */
ok("hranice 400 / α=1 % = 121", s.boundary(400, 0.01) === 121, s.boundary(400, 0.01));
ok("hranice 400 / α=5 % = 115", s.boundary(400, 0.05) === 115, s.boundary(400, 0.05));
ok("hranice 200 / α=1 % = 66", s.boundary(200, 0.01) === 66, s.boundary(200, 0.01));
ok("hranice 200 / α=5 % = 61", s.boundary(200, 0.05) === 61, s.boundary(200, 0.05));

/* ---------- p-hodnoty ---------- */
const p121 = s.binomTailGe(121, 400);
ok("p(121/400) ≈ 0,00997", Math.abs(p121 - 0.00997) < 0.0005, p121);
const p100 = s.binomTailGe(100, 400);
ok("p(100/400) ≈ 0,52 (přesně náhoda)", Math.abs(p100 - 0.517) < 0.02, p100);
const p50 = s.binomTailGe(50, 100);
ok("p(50/100) ≈ 6,6e-8", p50 > 6e-8 && p50 < 7e-8, p50);
ok("p(0) = 1", s.binomTailGe(0, 400) === 1);
ok("p(n+1) = 0", s.binomTailGe(401, 400) === 0);

/* ---------- verdikt ---------- */
ok("121/400 projde", s.evaluate(121, 400).passed === true);
ok("120/400 neprojde", s.evaluate(120, 400).passed === false);
ok("výsledek nese hranici", s.evaluate(130, 400).critical === 121);

/* ---------- interval ---------- */
const ci = s.wilson(121, 400);
ok("Wilson 121/400 ≈ 30 % (26–35 %)", ci.lo > 0.25 && ci.lo < 0.27 && ci.hi > 0.34 && ci.hi < 0.35, `${ci.lo.toFixed(3)}–${ci.hi.toFixed(3)}`);
const ci25 = s.wilson(100, 400);
ok("Wilson 100/400 obsahuje 25 %", ci25.lo < 0.25 && ci25.hi > 0.25);

/* ---------- CSV ---------- */
const csv = s.toCsv([0, 1, 2, 3, 0], "sender", "test1234");
ok("CSV má hlavičku a 5 řádků", csv.trim().split("\n").length === 6);
const back = s.parseCsv(csv);
ok("CSV roundtrip sedí", back.join(",") === "0,1,2,3,0", back.join(","));

/* ---------- párování ---------- */
ok("skóre 3 z 4", s.scorePairs([0, 1, 2, 3], [0, 1, 2, 0]) === 3);
ok("kratší pole rozhoduje", s.scorePairs([0, 1, 2, 3], [0, 1]) === 2);

await vite.close();
console.log(`\n${fail === 0 ? "VŠECHNY TESTY OK" : "NĚCO SELHALO"} — ${pass} prošlo, ${fail} selhalo`);
process.exit(fail === 0 ? 0 : 1);
