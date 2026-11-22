import { useState } from "react";
import { content, allChapters, fmt } from "../lib/data";
import { href } from "../lib/router";
import { roleLabel } from "../lib/data";

export function Sources() {
  const [author, setAuthor] = useState<"vse" | "petr" | "ai" | "primarni">("vse");
  const list = content.sources.filter((s) =>
    author === "vse"
      ? true
      : author === "primarni"
        ? s.role === "primarni"
        : s.author === author,
  );
  const petrWords = content.sources
    .filter((s) => s.author === "petr")
    .reduce((n, s) => n + s.words, 0);
  const aiWords = content.sources
    .filter((s) => s.author === "ai")
    .reduce((n, s) => n + s.words, 0);

  return (
    <div className="page">
      <div className="eyebrow">Databáze zdrojů</div>
      <h1 className="title">Odkud to všechno je</h1>
      <p className="lede">
        Každý vstup zůstává v původní podobě. Vlastní myšlenky a AI rešerše jsou oddělené —
        protože jednou z nich bude kniha citovat a druhou si musíš ověřit.
      </p>

      <div className="stats" style={{ marginTop: 28 }}>
        <div className="stat">
          <div className="n">
            {content.sources.filter((s) => s.author === "petr").length}
          </div>
          <div className="l">vlastních vstupů · {fmt(petrWords)} slov</div>
        </div>
        <div className="stat">
          <div className="n">
            {content.sources.filter((s) => s.author === "ai").length}
          </div>
          <div className="l">rešerší a analýz · {fmt(aiWords)} slov</div>
        </div>
        <div className="stat">
          <div className="n">{fmt(content.stats.sourceWords)}</div>
          <div className="l">slov celkem</div>
        </div>
      </div>

      <div className="filters">
        {(
          [
            ["vse", "Vše"],
            ["petr", "Vlastní myšlenky"],
            ["ai", "AI rešerše"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            className={`chip ${author === k ? "on" : ""}`}
            onClick={() => setAuthor(k)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="list">
        {list.map((s) => (
          <a className="list-row" href={href(`/zdroj/${s.id}`)} key={s.id}>
            <span className="k">{s.id}</span>
            <span className="t">
              {s.title}
              <div className="subtle" style={{ fontSize: 12, marginTop: 4, lineHeight: 1.55 }}>
                {s.summary}
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                <span className="tag">
                  {(s.author ?? "").includes("petr") ? "Petr" : s.author}
                </span>
                <span className="tag">{roleLabel[s.role] ?? s.role}</span>
                {s.year ? <span className="tag">{s.year}</span> : null}
                {s.tags.slice(0, 4).map((t) => (
                  <span className="tag" key={t}>
                    {t}
                  </span>
                ))}
              </div>
            </span>
            <span className="m">{fmt(s.words)} slov</span>
          </a>
        ))}
      </div>
    </div>
  );
}

export function SourcePage({ id }: { id: string }) {
  const s = content.sources.find((x) => x.id === id);
  if (!s) {
    return (
      <div className="page">
        <div className="empty-block">Zdroj {id} neexistuje.</div>
      </div>
    );
  }
  const idx = content.sources.findIndex((x) => x.id === id);
  const prev = content.sources[idx - 1];
  const next = content.sources[idx + 1];
  const related = allChapters.filter((c) => c.sources?.includes(s.id));
  const citedBy = content.claims.filter((c) => c.sources.includes(s.id));

  return (
    <div className="page">
      <div className="reader">
        <header className="reader-head">
          <div className="eyebrow">
            Zdroj {s.id} · {roleLabel[s.role] ?? s.role}
          </div>
          <h1>{s.title}</h1>
          <div className="meta-row">
            <span className="pill">{s.author === "petr" ? "Petr" : "AI"}</span>
            <span>{s.date}</span>
            <span>·</span>
            <span>{fmt(s.words)} slov</span>
            <span>·</span>
            <span>{Math.max(1, Math.round(s.words / 200))} min</span>
          </div>
          {s.summary && (
            <p className="lede" style={{ fontSize: 17, marginTop: 18 }}>
              {s.summary}
            </p>
          )}
          {s.citation && (
            <div className="card" style={{ marginTop: 20, marginBottom: 0 }}>
              <h3>Jak to citovat</h3>
              <p style={{ fontSize: 14, lineHeight: 1.65, margin: "8px 0 0" }}>
                {s.citation}
              </p>
              <div style={{ display: "flex", gap: 12, marginTop: 12, flexWrap: "wrap" }}>
                {s.doi ? (
                  <a
                    className="tag"
                    href={`https://doi.org/${s.doi}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    DOI: {s.doi}
                  </a>
                ) : null}
                {s.url ? (
                  <a className="tag" href={s.url} target="_blank" rel="noreferrer">
                    Otevřít zdroj
                  </a>
                ) : null}
              </div>
            </div>
          )}
        </header>

        {related.length > 0 && (
          <div className="card" style={{ marginBottom: 34 }}>
            <h3>Kapitoly, které z toho čerpají</h3>
            <div className="list">
              {related.map((c) => (
                <a className="list-row" href={href(`/kapitola/${c.id}`)} key={c.id}>
                  <span className="k">{c.id}</span>
                  <span className="t">{c.title}</span>
                  <span className="m">→</span>
                </a>
              ))}
            </div>
            {citedBy.length > 0 && (
              <p className="subtle" style={{ marginTop: 14, fontSize: 12.5 }}>
                Cituje se v {citedBy.length} tvrzeních:{" "}
                {citedBy.map((c) => c.id).join(", ")}
              </p>
            )}
          </div>
        )}

        <div className="prose" dangerouslySetInnerHTML={{ __html: s.html }} />

        <nav className="reader-nav">
          <span>{prev ? <a href={href(`/zdroj/${prev.id}`)}>← {prev.id}</a> : null}</span>
          <span>{next ? <a href={href(`/zdroj/${next.id}`)}>{next.id} →</a> : null}</span>
        </nav>
      </div>
    </div>
  );
}
