# Architektura mysli — pracoviště knihy

Pracovní prostředí pro knihu **The Architecture of Mind** (česky *Architektura mysli*).
Není to poznámkový blok ani blog. Je to systém, který má unést knihu, jež obstojí i před
skeptickým čtenářem: **zdroje → tvrzení se známkou → hypotézy → experimenty → osnova →
text**.

> **Stav (23. 12. 2026):** 48 zdrojů, 32 kapitol v osnově (8 částí) — a text má všech 32,
> 108 tvrzení, 18 hypotéz, 8 experimentů. K tomu 11 textů mimo osnovu (manifest a volné
> eseje). `npm run build` i `node scripts/smoke.mjs` jsou ověřené: build projde a smoke
> vyrenderuje všech 79 rout bez chyby.

## Co to řeší

Knih o síle myšlenek jsou tuny a většina stojí na falešných důkazech. Tenhle projekt
odděluje čtyři věci, které se v takových knihách slévají dohromady:

1. **Co je prokázané** (A) — a co jen podložené s omezeními (B).
2. **Co je zajímavý experiment** (C) a co zatím hypotéza (D).
3. **Co odporuje důkazům** (E) — a v knize to musí být vidět.
4. **Co je vlastní myšlenka autora** — ta se neukládá jako fakt, ale jako hypotéza
   s podmínkou vyvrácení.

## Struktura

```
content/
├── book.json          8 částí, 32 kapitol — každá má otázku, kterou zodpovídá
├── claims/*.md        108 tvrzení jako jednotlivé soubory (frontmatter + text)
├── claims.json        prázdný zbytek staré monolitické databáze po migraci
├── hypotheses.json    18 vlastních hypotéz se statusem a mírou jistoty
├── experiments.json   8 protokolů (měřítka, zavádějící proměnné, kdy to selhalo)
├── sources/*.md       48 zdrojových dokumentů (vlastní vstupy × AI rešerše)
└── chapters/*.md      souvislý text kapitol (markdown + frontmatter) — 43 souborů:
                       32 se mapuje na osnovu přes frontmatter `id`, 11 je mimo ni
scripts/
├── build-content.mjs  content/* → src/generated/content.json
├── ingest-source.mjs  nový pasted text → content/sources/NN-slug.md
└── smoke.mjs          SSR render každé routy (chytá runtime chyby)
src/
├── pages/             Dashboard, Osnova, Kapitola, Texty, Zdroje, Tvrzení, Hypotézy…
└── components/        Layout, SearchPalette (⌘K), GradeBadge…
```

Web je jen **pohled** na data. Zdroj pravdy jsou soubory v `content/` — dají se editovat
v editoru a verzovat v gitu. Žádná databáze, žádný server.

## Spuštění

```bash
cd ~/projects/architecture-of-mind
npm install
npm run dev        # http://localhost:3121
npm run build      # content + typecheck + produkční build do dist/
node scripts/smoke.mjs
```

> Node: domácí `node` z Homebrew je na téhle mašině rozbitý (`libsimdjson`).
> Používej `export PATH="$HOME/.nvm/versions/node/v24.18.0/bin:$PATH"`.

## Přidání nového zdroje

Zkopíruj text do souboru a spusť ingest — vyčistí artefakty copy-paste (`\:`, `&#x20;`),
přidělí číslo a zapíše metadata:

```bash
node scripts/ingest-source.mjs vstup.txt \
  --title "Analýza videa: X" \
  --author ai \
  --role analyza \
  --summary "Dvě věty, o čem to je" \
  --tags "kvantum,kritika"

npm run content
```

`--author petr` = vlastní myšlenka (originální přínos projektu).
`--author ai` = rešerše nebo analýza (musí se ověřovat, necituje se jako fakt).

## Přidání kapitoly / tvrzení

- **Kapitola v osnově:** `content/book.json` → `parts[].chapters[]`. Povinné je
  `question` — kapitola bez otázky je článek, ne kapitola.
- **Text kapitoly:** `content/chapters/NN-slug.md` s frontmatterem `id` rovným `id`
  kapitoly v osnově. Build ho automaticky připojí.
- **Tvrzení:** `content/claims/*.md`, jeden soubor na tvrzení. Bez `counter` (protiargument)
  tvrzení do databáze nepatří — to je filtr proti nekritickému hromadění. `content/claims.json`
  už jen drží definice známek; samotná tvrzení jsou po migraci v souborech.

## Pravidla projektu

1. **Vlastní myšlenka není zdroj.** Jde do hypotéz, ne mezi fakta.
2. **Každé tvrzení má protistranu.** Prázdný `counter` = tvrzení nepatří do databáze.
3. **Známka se mění.** Nová studie může posunout A → B nebo D → E. Verzuje se v gitu.
4. **Neúspěch se zapisuje.** Jinak si systém vždy najde důvod, proč měl pravdu.
5. **Working tree nikdy nenechávej dlouho dirty.** `src/generated/content.json` je
   odvozený artefakt — commituje se spolu s `content/`.

## Klávesy

| Zkratka | Akce |
| --- | --- |
| `⌘K` / `Ctrl+K` | hledání napříč kapitolami, tvrzeními a zdroji |
| `↑` `↓` `Enter` | pohyb ve výsledcích |
| `Esc` | zavřít hledání |

## Kam dál

1. Rešeršní moduly k prvním kapitolám (neuroplasticita, pozornost, placebo, HRV).
2. Kapitola 2.2 „Pozornost jako filtr" jako první skutečný text vedle manifestu.
3. Rozjet experiment e1 (Social Resonance Test) a zapisovat měření.
4. Doplnit primární literaturu (Hill 1937, Goddard, Holmes, Dispenza, Seth).

## Laboratoř a deník

Dvě praktické části, které z projektu dělají pracoviště, ne jen čítanku.

**Synchrony 001** (`#/synchrony`) — karetní test bez karet:

- sekvence se generuje deterministicky ze seedu (`mulberry32`), obě zařízení vidí stejné pořadí
- hash sekvence se zobrazí **před** během — to je preregistrace, kterou už nejde ohnout
- dvě role přes odkaz: odesílatel odklikává karty, příjemce hádá naslepo (bez zpětné vazby)
- fáze A (200, kontakt) / B (400, izolace) / C (100, obrácené role)
- vyhodnocení: jednostranný binomický test proti 25 %, Wilsonův interval, hranice 121/400 při α = 1 %
- export CSV pro obě strany, výsledek do Markdownu

**Deník** (`#/denik`) — zápisy z metod:

- formulář zapisuje Markdown do `content/journal/` přes dev middleware (`/api/journal`)
- každý zápis má výchozí stav, cíl, měření, výsledek a poznámku
- v produkčním buildu je zápis jen ke stažení (statický web neumí psát na disk)

Testy: `npm test` spouští `scripts/test-synchrony.mjs` (statistika, generátor, CSV) a `scripts/smoke.mjs`
(SSR render všech rout).

## Koncepce a styl

- `content/koncepce.md` — o čem kniha je, pro koho, co slibuje a co ne. Nová kostra (6 částí, 24 kapitol)
  a seznam materiálu, který patří do druhé knihy (fyzika myšlenky, kvantum, psi, Reality Rendering).
- `content/styl.md` — závazný průvodce Petrovým hlasem, odvozený z blogu `petrpiskacek.online/blog`.
- `content/chapters/u-uvod.md` a `d3-afirmace.md` — úvod a sada afirmací, první texty v tomto hlase.
- `content/archiv/00-manifest-doofy-v1.md` — záloha původní verze manifestu před přepisem do Petrova hlasu.
