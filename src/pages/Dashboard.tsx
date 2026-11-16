import { content, allChapters, coveredChapters, fmt } from "../lib/data";
import { href } from "../lib/router";
import { GradeBar, StatusPill } from "../components/Bits";

export function Dashboard() {
  const { book, stats } = content;
  const manifest = content.chaptersById["manifest"];
  const openHypotheses = content.hypotheses.hypotheses.filter(
    (h) => h.status === "otevrena" || h.status === "nedolozene"
  );
  const recentSources = [...content.sources].reverse().slice(0, 5);
  const nextChapters = allChapters
    .filter((c) => (c.sources?.length ?? 0) > 0 && !c.hasDraft)
    .slice(0, 4);

  return (
    <div className="page">
      <section className="hero">
        <div className="eyebrow">Pracovní verze · {new Date().getFullYear()}</div>
        <h1 className="title">
          The Architecture <em>of Mind</em>
        </h1>
        <p className="lede">{book.subtitle}</p>
        <p className="thesis">{book.thesis}</p>
      </section>

      <div className="stats">
        <div className="stat">
          <div className="n">
            {stats.chapters}
            <small>kapitol</small>
          </div>
          <div className="l">{stats.parts} částí · {stats.chaptersWithDraft} s textem</div>
        </div>
        <div className="stat">
          <div className="n">
            {stats.sources}
            <small>zdrojů</small>
          </div>
          <div className="l">{fmt(stats.sourceWords)} slov materiálu</div>
        </div>
        <div className="stat">
          <div className="n">{stats.claims}</div>
          <div className="l">tvrzení s evidencí</div>
        </div>
        <div className="stat">
          <div className="n">
            {stats.hypotheses}
            <small>hypotéz</small>
          </div>
          <div className="l">{stats.experiments} experimentů</div>
        </div>
      </div>

      <div className="panels">
        <div className="card">
          <h3>Rozložení důkazů</h3>
          <GradeBar byGrade={stats.byGrade} total={stats.claims} />
          <div className="list">
            <a className="list-row" href={href("/tvrzeni")}>
              <span className="k">A–E</span>
              <span className="t">
                Klasifikace každého tvrzení. Nic není pravda proto, že to říká slavný
                autor.
              </span>
              <span className="m">otevřít →</span>
            </a>
            <a className="list-row" href={href("/metodika")}>
              <span className="k">§</span>
              <span className="t">Jak s důkazy pracujeme a co znamenají známky</span>
              <span className="m">metodika →</span>
            </a>
          </div>
        </div>

        <div className="card">
          <h3>Pokrytí osnovy</h3>
          <p className="big">
            {coveredChapters} z {stats.chapters} kapitol má navázaný materiál.
          </p>
          <p className="subtle" style={{ marginTop: 10, fontSize: 13, lineHeight: 1.6 }}>
            To neznamená napsáno. Znamená to, že k tématu existuje zdroj nebo tvrzení,
            ze kterého se dá psát.
          </p>
          <div className="list">
            {nextChapters.map((c) => (
              <a className="list-row" href={href(`/kapitola/${c.id}`)} key={c.id}>
                <span className="k">{c.id}</span>
                <span className="t">{c.title}</span>
                <span className="m">materiál →</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="panels" style={{ marginTop: 22 }}>
        <div className="card">
          <h3>Čerstvé zdroje</h3>
          <div className="list">
            {recentSources.map((s) => (
              <a className="list-row" href={href(`/zdroj/${s.id}`)} key={s.id}>
                <span className="k">{s.id}</span>
                <span className="t">{s.title}</span>
                <span className="m">{s.author === "petr" ? "Petr" : "AI"}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="card">
          <h3>Otevřené otázky</h3>
          <div className="list">
            {openHypotheses.map((h) => (
              <a className="list-row" href={href("/hypotezy")} key={h.id}>
                <span className="k">{h.id}</span>
                <span className="t">{h.name}</span>
                <span className="m">{h.status}</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {manifest && (
        <>
          <hr className="rule" />
          <div className="eyebrow">Začni tady</div>
          <div className="panels">
            <div>
              <h2
                style={{
                  fontFamily: "var(--serif)",
                  fontWeight: 500,
                  fontSize: 27,
                  margin: "0 0 12px",
                }}
              >
                {manifest.title}
              </h2>
              <p className="lede" style={{ fontSize: 17 }}>
                {manifest.subtitle}. První souvislý text projektu — teze, meze a pravidla
                hry.
              </p>
              <p style={{ marginTop: 18 }}>
                <a
                  href={href(`/text/${manifest.id}`)}
                  style={{
                    color: "var(--brass)",
                    borderBottom: "1px solid rgba(216,166,87,.35)",
                    paddingBottom: 2,
                  }}
                >
                  Přečíst manifest →
                </a>
              </p>
            </div>
            <div className="card">
              <h3>Stav</h3>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
                <StatusPill status={manifest.status} />
                <span className="pill">{fmt(manifest.words)} slov</span>
              </div>
              <p className="subtle" style={{ marginTop: 14, fontSize: 12.5, lineHeight: 1.6 }}>
                {manifest.note}
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
