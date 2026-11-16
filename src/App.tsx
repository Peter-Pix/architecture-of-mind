import { useEffect } from "react";
import { Layout, type Crumb } from "./components/Layout";
import { useRoute, href } from "./lib/router";
import { Dashboard } from "./pages/Dashboard";
import { ChapterPage, Outline } from "./pages/Outline";
import { Reader, Texts } from "./pages/Texts";
import { SourcePage, Sources } from "./pages/Sources";
import { Claims } from "./pages/Claims";
import { Experiments, Hypotheses } from "./pages/Theory";
import { About } from "./pages/About";
import { Synchrony } from "./pages/Synchrony";
import { Journal } from "./pages/Journal";
import { content } from "./lib/data";

export default function App() {
  const route = useRoute();
  const [head, id] = route.segments;

  let page: React.ReactNode;
  let crumbs: Crumb[] = [{ label: "Přehled" }];

  switch (head) {
    case undefined:
      page = <Dashboard />;
      break;
    case "osnova":
      page = <Outline />;
      crumbs = [{ label: "Osnova" }];
      break;
    case "kapitola": {
      const ch = content.book.parts.flatMap((p) => p.chapters).find((c) => c.id === id);
      page = <ChapterPage id={id ?? ""} />;
      crumbs = [{ label: "Osnova", to: "/osnova" }, { label: id ?? "?" }];
      if (ch) crumbs[1].label = ch.title;
      break;
    }
    case "texty":
      page = <Texts />;
      crumbs = [{ label: "Texty" }];
      break;
    case "text": {
      const d = content.chaptersById[id ?? ""];
      page = <Reader id={id ?? ""} />;
      crumbs = [{ label: "Texty", to: "/texty" }, { label: d?.title ?? id ?? "?" }];
      break;
    }
    case "zdroje":
      page = <Sources />;
      crumbs = [{ label: "Zdroje" }];
      break;
    case "zdroj": {
      const s = content.sources.find((x) => x.id === id);
      page = <SourcePage id={id ?? ""} />;
      crumbs = [{ label: "Zdroje", to: "/zdroje" }, { label: s ? `${s.id} · ${s.title}` : id ?? "?" }];
      break;
    }
    case "tvrzeni":
      page = <Claims />;
      crumbs = [{ label: "Tvrzení" }];
      break;
    case "hypotezy":
      page = <Hypotheses />;
      crumbs = [{ label: "Hypotézy" }];
      break;
    case "experimenty":
      page = <Experiments />;
      crumbs = [{ label: "Experimenty" }];
      break;
    case "synchrony":
      page = <Synchrony />;
      crumbs = [{ label: "Synchrony 001" }];
      break;
    case "denik":
      page = <Journal />;
      crumbs = [{ label: "Deník" }];
      break;
    case "metodika":
      page = <About />;
      crumbs = [{ label: "Metodika" }];
      break;
    default:
      page = (
        <div className="page">
          <div className="empty-block">
            Tahle stránka neexistuje. <a href={href("/")} style={{ color: "var(--brass)" }}>Zpět na přehled</a>.
          </div>
        </div>
      );
      crumbs = [{ label: "404" }];
  }

  useEffect(() => {
    if (!route.anchor) return;
    const t = window.setTimeout(() => {
      document.getElementById(route.anchor)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
    return () => window.clearTimeout(t);
  }, [route.anchor]);

  return (
    <Layout path={route.path} crumbs={crumbs}>
      {page}
    </Layout>
  );
}
