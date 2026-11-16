import { content } from "../lib/data";
import { href } from "../lib/router";

export function About() {
  const g = content.grades;
  return (
    <div className="page narrow">
      <div className="eyebrow">Metodika</div>
      <h1 className="title">Jak tenhle projekt funguje</h1>
      <p className="lede">
        Není to poznámkový blok. Je to systém, který má jednou unést knihu, jež obstojí i
        před skeptickým čtenářem. Proto se všechno třídí dřív, než se to napíše.
      </p>

      <div className="card" style={{ marginTop: 30 }}>
        <h3>Pravidlo, které platí pro každou kapitolu</h3>
        <p className="big">{content.book.method}</p>
      </div>

      <h2
        style={{
          fontFamily: "var(--serif)",
          fontWeight: 500,
          fontSize: 26,
          margin: "46px 0 12px",
        }}
      >
        Známky evidence
      </h2>
      <div style={{ display: "grid", gap: 14, marginTop: 18 }}>
        {(["A", "B", "C", "D", "E"] as const).map((k) => (
          <div key={k} style={{ display: "grid", gridTemplateColumns: "34px 1fr", gap: 14 }}>
            <span className={`badge ${k}`}>{k}</span>
            <span style={{ color: "var(--text-dim)", fontSize: 14.5, lineHeight: 1.55 }}>
              {g[k]}
            </span>
          </div>
        ))}
      </div>

      <h2
        style={{
          fontFamily: "var(--serif)",
          fontWeight: 500,
          fontSize: 26,
          margin: "46px 0 12px",
        }}
      >
        Struktura dat
      </h2>
      <p style={{ color: "var(--text-dim)", lineHeight: 1.65 }}>
        Všechno leží v <code style={{ fontFamily: "var(--mono)", fontSize: 13 }}>content/</code>{" "}
        jako čitelné soubory. Web je jen pohled — data se dají editovat v editoru a
        verzovat v gitu.
      </p>

      <div className="card" style={{ marginTop: 20, padding: "18px 22px" }}>
        <pre
          style={{
            margin: 0,
            fontFamily: "var(--mono)",
            fontSize: 12.5,
            lineHeight: 1.85,
            color: "var(--text-dim)",
            overflowX: "auto",
          }}
        >{`content/
├── book.json          osnova: 10 částí, ${content.stats.chapters} kapitol
├── claims.json        ${content.stats.claims} tvrzení se známkou A–E
├── hypotheses.json    ${content.stats.hypotheses} vlastních hypotéz
├── experiments.json   ${content.stats.experiments} protokolů
├── sources/*.md       ${content.stats.sources} zdrojových dokumentů
└── chapters/*.md      ${content.stats.chaptersWithDraft} souvislý text kapitol`}</pre>
      </div>

      <h2
        style={{
          fontFamily: "var(--serif)",
          fontWeight: 500,
          fontSize: 26,
          margin: "46px 0 12px",
        }}
      >
        Jak přidat nový zdroj
      </h2>
      <p style={{ color: "var(--text-dim)", lineHeight: 1.65 }}>
        Zkopíruj text do souboru a spusť ingest. Skript vyčistí artefakty copy-paste,
        přidělí číslo a zapíše metadata.
      </p>
      <div className="card" style={{ marginTop: 20, padding: "18px 22px" }}>
        <pre
          style={{
            margin: 0,
            fontFamily: "var(--mono)",
            fontSize: 12.5,
            lineHeight: 1.85,
            color: "var(--text-dim)",
            overflowX: "auto",
          }}
        >{`node scripts/ingest-source.mjs vstup.txt \\
  --title "Název" \\
  --author petr \\
  --role vlastni-myslenka \\
  --summary "Dvě věty, o čem to je" \\
  --tags "mysl,emoce"

npm run content   # přegeneruje web`}</pre>
      </div>

      <h2
        style={{
          fontFamily: "var(--serif)",
          fontWeight: 500,
          fontSize: 26,
          margin: "46px 0 12px",
        }}
      >
        Pravidla, která drží projekt pohromadě
      </h2>
      <ol style={{ color: "var(--text-dim)", lineHeight: 1.75, paddingLeft: 20 }}>
        <li>
          <b style={{ color: "var(--text)" }}>Vlastní myšlenka není zdroj.</b> Zapisuje se
          jako hypotéza, ne jako tvrzení s evidencí. To chrání originální přínos projektu.
        </li>
        <li>
          <b style={{ color: "var(--text)" }}>Každé tvrzení má protistranu.</b> Pole
          „protiargument“ nesmí zůstat prázdné. Když ho nenajdu, tvrzení do databáze
          nepatří.
        </li>
        <li>
          <b style={{ color: "var(--text)" }}>Kapitola bez otázky není kapitola.</b> Titulek
          je marketing, otázka je zadání.
        </li>
        <li>
          <b style={{ color: "var(--text)" }}>Známka se mění.</b> Nová studie může hypotézu
          posunout nahoru nebo dolů. Verzuje se to v gitu, ne v hlavě.
        </li>
        <li>
          <b style={{ color: "var(--text)" }}>Neúspěch se zapisuje.</b> Bez toho si systém
          vždycky najde důvod, proč měl pravdu.
        </li>
      </ol>

      <hr className="rule" />

      <h2
        style={{
          fontFamily: "var(--serif)",
          fontWeight: 500,
          fontSize: 26,
          margin: "0 0 12px",
        }}
      >
        Co dál
      </h2>
      <div className="list">
        <div className="list-row">
          <span className="k">1</span>
          <span className="t">
            Doplnit rešeršní moduly k prvním kapitolám — neuroplasticita, pozornost,
            placebo, HRV.
          </span>
        </div>
        <div className="list-row">
          <span className="k">2</span>
          <span className="t">
            Napsat kapitolu 2.2 (Pozornost jako filtr) jako první skutečný text vedle
            manifestu.
          </span>
        </div>
        <div className="list-row">
          <span className="k">3</span>
          <span className="t">
            Rozjet experiment e1 (Social Resonance Test) a začít zapisovat měření do
            databáze.
          </span>
        </div>
        <div className="list-row">
          <span className="k">4</span>
          <span className="t">
            Rozšířit zdroje o knižní primární literaturu (Hill 1937, Goddard, Holmes,
            Dispenza, Seth).
          </span>
        </div>
      </div>

      <p className="subtle" style={{ marginTop: 40, fontSize: 12.5 }}>
        Repozitář: <code>~/projects/architecture-of-mind</code> · start:{" "}
        <code>npm run dev</code> · port 3121
      </p>
      <p style={{ marginTop: 14 }}>
        <a href={href("/osnova")} style={{ color: "var(--brass)" }}>
          Zpátky na osnovu →
        </a>
      </p>
    </div>
  );
}
