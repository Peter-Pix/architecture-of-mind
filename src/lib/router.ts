import { useEffect, useState } from "react";

export interface Route {
  path: string;
  segments: string[];
  anchor: string;
}

const read = (): Route => {
  const raw = window.location.hash.replace(/^#/, "") || "/";
  const [rawPath, anchor = ""] = raw.split("#");
  const path = rawPath.split("?")[0] || "/";
  return { path, segments: path.split("/").filter(Boolean), anchor };
};

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(read);

  useEffect(() => {
    const onChange = () => {
      const next = read();
      setRoute(next);
      if (next.anchor) {
        window.setTimeout(() => {
          document.getElementById(next.anchor)?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return route;
}

export const go = (path: string) => {
  window.location.hash = path;
};

export const href = (path: string) => `#${path}`;
