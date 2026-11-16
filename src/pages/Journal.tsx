import { useState } from "react";
import { content } from "../lib/data";
import { href } from "../lib/router";

const modules = [
  { id: "past", label: "Reprogramming the Past", hint: "změna emočního vztahu ke vzpomínce" },
  { id: "present", label: "Present State Control", hint: "stav, pozornost, vnitřní dialog" },
  { id: "future", label: "Future Simulation", hint: "nácvik včetně překážek a proher" },
  { id: "reality", label: "Reality Engineering", hint: "chování, prostředí, vztahy" },
  { id: "synchrony", label: "Synchrony 001", hint: "karetní test a jeho běhy" },
];

interface Draft {
  module: string;
  method: string;
  baseline: string;
  target: string;
  measurement: string;
  result: string;
  note: string;
}

const empty: Draft = {
  module: "past",
  method: "",
  baseline: "",
  target: "",
  measurement: "",
  result: "",
  note: "",
};

const toMarkdown = (d: Draft) =>
  `---\nmodule: ${d.module}\nmethod: ${d.method || "(bez názvu)"}\n---\n\n## Výchozí stav\n\n${
    d.baseline || "—"
  }\n\n## Cíl\n\n${d.target || "—"}\n\n## Měření\n\n${d.measurement || "—"}\n\n## Výsledek\n\n${
    d.result || "—"
  }\n\n## Poznámka\n\n${d.note || "—"}\n`;

export function Journal() {
  const [draft, setDraft] = useState<Draft>(empty);
  const [state, setState] = useState<"idle" | "sending" | "saved" | "offline" | "error">("idle");
  const [message, setMessage] = useState("");

  const set = (k: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setDraft((d) => ({ ...d, [k]: e.target.value }));

  const save = async () => {
    if (!draft.method.trim()) {
      setState("error");
      setMessage("Bez názvu metody se zápis neuloží.");
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const data = (await res.json()) as { ok: boolean; file?: string; error?: string };
      if (res.ok && data.ok) {
        setState("saved");
        setMessage(`Uloženo do ${data.file}. Spusť npm run content a zápis se objeví v seznamu.`);
        setDraft(empty);
      } else {
        setState("error");
        setMessage(`Nezapsáno: ${data.error ?? res.status}`);
      }
    } catch {
      setState("offline");
      setMessage("Zápis na disk jde jen v dev režimu (npm run dev). Můžeš si stáhnout .md a založit ho ručně.");
    }
  };

  const entries = content.journal;
  const byModule = modules.map((m) => ({
    ...m,
    entries: entries.filter((e) => e.module === m.id),
  }));

  return (
    <div className="page">
      <div className="eyebrow">Deník</div>
      <h1 className="title">Co se skutečně stalo</h1>
      <p className="lede">
        Každá metoda má postup, výchozí stav, měření a opakování. Bez deníku je kniha jen teorie, která
        nikdy neprošla kontaktem s realitou. Zápisy jsou Markdown soubory v <code>content/journal/</code> a
        verze v gitu.
      </p>

      <div className="lab-card">
        <div className="lab-fields">
          <label className="field">
            <span>Modul</span>
            <select value={draft.module} onChange={set("module")}>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Metoda / co jsem dělal</span>
            <input value={draft.method} onChange={set("method")} placeholder="např. reinterpretace vzpomínky na školu" />
          </label>
        </div>
        <div className="lab-fields" style={{ marginTop: 12 }}>
          <label className="field">
            <span>Výchozí stav</span>
            <textarea rows={2} value={draft.baseline} onChange={set("baseline")} />
          </label>
          <label className="field">
            <span>Cíl</span>
            <textarea rows={2} value={draft.target} onChange={set("target")} />
          </label>
          <label className="field">
            <span>Měření</span>
            <textarea rows={2} value={draft.measurement} onChange={set("measurement")} />
          </label>
          <label className="field">
            <span>Výsledek</span>
            <textarea rows={2} value={draft.result} onChange={set("result")} />
          </label>
          <label className="field">
            <span>Poznámka</span>
            <textarea rows={2} value={draft.note} onChange={set("note")} />
          </label>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16, alignItems: "center" }}>
          <button className="lab-btn primary" onClick={save} disabled={state === "sending"}>
            {state === "sending" ? "Zapisuji…" : "Zapsat do deníku"}
          </button>
          <button
            className="lab-btn"
            onClick={() => {
              const blob = new Blob([toMarkdown(draft)], { type: "text/markdown;charset=utf-8" });
              const a = document.createElement("a");
              a.href = URL.createObjectURL(blob);
              a.download = `${draft.module}-${Date.now()}.md`;
              a.click();
            }}
          >
            Stáhnout .md
          </button>
          <a className="lab-btn" href={href("/synchrony")}>
            Synchrony 001
          </a>
        </div>
        {message && (
          <p className="lab-note" style={{ marginTop: 12, color: state === "error" ? "var(--g-e)" : "var(--text-dim)" }}>
            {message}
          </p>
        )}
      </div>

      <h2 className="title" style={{ fontSize: 22, marginTop: 34 }}>
        Zápisy
      </h2>
      {entries.length === 0 ? (
        <div className="empty-block">Zatím žádný zápis. První patří tobě.</div>
      ) : (
        byModule
          .filter((m) => m.entries.length > 0)
          .map((m) => (
            <section key={m.id}>
              <div className="eyebrow" style={{ marginTop: 24 }}>
                {m.label}
              </div>
              {m.entries.map((e) => (
                <article className="mini" key={e.id} style={{ marginTop: 12 }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "baseline", flexWrap: "wrap" }}>
                    <b>{e.method}</b>
                    <span className="tag">{e.date}</span>
                  </div>
                  <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
                    {e.baseline && e.baseline !== "—" && (
                      <div>
                        <span className="lab-note">výchozí stav</span> {e.baseline}
                      </div>
                    )}
                    {e.measurement && e.measurement !== "—" && (
                      <div>
                        <span className="lab-note">měření</span> {e.measurement}
                      </div>
                    )}
                    {e.result && (
                      <div>
                        <span className="lab-note">výsledek</span> {e.result}
                      </div>
                    )}
                    {e.note && e.note !== "—" && (
                      <div>
                        <span className="lab-note">poznámka</span> {e.note}
                      </div>
                    )}
                  </div>
                  <div className="lab-note" style={{ marginTop: 8 }}>
                    {e.file}
                  </div>
                </article>
              ))}
            </section>
          ))
      )}
      <p className="footer-note" style={{ marginTop: 24 }}>
        Moduly: {modules.map((m) => m.label).join(" · ")}. Deník se plní zápisy, ne plány.
      </p>
    </div>
  );
}
