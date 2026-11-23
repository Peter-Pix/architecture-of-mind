# Plán posunu — 22. 11. 2026

Souhrn po prohlídce celého nasbíraného materiálu (38 kapitol, 108 tvrzení, 18 hypotéz,
8 experimentů, 48 zdrojů, plány, žánrová analýza, deník, osnova). Rozděleno na co je
dobré, co horší, co neakceptovatelné — a pak fáze, kudy jdeme dál.

---

## Co je dobré — a zůstává

1. **Hlas.** 30 kapitol je v Petrově hlase: krátké věty, kontrast, hranice přiznaná.
   Typografie napříč 38 soubory je čistá (nula em dashů). Manifest je přepsaný.
2. **Metodická páteř.** Databáze tvrzení se známkami, hypotézy s podmínkou vyvrácení,
   protokoly experimentů s pravidlem neúspěchu. Tohle knihu odlišuje od Murphyho i
   Byrnea — a je to přesně to, co v žánru nemá konkurenci.
3. **Žánrová analýza** (`content/zanr-a-komparacni-tituly.md`) je nejhodnotnější
   strategický dokument projektu. Ne proto, že srovnává, ale proto, že pojmenovává
   pět dluhů, které se v textu nevidí (níže, fáze 4).
4. **Infrastruktura.** `restore-grades.mjs`, `check-consistency.mjs`, build, typo,
   smoke. Nástroje existují a jsou připravené — jen se zatím nespustily v čistém stavu.

## Co je horší — dluhy, které nerušují, ale zpomalují

1. **Čísla se rozcházejí napříč dokumenty.** README říká 48 zdrojů / 108 tvrzení;
   žánrová analýza „81 tvrzení / 67 500 slov / 28 kapitol“; restruktura „58 037 slov /
   25 textů“; koncepce „44 127 slov“. Žádný dokument neudržuje jediný zdroj pravdy —
   čtenář (i ty) neví, kterému číslu věřit. Řešení: `npm run content` a nechat čísla
   žít jen v buildu.
2. **Tagy mají dvě konvence najednou.** „socialni“ (slug bez diakritiky) vedle „síť“,
   „důvěra“, „nálada“ (s diakritikou). Rozhodnout jednu (doporučuju: slug bez
   diakritiky, tečka/čárka nahrazená pomlčkou) a projet všechny.
3. **Frontmatter tvrzení není stabilní.** Někde flow list (`['a','b']`), jinde block
   (`- a`), dvojmezerníky (`id:  c26`), part jako int i string. Stroj si s tím poradí,
   člověk ne — a při hromadné editaci vznikají chyby.
4. **Zpěvácký příběh je ve čtyřech textech** (c1, c4, c14, c14b). Plná verze v c14,
   jinde odkaz.
5. **Slepené kapitoly** (c15 → 2, c19 → 5, c18 → 3, c17 → 2, c13 → 3, c8 → 3). Každá
   slepená část má vlastní Shrnutí, takže rozdělení je stěhování, ne nová práce.
6. **d4 rejstřík** má čísla kapitol, které neodpovídají žádné osnově.

## Co je neakceptovatelné — a bez toho kniha lže

1. **Známky A–E zmizely.** 0 ze 108 frontmatterů tvrzení má pole `grade`. Build je
   ticho nahrazuje „D“ (`build-content.mjs:123`). Web v tuhle chvíli ukazuje všech 108
   tvrzení jako D — tedy celý systém hodnocení, na kterém stojí důvěryhodnost knihy,
   je nefunkční a nikdo by to nepoznal. Tohle je jediná oprava, která se nedá odbýt.
   Postup i skript jsou hotové (`content/postup-obnova-znamek.md`), jen se to musí
   spustit u tebe (git historie + node).
2. ~~ID konvence c01 vs c1~~ — **opraveno dnes** (book.json převeden na c1–c9, c11
   ukazuje na c4). Build už kapitoly napojuje.
3. ~~e8 chybí~~ — **doplněno dnes** (soubor mikroexperimentů; 8 tvrzení už nevisí).
4. ~~c26 counter „–“~~ — **doplněno dnes** (skutečný protiargument).
5. **c15b triplet.** Tři kopie téhož textu (`c15b`, `c15b_1`, `c15b_2`) a osirelý
   soubor, který není v osnově. Rozhodnutí: sloučit do jednoho `c15b`, staré do archivu.
6. **Build/test neověřeno.** `npm run build`, `npm test`, `npm run typo` se od migrace
   nespustily (sandbox neměl shell). Nutný běh po obnově známek.

---

## Kudy jdeme dál

**Fáze 0 — dnes hotová.** Mechanické opravy dat: ID konvence, e8, tagy (vniemani →
vnimani, emoe → emoce, „sociální sítě“ → „sociální-sítě“), c26 counter, statusy hypotéz
(„k testování“ → „k-testovani“), h3 anglické „change“ → „změna“.

**Fáze 1 — obnovit známky (ty, ~1 h).** Spustit `scripts/restore-grades.mjs` podle
`content/postup-obnova-znamek.md`, pak `npm run check && npm run content && npm run build`.
Teprve potom se dá věřit jakémukoli číslu i tomu, že kniha „prochází“.

**Fáze 2 — srovnat strukturu.** Sloučit c15b triplet, rozdělit slepené kapitoly na
samostatné soubory, přepsat `book.json` na osnovu z `content/osnova-celkova-2026-11-22.md`
(od odsouhlasení), nové kapitoly (18, 20, 22, 23, doslov) zapsat do osnovy.

**Fáze 3 — doplnit text.** ~~Plné texty pro tři skeletony~~ — **hotovo 22. 11.**
(Vzpomínka není záznam, Plán, který vydrží první kopanec, Deník jako jediné měření,
vše v plné délce a v hlase). Zbývá: rozšířit devět kapitol pod pásmem 1 800 slov
(seznam v `plan-restruktura-2026-11-16.md`).

**Fáze 4 — pět dluhů ze žánrové analýzy.** (1) pojmenovat ústřední stav („rozhozená
hlava“ apod.), (2) zviditelnit známky — jedna marginálie u kapitoly, (3) doplnit
„co je na tom slabé“ do kapitol 1–3, 5, 7, 9, 11, 18, (4) přidat rozvrh na čtyři
týdny na konec (máme ho částečně v „Třicet dní“), (5) odpovědět na „proč to většina
lidí neudělá, i když to ví“ — to je naše nejsilnější nevyužitá věta.

**Fáze 5 — redakce od úvodu po závěr.** Čtení nahlas, test ze `styl.md` (krok dnes?
hranice? hezká věta ven? nezní to jako návod k pračce? poznal bys to jako tvoje?).

---

## Co jsem dnes začal

- Opravy z fáze 0 (výše).
- Dopsání plného textu kapitoly **Vzpomínka není záznam** (skeleton byl hotový, teď
  má plnou délku).
- `content/osnova-celkova-2026-11-22.md` a `content/audit-22-11-2026.md` jako živý
  stav projektu.

## Jedna věta na konec

Nejdřív známky, pak struktura, pak text. Dokud známky nelžou, kniha nelže — a to je
jediná věc, kterou si v tomhle žánru nikdo jiný nemůže dovolit.
