# Postup: obnova známek A–E z git historie

Stav: tvrzení se 22. 11. 2026 migrovalo z `content/claims.json` do
`content/claims/*.md` (108 souborů) a pole `grade` se při migraci ztratilo.
`build-content.mjs` chybějící známku ticho nahrazuje „D“ — celý systém hodnocení
tuhle chvíli nefunkční. Tenhle postup to srovná. Pracovní čas: ~20 minut.

---

## Krok 0 — commitni dnešní práci

Pravidlo projektu: working tree nenechávej dirty, a obnova se bude v gitu
hledat podle souboru `content/claims.json` → musí být jasné, co je „teď“.

```bash
cd ~/projects/architecture-of-mind
git add -A && git commit -m "audit 22.11: opravy textů, manifest, nové kapitoly dle koncepce"
```

## Krok 1 — správný node

Domácí node z Homebrew je na téhle mašině rozbitý (`libsimdjson`), viz README.

```bash
export PATH="$HOME/.nvm/versions/node/v24.18.0/bin:$PATH"
node --version   # musí být v24.18.0
```

## Krok 2 — suchý běh

Skript najde v git historii POSLEDNÍ revizi `content/claims.json`, ve které
je pole `claims` neprázdné (verze těsně před migrací), vytáhne z ní `id → grade`.

```bash
node scripts/restore-grades.mjs --check
```

Co čekat: `✓ zdroj známek: claims.json @ <hash> (<datum>) — 108 tvrzení`,
a `suchý běh: 108 souborů by se doplnilo`. Kdyby reportoval tvrzení bez možnosti
obnovy (novější tvrzení, která ve starém JSON ještě nebyla), je to normální —
těm známka patří až do databáze poctivě, ne z fallbacku.

## Krok 3 — reálný běh

```bash
node scripts/restore-grades.mjs
```

Skript dopíše `grade: X` pod řádek `id:` ve frontmatteru (nemění nic jiného),
je idempotentní a známky mimo A–E odmítne napsat.

## Krok 4 — zkontroluj diff

```bash
git diff --stat content/claims | tail -3
git diff content/claims/c01.md content/claims/c29.md | head -30
```

V diffu je přesně jeden přidaný řádek `grade:` na soubor. Skript navíc vypíše
rozdíly pole `chapter` mezi markdownem a git verzí (např. `c11: md "c04" vs
git "c4"`) — to je vstupní materiál pro opravu ID konvence, níž v pořadí.

## Krok 5 — ověř, že build tváří data poctivě

```bash
npm run content
```

V souhrnu na konci je počet tvrzení po známkách: `(A.. B.. C.. D.. E..)`.
Musí tam být nula u D jen tehdy, pokud je u taky nulová — realisticky:
D mělo pár tvrzení (c28, c29, c36, c44), zbytek rozprostřený A–C.
Kdyby build zlobil, pusť `npm run check` a řeš, co nahlásí.

## Krok 6 — zapni hlídací pes (dvě úpravy)

**1. `scripts/build-content.mjs`, řádek 123.** Fallback, který tvořil celý problém:

```js
// bylo:
    grade: data.grade ?? "D",
// má být (chybějící známka = chyba, ne tiché D):
    grade: data.grade,
```

**2. `scripts/check-consistency.mjs`, řádky 71–72.** Validace je zakomentovaná
a počítá se škálou A–D. Rozepni ji a oprav škálu na A–E:

```js
// bylo:
  //   if (c.grade && !["A", "B", "C", "D"].includes(c.grade))
  //     err(`${c.file}: neplatná známka ${c.grade} — škála je jen A–D`);
// má být:
  if (!c.grade)
    err(`${c.file}: chybí známka A–E`);
  if (c.grade && !["A", "B", "C", "D", "E"].includes(c.grade))
    err(`${c.file}: neplatná známka ${c.grade} — škála je A–E`);
```

Pozn.: nově je chybějící známka chyba. To je úmysl — build má spadnout hlasitě,
ne se namlouvat.

## Krok 7 — finální verifikace a commit

```bash
npm run check && npm run content && npm run build
node scripts/restore-grades.mjs --check   # musí hlásit „už grade má: 108“
git add -A && git commit -m "obnova známek A–E do frontmatterů tvrzení + zapnutá validace"
```

---

## Fallback, kdyby skript selhal — ručně přes git + jq

```bash
# 1. najdi poslední revizi claims.json s neprázdnými tvrzeními:
git log --follow --format="%h %ci %s" -- content/claims.json

# 2. vytáhni ji a ověř:
git show <hash>:content/claims.json > /tmp/claims-old.json
jq '.claims | length' /tmp/claims-old.json        # > 0
jq -r '.claims[] | select(.grade) | "\(.id)|\(.grade)"' /tmp/claims-old.json | wc -l

# 3. per soubor: za řádek id: vlož grade: X (tahle smyčka nic nepřepíše, jen ukáže diff):
for line in $(jq -r '.claims[] | select(.grade) | "\(.id)|\(.grade)"' /tmp/claims-old.json); do
  id=${line%|*}; g=${line#*|}; f=content/claims/${id}.md
  grep -q '^grade:' "$f" || sed -i "0,/^id:.*/s//&\ngrade: $g/" "$f"
done
git diff --stat content/claims
```

(sed varianta spoléhá na GNU sed a na to, že `id:` je ve frontmatteru první
řádek — je-li něco jiného, nech skript.)

## Co když

- **Skript nenajde neprázdný claims.json** → git byl initovaný až po migraci;
  pak je jediný zdroj starý web (`src/generated/content.json`), kde je v
  `claims[*].grade` ještě starý stav. Sdílení: tenhle soubor je build artefakt,
  ale pokud je v gitu, dá se jako druhý zdroj číst taky.
- **Tvrzení bez známky v gitu** (nová, po migraci) → nevyplňuj z hlavy. Buď je
  napiš až s evidencí, nebo daj přechodně D a označ si je k rešerši.
- **Rozdíly chapter (md vs git)** → nerozhoduj teď. Je to materiál pro úkol č. 2
  (sjednocení c1/c01), ten jde za sebou.
- **jq není nainstalované** → `brew install jq`, nebo drž se skriptu, jq je jen
  záloha.

## Když to máš za sebou

- Tvrdý důkaz, že to sedí: `npm run content` vypíše rozdělení známek a web
  (Tvrzení) ukáže známky místo nul.
- Následující oprava v pořadí: ID konvence c1/c01 — jinak zůstane 8 kapitol
  bez napojeného textu i nadále (viz audit, bod 2). Pak e8, pak c15b.
