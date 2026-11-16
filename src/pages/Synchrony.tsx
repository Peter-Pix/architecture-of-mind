import { useEffect, useMemo, useState } from "react";
import { href } from "../lib/router";
import {
  SUITS,
  boundary,
  clearRun,
  download,
  evaluate,
  fmtP,
  fmtPct,
  loadRun,
  makeSequence,
  parseCsv,
  queryParams,
  randomSeed,
  saveRun,
  scorePairs,
  sequenceHash,
  toCsv,
} from "../lib/synchrony";

/* ============================================================
   Běh — jedna role na jednom zařízení
   ============================================================ */

function Runner({ seed, n, role }: { seed: string; n: number; role: string }) {
  const seq = useMemo(() => makeSequence(seed, n), [seed, n]);
  const [values, setValues] = useState<number[]>(() => loadRun(seed, role)?.values ?? []);
  const [hidden, setHidden] = useState(false);
  const done = values.length >= n;
  const current = seq[values.length];

  const push = (v: number) => {
    setValues((prev) => {
      if (prev.length >= n) return prev;
      const next = [...prev, v];
      saveRun({ seed, n, role, values: next, startedAt: new Date().toISOString() });
      return next;
    });
  };

  const undo = () => {
    setValues((prev) => {
      const next = prev.slice(0, -1);
      saveRun({ seed, n, role, values: next, startedAt: new Date().toISOString() });
      return next;
    });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (done) return;
      if (role === "receiver") {
        const i = ["1", "2", "3", "4"].indexOf(e.key);
        if (i >= 0) {
          e.preventDefault();
          push(i);
        }
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        push(current);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, done, role, n, seed]);

  if (done) {
    return (
      <div className="page">
        <div className="eyebrow">Běh dokončen · {role === "receiver" ? "příjemce" : "odesílatel"}</div>
        <h1 className="title">{n} pokusů zapsáno</h1>
        <p className="lede">
          Soubor si stáhni a přines ho k vyhodnocení. Nic se nevyhodnocuje průběžně — to je součást protokolu.
        </p>
        <div className="lab-card">
          <div className="lab-grid">
            <div>
              <span className="lab-note">seed</span>
              <div className="lab-hash">{seed}</div>
            </div>
            <div>
              <span className="lab-note">pokusů</span>
              <div className="lab-hash">{values.length}</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 18 }}>
            <button
              className="lab-btn primary"
              onClick={() => download(`synchrony-${seed}-${role}.csv`, toCsv(values, role, seed))}
            >
              Stáhnout CSV
            </button>
            <a className="lab-btn" href={href("/synchrony")}>
              Zpět do laboratoře
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="lab-run-head">
        <span className="lab-role">{role === "receiver" ? "Příjemce" : "Odesílatel"}</span>
        <span className="lab-count">
          {values.length + 1} / {n}
        </span>
      </div>
      <div className="lab-bar">
        <span style={{ width: `${(values.length / n) * 100}%` }} />
      </div>

      {role === "receiver" ? (
        <>
          <div className="lab-prompt">Která barva to je?</div>
          <div className="lab-guess">
            {SUITS.map((s, i) => (
              <button
                key={s.key}
                className="lab-guess-btn"
                style={{ borderColor: `${s.color}55`, color: s.color }}
                onClick={() => push(i)}
              >
                <span className="sym" style={{ color: s.color }}>
                  {s.sym}
                </span>
                <span className="name">{s.name}</span>
                <span className="key">{i + 1}</span>
              </button>
            ))}
          </div>
          <div className="lab-foot">
            <button className="lab-btn" onClick={undo}>
              Zpět
            </button>
            <span className="lab-note">Bez zpětné vazby. Klávesy 1–4.</span>
          </div>
        </>
      ) : (
        <>
          <div
            className={`lab-card-big ${hidden ? "hidden" : ""}`}
            style={{ borderColor: `${SUITS[current].color}66` }}
            onClick={() => setHidden(false)}
          >
            <span className="sym" style={{ color: SUITS[current].color }}>
              {SUITS[current].sym}
            </span>
            <span className="name" style={{ color: SUITS[current].color }}>
              {SUITS[current].name}
            </span>
            {hidden && <span className="cover">Klepni pro odhalení</span>}
          </div>
          <div className="lab-foot">
            <button className="lab-btn primary" onClick={() => push(current)}>
              Další karta →
            </button>
            <button className="lab-btn" onClick={() => setHidden(true)}>
              Skrýt
            </button>
            <button className="lab-btn" onClick={undo}>
              Zpět
            </button>
            <span className="lab-note">Mezerník = další.</span>
          </div>
        </>
      )}
    </div>
  );
}

/* ============================================================
   Laboratoř — příprava, odkazy, vyhodnocení
   ============================================================ */

const phases = [
  { id: "A", n: 200, alpha: 0.01, label: "Fáze A — kontakt", note: "Stejná místnost, vizuální kontakt. Explorační." },
  { id: "B", n: 400, alpha: 0.01, label: "Fáze B — izolace", note: "Oddělené místnosti. Primární test protokolu." },
  { id: "C", n: 100, alpha: 0.01, label: "Fáze C — obrácené role", note: "Kontrolní blok pro zjištění vazby na osobu." },
];

function Lab() {
  const [phase, setPhase] = useState("B");
  const [seed, setSeed] = useState(randomSeed);
  const [hash, setHash] = useState("");
  const [tab, setTab] = useState<"priprava" | "vyhodnoceni">("priprava");

  const cfg = phases.find((p) => p.id === phase) ?? phases[1];
  const seq = useMemo(() => makeSequence(seed, cfg.n), [seed, cfg.n]);
  const crit = boundary(cfg.n, cfg.alpha);

  useEffect(() => {
    let alive = true;
    sequenceHash(seq).then((h) => {
      if (alive) setHash(h);
    });
    return () => {
      alive = false;
    };
  }, [seq]);

  const link = (role: string) => `${window.location.origin}${window.location.pathname}#/synchrony?seed=${seed}&n=${cfg.n}&role=${role}`;

  return (
    <div className="page">
      <div className="eyebrow">Laboratoř</div>
      <h1 className="title">Project Synchrony 001</h1>
      <p className="lede">
        Karetní test bez karet: počítač generuje sekvenci ze seedu, obě zařízení vidí stejné pořadí.
        Seed a hash se zapisují předem — to je preregistrace. Během běhu žádná zpětná vazba.
      </p>

      <div className="lab-tabs">
        <button className={`lab-tab ${tab === "priprava" ? "on" : ""}`} onClick={() => setTab("priprava")}>
          Příprava
        </button>
        <button className={`lab-tab ${tab === "vyhodnoceni" ? "on" : ""}`} onClick={() => setTab("vyhodnoceni")}>
          Vyhodnocení
        </button>
      </div>

      {tab === "priprava" ? (
        <>
          <div className="lab-card">
            <div className="lab-fields">
              <label className="field">
                <span>Fáze</span>
                <select value={phase} onChange={(e) => setPhase(e.target.value)}>
                  {phases.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Seed</span>
                <input value={seed} onChange={(e) => setSeed(e.target.value.trim().toLowerCase())} spellCheck={false} />
              </label>
            </div>
            <p className="lab-note" style={{ marginTop: 14 }}>
              {cfg.note} {cfg.n} pokusů · hranice úspěchu {crit}/{cfg.n} (jednostranně, α = 1 %) · náhoda{" "}
              {Math.round(cfg.n * 0.25)}/{cfg.n}.
            </p>

            <div className="lab-grid" style={{ marginTop: 18 }}>
              <div>
                <span className="lab-note">hash sekvence (zapiš před během)</span>
                <div className="lab-hash">{hash || "počítám…"}</div>
              </div>
              <div>
                <span className="lab-note">sekvence</span>
                <div className="lab-strip">
                  {seq.slice(0, 40).map((v, i) => (
                    <span key={i} style={{ background: SUITS[v].color }} />
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 22 }}>
              <button className="lab-btn primary" onClick={() => window.open(link("sender"), "_blank")}>
                Otevřít odesílatele
              </button>
              <button className="lab-btn" onClick={() => window.open(link("receiver"), "_blank")}>
                Otevřít příjemce
              </button>
              <button
                className="lab-btn"
                onClick={() => {
                  navigator.clipboard?.writeText(`${link("sender")}\n${link("receiver")}`);
                }}
              >
                Kopírovat odkazy
              </button>
              <button
                className="lab-btn"
                onClick={() => {
                  setSeed(randomSeed());
                  clearRun(seed, "sender");
                  clearRun(seed, "receiver");
                }}
              >
                Nový seed
              </button>
            </div>
          </div>

          <div className="mini" style={{ marginTop: 20 }}>
            <b>Jak to vypadá v praxi</b>
            <ul>
              <li>Odesílatel má telefon nebo notebook, příjemce druhé zařízení. V Testu B sedí v oddělených místnostech.</li>
              <li>Příjemce mačká jednu ze čtyř barev naslepo. Nic jiného se mu neukáže — žádné „správně/špatně“.</li>
              <li>Odesílatel jen odklikává karty v pořadí, které vygeneroval seed. Nemusí nic zapisovat.</li>
              <li>Po {cfg.n} pokusech oba stáhne CSV a vyhodnotí se to tady v laboratoři.</li>
            </ul>
          </div>
        </>
      ) : (
        <Eval seed={seed} n={cfg.n} alpha={cfg.alpha} onSeed={setSeed} />
      )}
    </div>
  );
}

function Eval({
  seed,
  n,
  alpha,
  onSeed,
}: {
  seed: string;
  n: number;
  alpha: number;
  onSeed: (s: string) => void;
}) {
  const [sender, setSender] = useState<number[] | null>(null);
  const [receiver, setReceiver] = useState<number[] | null>(null);
  const [note, setNote] = useState("");

  const readFile = (f: File | undefined, set: (v: number[]) => void) => {
    if (!f) return;
    f.text().then((t) => set(parseCsv(t)));
  };

  const fromStorage = () => {
    const a = loadRun(seed, "sender");
    const b = loadRun(seed, "receiver");
    if (!a || !b) {
      setNote("V tomhle zařízení nejsou oba běhy pro tenhle seed.");
      return;
    }
    setSender(a.values);
    setReceiver(b.values);
    setNote("");
  };

  let body: React.ReactNode = null;
  if (sender && receiver) {
    const k = Math.min(sender.length, receiver.length);
    const hits = scorePairs(sender, receiver);
    const v = evaluate(hits, k, alpha);
    body = (
      <div className="lab-card" style={{ marginTop: 18 }}>
        <div className="lab-verdict" style={{ borderColor: v.passed ? "var(--g-a)55" : "var(--line)" }}>
          <div className="big" style={{ color: v.passed ? "var(--g-a)" : "var(--text)" }}>
            {v.hits} / {v.n}
          </div>
          <div className="lab-grid" style={{ marginTop: 16 }}>
            <div>
              <span className="lab-note">úspěšnost</span>
              <div className="lab-hash">{fmtPct(v.rate)}</div>
            </div>
            <div>
              <span className="lab-note">náhoda</span>
              <div className="lab-hash">25,0 %</div>
            </div>
            <div>
              <span className="lab-note">95% interval</span>
              <div className="lab-hash">
                {fmtPct(v.ci.lo)} – {fmtPct(v.ci.hi)}
              </div>
            </div>
            <div>
              <span className="lab-note">p (jednostranně)</span>
              <div className="lab-hash">{fmtP(v.pValue)}</div>
            </div>
            <div>
              <span className="lab-note">hranice α = 1 %</span>
              <div className="lab-hash">
                {v.critical} / {v.n}
              </div>
            </div>
          </div>
          <p className="lede" style={{ marginTop: 16, marginBottom: 0 }}>
            {v.passed
              ? "Práh protokolu padl. To ještě není důkaz přenosu — je to důvod k replikaci v jiný den, s jiným seedem a jinými lidmi."
              : "Práh protokolu nepadl. Efekt se nezopakoval, hypotéza v této podobě neobstojí."}
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 18 }}>
          <button
            className="lab-btn"
            onClick={() =>
              download(
                `synchrony-${seed}-vysledek.md`,
                `# Synchrony 001 — ${seed}\n\n- pokusů: ${v.n}\n- zásahů: ${v.hits}\n- úspěšnost: ${fmtPct(
                  v.rate,
                )}\n- 95% CI: ${fmtPct(v.ci.lo)} – ${fmtPct(v.ci.hi)}\n- p: ${fmtP(v.pValue)}\n- hranice α = 1 %: ${
                  v.critical
                }/${v.n}\n- verdikt: ${v.passed ? "práh padl" : "práh nepadl"}\n`,
                "text/markdown",
              )
            }
          >
            Stáhnout výsledek
          </button>
          <button
            className="lab-btn"
            onClick={() => {
              const md = `modul: synchrony\nseed: ${seed}\npokusu: ${v.n}\nzasahu: ${v.hits}\nuspesnost: ${fmtPct(
                v.rate,
              )}\np: ${fmtP(v.pValue)}\nverdikt: ${v.passed ? "prah-padl" : "prah-nepadl"}`;
              navigator.clipboard?.writeText(md);
              setNote("Souhrn zkopírován — vlož ho do deníku.");
            }}
          >
            Kopírovat do deníku
          </button>
          <a className="lab-btn" href={href("/denik")}>
            Otevřít deník
          </a>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="lab-card">
        <div className="lab-fields">
          <label className="field">
            <span>Seed vyhodnocení</span>
            <input value={seed} onChange={(e) => onSeed(e.target.value.trim().toLowerCase())} spellCheck={false} />
          </label>
          <label className="field">
            <span>CSV odesílatele</span>
            <input type="file" accept=".csv,text/csv" onChange={(e) => readFile(e.target.files?.[0], setSender)} />
          </label>
          <label className="field">
            <span>CSV příjemce</span>
            <input type="file" accept=".csv,text/csv" onChange={(e) => readFile(e.target.files?.[0], setReceiver)} />
          </label>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
          <button className="lab-btn" onClick={fromStorage}>
            Načíst z tohoto zařízení
          </button>
          <span className="lab-note">
            Pokusů v protokolu: {n} · náhoda {Math.round(n * 0.25)} · hranice {boundary(n, alpha)}
          </span>
        </div>
        {note && <p className="lab-note" style={{ marginTop: 12 }}>{note}</p>}
      </div>
      {body}
      <p className="footer-note" style={{ marginTop: 20 }}>
        Vyhodnocení používá jednostranný binomický test proti 25 %. Interval spolehlivosti je Wilsonův.
        Průběžné vyhodnocování během běhu je zakázané — jinak se rozbije hladina chyby.
        {sender && !receiver ? " Odesílatel načten, chybí příjemce." : ""}
        {receiver && !sender ? " Příjemce načten, chybí odesílatel." : ""}
      </p>
    </>
  );
}

export function Synchrony() {
  const params = queryParams();
  const seed = params.get("seed");
  const role = params.get("role");
  const n = Number(params.get("n") ?? 0);
  if (seed && role && n > 0) return <Runner seed={seed} role={role} n={n} />;
  return <Lab />;
}
