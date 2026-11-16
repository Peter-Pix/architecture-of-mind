import { content, claimCount, findDraft, fmt } from "../lib/data";
import { href } from "../lib/router";
import { GradeBadge, StatusPill } from "../components/Bits";

export function Outline() {
  const { book, stats } = content;

  return (
    <div className="page">
      <div className="eyebrow">Osnova</div>
      <h1 className="title">
        {stats.parts} částí, {stats.chapters} kapitol
      </h1>
      <p className="lede">
        Každá kapitola má otázku, na kterou odpovídá. Kapitola bez otázky je článek do
        blogu, ne kapitola knihy.
      </p>

      {book.parts.map((part) => (
        <section className="part" key={part.id}>
          <div className="part-head">
            <span className="part-num">{part.id}</span>
            <h2>{part.title}</h2>
            <span className="sub">{part.subtitle}</span>
          </div>

          <div className="chapters">
            {part.chapters.map((ch) => {
              const draft = findDraft(ch.id);
              return (
                <a className="chapter-row" href={href(`/kapitola/${ch.id}`)} key={ch.id}>
                  <span className="num">{ch.id}</span>
                  <span>
                    <div className="name">{ch.title}</div>
                    <div className="q">{ch.question}</div>
                    <div className="meta">
                      {draft ? (
                        <StatusPill status={draft.status} />
                      ) : (
                        <StatusPill status="planovano" />
                      )}
                      {ch.claims.length > 0 && (
                        <span className="subtle" style={{ fontSize: 11 }}>
                          {ch.claims.length} tvrzení
                        </span>
                      )}
                      {ch.sources.length > 0 && (
                        <span className="subtle" style={{ fontSize: 11 }}>
                          {ch.sources.length} zdrojů
                        </span>
                      )}
                    </div>
                  </span>
                  <span className="side">
                    {draft && (
                      <span className="subtle" style={{ fontSize: 11 }}>
                        {fmt(draft.words)} slov
                      </span>
                    )}
                  </span>
                </a>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

export function ChapterPage({ id }: { id: string }) {
  const part = content.book.parts.find((p) => p.chapters.some((c) => c.id === id));
  const ch = part?.chapters.find((c) => c.id === id);
  if (!ch || !part) {
    return (
      <div className="page">
        <div className="empty-block">Kapitola {id} v osnově není.</div>
      </div>
    );
  }

  const draft = findDraft(ch.id);
  const claims = ch.claims.map((cid) => content.claimsById[cid]).filter(Boolean);
  const sources = ch.sources
    .map((sid) => content.sources.find((s) => s.id === sid))
    .filter(Boolean);

  const flat = content.book.parts.flatMap((p) => p.chapters);
  const idx = flat.findIndex((c) => c.id === id);
  const prev = flat[idx - 1];
  const next = flat[idx + 1];

  return (
    <div className="page narrow">
      <div className="eyebrow">
        Část {part.id} · {part.title}
      </div>
      <h1 className="title">
        <span style={{ color: "var(--text-faint)", fontFamily: "var(--mono)", fontSize: 18 }}>
          {ch.id}{" "}
        </span>
        {ch.title}
      </h1>
      <p className="lede" style={{ fontStyle: "italic" }}>
        {ch.question}
      </p>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 18 }}>
        {draft ? <StatusPill status={draft.status} /> : <StatusPill status="planovano" />}
        {draft && <span className="pill">{fmt(draft.words)} slov</span>}
        <span className="pill">{claims.length} tvrzení</span>
        <span className="pill">{sources.length} zdrojů</span>
      </div>

      <div className="card" style={{ marginTop: 28 }}>
        <h3>Co má kapitola říct</h3>
        <p className="big" style={{ fontSize: 18 }}>
          {ch.summary}
        </p>
        {draft ? (
          <p style={{ marginTop: 20 }}>
            <a
              href={href(`/text/${draft.id}`)}
              style={{
                color: "var(--brass)",
                borderBottom: "1px solid rgba(216,166,87,.35)",
                paddingBottom: 2,
              }}
            >
              Otevřít text kapitoly →
            </a>
          </p>
        ) : (
          <p className="subtle" style={{ marginTop: 18, fontSize: 12.5 }}>
            Text zatím neexistuje. Níž je materiál, ze kterého se dá psát.
          </p>
        )}
      </div>

      {claims.length > 0 && (
        <>
          <hr className="rule" />
          <div className="eyebrow">Tvrzení, která kapitola musí unést</div>
          <div className="mini-claims">
            {claims.map((c) => (
              <a className="mini-claim" href={href(`/tvrzeni#${c.id}`)} key={c.id}>
                <GradeBadge grade={c.grade} />
                <span>{c.statement}</span>
              </a>
            ))}
          </div>
        </>
      )}

      {sources.length > 0 && (
        <>
          <hr className="rule" />
          <div className="eyebrow">Materiál</div>
          <div className="list">
            {sources.map((s) => (
              <a className="list-row" href={href(`/zdroj/${s!.id}`)} key={s!.id}>
                <span className="k">{s!.id}</span>
                <span className="t">
                  {s!.title}
                  <div className="subtle" style={{ fontSize: 12, marginTop: 3 }}>
                    {s!.summary}
                  </div>
                </span>
                <span className="m">{s!.author === "petr" ? "Petr" : "AI"}</span>
              </a>
            ))}
          </div>
        </>
      )}

      <div className="reader-nav">
        <span>{prev ? <a href={href(`/kapitola/${prev.id}`)}>← {prev.title}</a> : null}</span>
        <span>{next ? <a href={href(`/kapitola/${next.id}`)}>{next.title} →</a> : null}</span>
      </div>
    </div>
  );
}
