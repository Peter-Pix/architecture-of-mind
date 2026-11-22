import contentJson from "../generated/content.json";
import type { Content } from "../types";

export const content = contentJson as unknown as Content;

export const allChapters = content.book.parts.flatMap((p) =>
  p.chapters.map((c) => ({ ...c, partId: p.id, partTitle: p.title }))
);

export const findChapter = (id: string) => allChapters.find((c) => c.id === id);

export const findSource = (id: string) => content.sources.find((s) => s.id === id);

export const findDraft = (id: string) => content.chaptersById[id];

export const claimsFor = (ids: string[] = []) =>
  ids.map((id) => content.claimsById[id]).filter(Boolean);

export const sourcesFor = (ids: string[] = []) =>
  ids.map((id) => findSource(id)).filter(Boolean) as NonNullable<
    ReturnType<typeof findSource>
  >[];

export const statusLabel: Record<string, string> = {
  planovano: "plánováno",
  koncept: "koncept",
  hotovo: "hotovo",
  rozpracovano: "rozpracováno",
};

export const authorLabel: Record<string, string> = {
  petr: "Petr",
  ai: "AI",
};

export const roleLabel: Record<string, string> = {
  "vlastni-myslenka": "vlastní myšlenka",
  reserse: "rešerše",
  analyza: "analýza",
  osnova: "osnova",
  rozhovor: "rozhovor",
  primarni: "primární publikace",
};

export const fmt = (n: number) => n.toLocaleString("cs-CZ");

export const claimCount = (ids: string[] = []) => ids.filter((id) => content.claimsById[id]).length;

/** celkový počet kapitol, které mají aspoň navázaný zdroj nebo tvrzení */
export const coveredChapters = allChapters.filter(
  (c) => (c.sources?.length ?? 0) > 0 || (c.claims?.length ?? 0) > 0
).length;
