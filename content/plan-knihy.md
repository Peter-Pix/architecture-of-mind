# Plán: jak tu knihu udělat profesionálně

Stav: 16. 11. 2026. Platí pro „Mysl je nástroj“ (6 částí, 20 kapitol + 3 dodatky).
Rozhodnutí o struktuře a plán doplnění: `content/plan-restruktura-2026-11-16.md`.
Osnova se 16. 11. předělala z devadesáti kapitol na dvacet pět textů — tenhle plán
platí dál, jen se podle něj píše do nových id (`c1`–`c20`, `d1`–`d3`).

## Cíl, který tím sledujeme

Ne „napsat knihu“. Napsat **sample pack**, který se dá poslat – nakladateli, redaktorovi, nebo si ho dát na stůl a říct: takhle to bude vypadat celé.

Rozdíl je praktický: 24 otevření nevyděsí nikoho. Tři dotažené kapitoly a úvod řeknou, že to umíš dotáhnout. To je jediná věc, na kterou se ptají.

## Standard kapitoly (šablona, podle které se píše všechno)

Každá kapitola má 1 800–2 200 slov a tuhle kostru. Ne jako formalitu – jako pojistku, že čtenář něco odnese.

1. **Otevření** (~250 slov) – konkrétní scéna nebo věta, která drhne. Žádné „v této kapitole se podíváme“.
2. **Proč to tak je** (~350) – mechanismus. Ne citát, ne moudro. Vysvětlení, které obstojí, i když čtenář nevěří.
3. **Postup** (~400) – číslované kroky, které jde udělat dnes. Každý krok má důvod.
4. **Kde se to pokazí** (~250) – tři typické chyby a co s nimi.
5. **Jak poznáš, že to funguje** (~200) – měřitelné, ne pocitové.
6. **Shrnutí** (~120) – pět bodů. Pro člověka, který kapitolu čte podruhé a nemá čas.

Pravidla, která platí pro všechny kapitoly:

- V každé kapitole je aspoň jedno místo, kde autor přizná hranici nebo vlastní nejistotu.
- Žádná historka, kterou autor nezažil. Když chybí osobní materiál, napsané je obecně a do `poznamky-pro-petra.md` se zapíše, co tam patří.
- Žádná rada bez důvodu. Žádný důvod bez důsledku pro čtenáře.
- Žádná kapitola nekončí shrnutím sama sebe. Končí krokem.

## Fáze

### Fáze 0 – Plán a standard (hotovo, 15 min)
Tenhle soubor. Šablona kapitoly, pravidla, obsah sample packu.

### Fáze 1 – Tři kapitoly do konce (2 h)

Cílový rozsah celé knihy: **50+ tisíc slov** (24 kapitol × ~2 000 + úvod a doslov).
Vybráno podle toho, co má smysl poslat jako vzorek – ne podle čísel:

| Kapitola | Proč zrovna tahle |
|---|---|
| 1.1 Hlava je nástroj, ne osud | nastavuje tón celé knihy a bourá největší blok |
| 1.4 Co dokáže a co ne | rozhoduje o důvěryhodnosti. Bez ní je zbytek motivační literatura |
| 2.1 První minuta po probuzení | ukazuje, že kniha má hned použitelný postup |

Dopisují se na plnou délku, otevření zůstává (je dobré), přidává se mechanismus, postup, chyby, měření, shrnutí.

### Fáze 2 – Sample pack (30 min)
Jeden soubor, který se dá poslat: titulní strana, obsah, úvod, afirmace, tři kapitoly. Generuje se skriptem z `content/`, takže nikdy nezastará proti zdroji.

Výstup: `dist/mysl-je-nastroj-sample.md` (+ `.html`). PDF až podle toho, čím to bude tisknout.

### Fáze 3 – Zbytek podle šablony (8–10 h práce, rozdělené)
21 kapitol po dávkách po třech. Po každé dávce kalibrace: sedí to hlasem? Neopakuje se to? Neříká kapitola 9 to samé co kapitola 4?

Pořadí dávek: část 2 → část 3 → část 4 → část 5 → část 6 → zbytek části 1.

### Fáze 4 – Redakce a slepá místa (podle rozsahu)
- Přečíst celé nahlas. Kde se nadechuješ na konci věty, zkrátit.
- Zkontrolovat, že každá kapitola má krok, který jde udělat.
- Vyhodit každou větu, která je jen hezká.
- Najít místa, kde tvrdím něco, co nemám čím podložit – a buď to podložit, nebo z toho udělat otázku.

## Co od tebe budu potřebovat

Ne hned, ale bude to potřeba:

1. **Osobní materiál** – historky k místům označeným v `poznamky-pro-petra.md`. Stačí pár vět nahlas, přepíšu je.
2. 
2. **Distribuce** – rozhodnuto: PDF pro klienty, případně self-publish. Podle toho se dělá sazba, obálka a text na zadní stranu.

## Jak poznám, že je fáze hotová

Ne „vypadá to dobře“. Ale: kapitola má všech šest částí, jde z ní udělat krok, přečte se nahlas bez zadrhnutí, a našel jsem v ní aspoň jedno místo, kde říkám hranici.

---

## Stav 16. 11. 2026 – kostra je hotová

28 kapitol + úvod + afirmace = **26 560 slov** v rukopisu. Skeleton, ne finální text: kapitoly z části 5–7 jsou psané narychlo (~400–700 slov), části 1–4 jsou plné (~900–1 300).

**Do 50 tisíc chybí ~23 500 slov.** Dvě cesty:

| Cesta | Co to znamená | Výsledek |
|---|---|---|
| **Redakce kapitol** (doporučeno) | každá kapitola + ~800 slov: případ z praxe, tři námitky, dialog, „kde se to pokazí“ konkrétněji | 28 × 1 800 ≈ 50 000 |
| Nové kapitoly | +20 kapitol po ~1 200 slovech | 48 kapitol, řídká struktura |

**Další kolo = redakce po částech**: projít 7 kapitol, u každé doplnit případ + námitky, zkontrolovat hlas podle `styl.md`, přegenerovat PDF. Sedm kol × ~2 h.
