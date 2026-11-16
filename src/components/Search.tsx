import { useEffect, useMemo, useRef, useState } from "react";
import { content } from "../lib/data";
import { go } from "../lib/router";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function SearchPalette({ open, onClose }: Props) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQ("");
      setSel(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return content.index.slice(0, 8);
    const words = needle.split(/\s+/);
    return content.index
      .map((e) => {
        const hay = `${e.title} ${e.text}`.toLowerCase();
        let score = 0;
        for (const w of words) {
          const inTitle = e.title.toLowerCase().includes(w);
          const count = hay.split(w).length - 1;
          if (count === 0) return null;
          score += count + (inTitle ? 30 : 0);
        }
        return { e, score };
      })
      .filter(Boolean)
      .sort((a, b) => (b as any).score - (a as any).score)
      .slice(0, 24)
      .map((r) => (r as any).e as (typeof content.index)[number]);
  }, [q]);

  useEffect(() => {
    if (!open) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onClose();
      if (ev.key === "ArrowDown") {
        ev.preventDefault();
        setSel((s) => Math.min(s + 1, results.length - 1));
      }
      if (ev.key === "ArrowUp") {
        ev.preventDefault();
        setSel((s) => Math.max(s - 1, 0));
      }
      if (ev.key === "Enter" && results[sel]) {
        onClose();
        go(results[sel].href);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, results, sel, onClose]);

  if (!open) return null;

  return (
    <div className="overlay" onClick={onClose}>
      <div className="palette" onClick={(e) => e.stopPropagation()}>
        <div className="search-box">
          <span style={{ color: "var(--text-faint)" }}>⌕</span>
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setSel(0);
            }}
            placeholder="Hledat v kapitolách, tvrzeních, zdrojích…"
          />
          <kbd>esc</kbd>
        </div>
        <div className="results">
          {results.length === 0 && <div className="no-results">Nic nenalezeno.</div>}
          {results.map((r, i) => (
            <a
              className={`result ${i === sel ? "sel" : ""}`}
              key={`${r.kind}-${r.id}-${i}`}
              href={`#${r.href}`}
              onClick={onClose}
              onMouseEnter={() => setSel(i)}
            >
              <span className="kind">{r.kind}</span>
              <span className="rt">{r.title}</span>
              <span className="rs">{r.text.slice(0, 110)}…</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
