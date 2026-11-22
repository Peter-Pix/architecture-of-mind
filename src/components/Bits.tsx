import type { Claim, Grade, SourceDoc } from "../types";
import { content, fmt, statusLabel } from "../lib/data";
import { href } from "../lib/router";

export function GradeBadge({ grade }: { grade: Grade }) {
  return (
    <span className={`badge ${grade}`} title={content.grades[grade]}>
      {grade}
    </span>
  );
}

export function StatusPill({ status }: { status?: string | null }) {
  if (!status) return null;
  if (status === "hotovo")
    return (
      <span className="pill written">
        <span className="dot" />
        hotovo
      </span>
    );
  if (status === "koncept")
    return (
      <span className="pill draft">
        <span className="dot" />
        koncept
      </span>
    );
  return <span className="pill">{statusLabel[status] ?? status}</span>;
}

export function SourceLink({ id }: { id: string }) {
  const s = content.sources.find((x) => x.id === id);
  if (!s) return null;
  return (
    <a className="src-link" href={href(`/zdroj/${s.id}`)} title={s.title}>
      {s.id}
    </a>
  );
}

export function ClaimBlock({ claim, compact }: { claim: Claim; compact?: boolean }) {
  return (
    <article className="claim" id={claim.id}>
      <div>
        <GradeBadge grade={claim.grade} />
      </div>
      <div>
        <p className="statement">{claim.statement}</p>
        {!compact && (
          <div className="fields">
            <div className="field">
              <div className="fk">Důkazy</div>
              <div className="fv">{claim.evidence}</div>
            </div>
            <div className="field counter">
              <div className="fk">Protiargument</div>
              <div className="fv">{claim.counter}</div>
            </div>
            <div className="field">
              <div className="fk">Praxe</div>
              <div className="fv">{claim.practice}</div>
            </div>
            {claim.test && claim.test !== "—" && (
              <div className="field">
                <div className="fk">Test</div>
                <div className="fv">{claim.test}</div>
              </div>
            )}
          </div>
        )}
        <div className="foot">
          <span className="subtle" style={{ fontSize: 11 }}>
            část {claim.part}
          </span>
          {claim.tags.map((t) => (
            <span className="tag" key={t}>
              {t}
            </span>
          ))}
          <span style={{ flex: 1 }} />
          <span className="subtle" style={{ fontSize: 11 }}>
            zdroje:
          </span>
          {claim.sources.map((s) => (
            <SourceLink id={s} key={s} />
          ))}
        </div>
      </div>
    </article>
  );
}

export function GradeBar({ byGrade, total }: { byGrade: Record<Grade, number>; total: number }) {
  const order: Grade[] = ["A", "B", "C", "D"];
  const colors: Record<Grade, string> = {
    A: "var(--g-a)",
    B: "var(--g-b)",
    C: "var(--g-c)",
    D: "var(--g-d)",
  };
  return (
    <>
      <div className="grade-bar">
        {order.map((g) => (
          <span
            key={g}
            style={{
              width: `${(byGrade[g] / Math.max(total, 1)) * 100}%`,
              background: colors[g],
            }}
            title={`${g}: ${byGrade[g]}`}
          />
        ))}
      </div>
      <div className="legend">
        {order.map((g) => (
          <span key={g}>
            <i style={{ background: colors[g] }} />
            {g} · {byGrade[g]}
          </span>
        ))}
      </div>
    </>
  );
}

export function SourceMeta({ s }: { s: SourceDoc }) {
  return (
    <span className="subtle" style={{ fontSize: 12 }}>
      {(s.author ?? "").includes("petr") ? "Petr" : s.author} ·{" "}
      {s.year || s.date} · {fmt(s.words)} slov
    </span>
  );
}

export function Footer() {
  return (
    <div className="footer-note">
      <span>
        Vygenerováno {new Date(content.generatedAt).toLocaleString("cs-CZ")} · data
        v <code>content/</code>
      </span>
      <span>
        {fmt(content.stats.draftWords)} slov textu · {fmt(content.stats.sourceWords)}{" "}
        slov zdrojů
      </span>
    </div>
  );
}
