import { useMemo, useState } from "react";
import { content } from "../lib/data";
import { ClaimBlock, GradeBar } from "../components/Bits";
import type { Grade } from "../types";

const ORDER: Grade[] = ["A", "B", "C", "D", "E"];

export function Claims() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [part, setPart] = useState<string>("vse");
  const [q, setQ] = useState("");

  const toggle = (g: Grade) =>
    setGrades((cur) => (cur.includes(g) ? cur.filter((x) => x !== g) : [...cur, g]));

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return content.claims.filter((c) => {
      if (grades.length && !grades.includes(c.grade)) return false;
      if (part !== "vse" && c.part !== part) return false;
      if (needle) {
        const hay = `${c.statement} ${c.evidence} ${c.counter} ${c.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [grades, part, q]);

  const parts = content.book.parts.map((p) => ({ id: p.id, title: p.title }));

  return (
    <div className="page">
      <div className="eyebrow">Databáze tvrzení</div>
      <h1 className="title">
        {content.stats.claims} tvrzení, každé se známkou
      </h1>
      <p className="lede">
        Tohle je páteř knihy. Ne kapitoly — tvrzení. Kapitola je jen místo, kde se tvrzení
        vysvětlují v souvislostech. Když tvrzení padne, padne i kapitola, která na něm
        stála.
      </p>

      <div className="card" style={{ marginTop: 28 }}>
        <GradeBar byGrade={content.stats.byGrade} total={content.stats.claims} />
        <div style={{ marginTop: 16, display: "grid", gap: 8 }}>
          {ORDER.map((g) => (
            <div key={g} style={{ display: "flex", gap: 12, fontSize: 12.5 }}>
              <span style={{ minWidth: 12, color: "var(--text-faint)" }}>{g}</span>
              <span style={{ color: "var(--text-dim)", lineHeight: 1.5 }}>
                {content.grades[g]}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="filters">
        <span className="subtle" style={{ fontSize: 11, letterSpacing: ".1em", textTransform: "uppercase" }}>
          Známka
        </span>
        {ORDER.map((g) => (
          <button
            key={g}
            className={`chip ${grades.includes(g) ? "on" : ""}`}
            onClick={() => toggle(g)}
          >
            {g} · {content.stats.byGrade[g]}
          </button>
        ))}
        <span style={{ width: 12 }} />
        <span className="subtle" style={{ fontSize: 11, letterSpacing: ".1em", textTransform: "uppercase" }}>
          Část
        </span>
        <select
          className="chip"
          value={part}
          onChange={(e) => setPart(e.target.value)}
          style={{ background: "var(--panel)", color: "var(--text-dim)" }}
        >
          <option value="vse">všechny</option>
          {parts.map((p) => (
            <option key={p.id} value={p.id}>
              {p.id} · {p.title}
            </option>
          ))}
        </select>
      </div>

      <div style={{ margin: "18px 0 0", maxWidth: 460 }}>
        <input
          className="input"
          placeholder="Filtrovat v textu tvrzení…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <p className="subtle" style={{ margin: "18px 0 0" }}>
        {list.length} z {content.claims.length} tvrzení
      </p>

      <div style={{ marginTop: 10 }}>
        {list.map((c) => (
          <ClaimBlock claim={c} key={c.id} />
        ))}
        {list.length === 0 && (
          <div className="empty-block" style={{ marginTop: 20 }}>
            Žádné tvrzení neodpovídá filtru.
          </div>
        )}
      </div>
    </div>
  );
}
