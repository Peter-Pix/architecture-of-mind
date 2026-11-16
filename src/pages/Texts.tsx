import { content, allChapters, fmt, findChapter } from "../lib/data";
import { href } from "../lib/router";
import { StatusPill } from "../components/Bits";

export function Texts() {
  const drafts = content.chapters;
  const withMaterial = allChapters.filter((c) => (c.sources?.length ?? 0) > 0 && !c.hasDraft);

  return (
    <div className="page">
      <div className="eyebrow">Texty</div>
      <h1 className="title">Co je napsané</h1>
      <p className="lede">
        Jen souvislý text. Materiál, rešerše a poznámky mají vlastní sekci — aby nebylo
        možné si plést „mám o tom 8 000 slov“ s „mám hotovou kapitolu“.
      </p>

      {drafts.length === 0 && (
        <div className="empty-block" style={{ marginTop: 30 }}>
          Zatím žádný text. První kapitola se píše.
        </div>
      )}

      <div className="list" style={{ marginTop: 30 }}>
        {drafts.map((d) => (
          <a className="list-row" href={href(`/text/${d.id}`)} key={d.id}>
            <span className="k">{d.id === "manifest" ? "0" : d.id}</span>
            <span className="t">
              {d.title}
              <div className="subtle" style={{ fontSize: 12, marginTop: 3 }}>
                {d.subtitle}
              </div>
            </span>
            <span className="m">
              {fmt(d.words)} slov · {d.status}
            </span>
          </a>
        ))}
      </div>

      <hr className="rule" />

      <div className="eyebrow">Kapitoly s materiálem, ale bez textu</div>
      <p className="subtle" style={{ marginBottom: 18 }}>
        Tohle je fronta. Kapitoly, ke kterým existuje zdroj nebo tvrzení — tedy se dá začít
        psát.
      </p>
      <div className="list">
        {withMaterial.map((c) => (
          <a className="list-row" href={href(`/kapitola/${c.id}`)} key={c.id}>
            <span className="k">{c.id}</span>
            <span className="t">
              {c.title}
              <div className="subtle" style={{ fontSize: 12, marginTop: 3 }}>
                {c.question}
              </div>
            </span>
            <span className="m">materiál →</span>
          </a>
        ))}
        {withMaterial.length === 0 && (
          <div className="subtle" style={{ padding: "16px 0" }}>
            Nic ve frontě.
          </div>
        )}
      </div>
    </div>
  );
}

export function Reader({ id }: { id: string }) {
  const draft = content.chaptersById[id];
  const docs = content.chapters;
  const idx = docs.findIndex((d) => d.id === id);
  const prev = docs[idx - 1];
  const next = docs[idx + 1];
  const linkedChapter = findChapter(id);

  if (!draft) {
    return (
      <div className="page">
        <div className="empty-block">Text {id} neexistuje.</div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="reader">
        <header className="reader-head">
          <div className="eyebrow">{linkedChapter ? `Kapitola ${id}` : "Text"}</div>
          <h1>{draft.title}</h1>
          {draft.subtitle && <div className="sub">{draft.subtitle}</div>}
          <div className="meta-row">
            <StatusPill status={draft.status} />
            <span>{fmt(draft.words)} slov</span>
            <span>·</span>
            <span>{Math.max(1, Math.round(draft.words / 200))} min čtení</span>
            {linkedChapter && (
              <>
                <span>·</span>
                <a href={href(`/kapitola/${linkedChapter.id}`)} style={{ color: "var(--brass)" }}>
                  zadání kapitoly →
                </a>
              </>
            )}
          </div>
        </header>

        <div className="prose" dangerouslySetInnerHTML={{ __html: draft.html }} />

        {draft.note && <div className="reader-note">{draft.note}</div>}

        <nav className="reader-nav">
          <span>{prev ? <a href={href(`/text/${prev.id}`)}>← {prev.title}</a> : null}</span>
          <span>{next ? <a href={href(`/text/${next.id}`)}>{next.title} →</a> : null}</span>
        </nav>
      </div>
    </div>
  );
}
