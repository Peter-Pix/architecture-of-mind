import { content, findSource } from "../lib/data";
import { href } from "../lib/router";
import { GradeBadge } from "../components/Bits";

const statusColor: Record<string, string> = {
  testovana: "var(--g-a)",
  otevrena: "var(--g-c)",
  nedolozene: "var(--g-d)",
  zamitnuta: "var(--g-e)",
  "platna-v-zuzene-podobe": "var(--g-b)",
  "castecne-platna": "var(--g-c)",
};

const statusCs: Record<string, string> = {
  testovana: "testovaná",
  otevrena: "otevřená",
  nedolozene: "nedoložená",
  zamitnuta: "zamítnutá",
  "platna-v-zuzene-podobe": "platná ve zúžené podobě",
  "castecne-platna": "částečně platná",
};

export function Hypotheses() {
  return (
    <div className="page">
      <div className="eyebrow">Vlastní teorie</div>
      <h1 className="title">Co si myslíme, že platí</h1>
      <p className="lede">{content.hypotheses.intro}</p>

      {content.hypotheses.hypotheses.map((h) => (
        <article className="hypo" key={h.id}>
          <div className="hypo-head">
            <span
              className="badge"
              style={{
                background: "transparent",
                color: statusColor[h.status] ?? "var(--text-faint)",
                boxShadow: `inset 0 0 0 1px ${statusColor[h.status] ?? "var(--line)"}`,
                minWidth: 0,
                padding: "0 8px",
                height: 22,
                fontSize: 10,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              {statusCs[h.status] ?? h.status}
            </span>
            <h3>{h.name}</h3>
            <div className="conf">
              <span>jistota</span>
              <div className="conf-bar">
                <span style={{ width: `${Math.round(h.confidence * 100)}%` }} />
              </div>
              <span>{Math.round(h.confidence * 100)} %</span>
            </div>
          </div>

          <p className="stmt">{h.statement}</p>

          <div className="two-col">
            <div className="mini">
              <b>Mechanismus</b>
              {h.mechanism}
            </div>
            <div className="mini">
              <b>Co by ji vyvrátilo</b>
              {h.falsifies}
            </div>
          </div>

          {h.supports.length > 0 && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }}>
              <span className="subtle" style={{ fontSize: 11, alignSelf: "center" }}>
                opora:
              </span>
              {h.supports.map((cid) => {
                const c = content.claimsById[cid];
                if (!c) return null;
                return (
                  <a
                    key={cid}
                    href={href(`/tvrzeni#${cid}`)}
                    style={{ display: "inline-flex", gap: 6, alignItems: "center" }}
                  >
                    <GradeBadge grade={c.grade} />
                  </a>
                );
              })}
              <span style={{ flex: 1 }} />
              {h.sources.map((sid) => {
                const s = findSource(sid);
                if (!s) return null;
                return (
                  <a className="tag" href={href(`/zdroj/${sid}`)} key={sid}>
                    {sid} · {s.title.slice(0, 34)}
                  </a>
                );
              })}
            </div>
          )}

          {h.note && <p className="note">{h.note}</p>}
        </article>
      ))}
    </div>
  );
}

export function Experiments() {
  return (
    <div className="page">
      <div className="eyebrow">Laboratoř</div>
      <h1 className="title">Experimenty</h1>
      <p className="lede">{content.experiments.intro}</p>

      <div style={{ marginTop: 30 }}>
        {content.experiments.experiments.map((e) => {
          const h = content.hypotheses.hypotheses.find((x) => x.id === e.hypothesis);
          return (
            <div className="exp-card" key={e.id}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
                <h3>{e.title}</h3>
                <span className="dur">{e.duration}</span>
                <span style={{ flex: 1 }} />
                {h && <span className="tag">testuje: {h.name}</span>}
              </div>

              <div className="two-col" style={{ marginTop: 18 }}>
                <div>
                  <div className="mini">
                    <b>Protokol</b>
                    {e.setup}
                  </div>
                  <div className="mini" style={{ marginTop: 16 }}>
                    <b>Co měříme</b>
                    <ul>
                      {e.measures.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  </div>
                  {e.phases && (
                    <div className="mini" style={{ marginTop: 16 }}>
                      <b>Fáze</b>
                      {e.phases.map((p) => (
                        <div key={p.name} style={{ marginBottom: 8 }}>
                          <span className="tag">{p.name}</span>
                          <div>{p.detail}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <div className="mini">
                    <b>Kdy to selhalo</b>
                    {e.fail_if}
                  </div>
                  {e.stats && (
                    <div className="mini" style={{ marginTop: 16 }}>
                      <b>Statistická pravidla</b>
                      <ul>
                        {e.stats.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="mini" style={{ marginTop: 16 }}>
                    <b>Zavádějící proměnné</b>
                    {e.confounds}
                  </div>
                  <div className="mini" style={{ marginTop: 16 }}>
                    <b>Etika</b>
                    {e.ethics}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
