import { useEffect, useState, type ReactNode } from "react";
import { content, fmt } from "../lib/data";
import { href } from "../lib/router";
import { SearchPalette } from "./Search";

export interface Crumb {
  label: string;
  to?: string;
}

interface Props {
  path: string;
  crumbs: Crumb[];
  children: ReactNode;
}

const nav = [
  { to: "/", label: "Přehled", ico: "◆" },
  { to: "/osnova", label: "Osnova", ico: "≡", count: content.stats.chapters },
  { to: "/texty", label: "Texty", ico: "✎", count: content.stats.texts },
  { to: "/tvrzeni", label: "Tvrzení", ico: "⌗", count: content.stats.claims },
  { to: "/hypotezy", label: "Hypotézy", ico: "◇", count: content.stats.hypotheses },
  { to: "/experimenty", label: "Experimenty", ico: "⚗", count: content.stats.experiments },
  { to: "/zdroje", label: "Zdroje", ico: "▤", count: content.stats.sources },
  { to: "/denik", label: "Deník", ico: "✐", count: content.stats.journal },
  { to: "/synchrony", label: "Synchrony", ico: "⚏" },
  { to: "/metodika", label: "Metodika", ico: "§" },
];

export function Layout({ path, crumbs, children }: Props) {
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch((s) => !s);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    setMenu(false);
  }, [path]);

  return (
    <div className="app">
      <aside className={`sidebar ${menu ? "open" : ""}`}>
        <a className="brand" href={href("/")}>
          <span className="mark">
            Architektura <em>mysli</em>
          </span>
          <span className="tag">pracoviště knihy</span>
        </a>

        <nav className="nav">
          {nav.slice(0, 3).map((n) => (
            <NavItem key={n.to} {...n} path={path} />
          ))}
          <div className="nav-label">Databáze</div>
          {nav.slice(3, 7).map((n) => (
            <NavItem key={n.to} {...n} path={path} />
          ))}
          <div className="nav-label">Kontext</div>
          {nav.slice(7).map((n) => (
            <NavItem key={n.to} {...n} path={path} />
          ))}
        </nav>

        <div className="sidebar-foot">
          {fmt(content.stats.draftWords)} slov textu
          <br />
          {fmt(content.stats.sourceWords)} slov zdrojů
          <br />
          {content.stats.chaptersWithDraft}/{content.stats.chapters} kapitol s textem
        </div>
      </aside>

      {menu && <div className="scrim" onClick={() => setMenu(false)} />}

      <div className="main">
        <div className="topbar">
          <button className="menu-btn" onClick={() => setMenu((m) => !m)} aria-label="Menu">
            ☰
          </button>
          <div className="crumbs">
            {crumbs.map((c, i) => (
              <span key={i} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                {i > 0 && <span className="sep">/</span>}
                {c.to ? <a href={href(c.to)}>{c.label}</a> : <span>{c.label}</span>}
              </span>
            ))}
          </div>
          <span className="spacer" />
          <button className="search-trigger" onClick={() => setSearch(true)}>
            <span>⌕</span>
            <span>Hledat</span>
            <kbd>⌘K</kbd>
          </button>
        </div>
        {children}
      </div>

      <SearchPalette open={search} onClose={() => setSearch(false)} />
    </div>
  );
}

function NavItem({
  to,
  label,
  ico,
  count,
  path,
}: {
  to: string;
  label: string;
  ico: string;
  count?: number;
  path: string;
}) {
  const active = to === "/" ? path === "/" : path.startsWith(to);
  return (
    <a className={`nav-item ${active ? "active" : ""}`} href={href(to)}>
      <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span className="ico">{ico}</span>
        {label}
      </span>
      {count !== undefined && <span className="count">{count}</span>}
    </a>
  );
}
