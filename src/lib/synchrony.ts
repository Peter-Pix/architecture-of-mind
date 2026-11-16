/* Synchrony 001 — jádro karetního testu.
   Sekvence je deterministická ze seedu, takže obě zařízení vidí stejné pořadí,
   a hash sekvence se dá zapsat předem (preregistrace). */

export interface Suit {
  key: number;
  name: string;
  sym: string;
  color: string;
}

export const SUITS: Suit[] = [
  { key: 0, name: "Červená", sym: "●", color: "#cf4f45" },
  { key: 1, name: "Modrá", sym: "▲", color: "#4f7fcf" },
  { key: 2, name: "Zelená", sym: "■", color: "#4fa06a" },
  { key: 3, name: "Žlutá", sym: "◆", color: "#d8a657" },
];

export const P = 0.25;

/* ---------- deterministický generátor ---------- */

const fnv = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

const mulberry32 = (a: number) => () => {
  a = (a + 0x6d2b79f5) >>> 0;
  let t = a;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const makeSequence = (seed: string, n: number): number[] => {
  const rnd = mulberry32(fnv(seed));
  return Array.from({ length: n }, () => Math.floor(rnd() * 4));
};

export const sequenceHash = async (seq: number[]): Promise<string> => {
  const text = seq.join("");
  try {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(buf)]
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
      .slice(0, 32);
  } catch {
    // záložní hash pro kontexty bez crypto.subtle
    return fnv(text).toString(16).padStart(8, "0") + fnv(text + "x").toString(16).padStart(8, "0");
  }
};

export const randomSeed = (): string => {
  const abc = "abcdefghjkmnpqrstuvwxyz23456789";
  return Array.from({ length: 8 }, () => abc[Math.floor(Math.random() * abc.length)]).join("");
};

/* ---------- statistika ---------- */

const LG = [
  676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
  12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
];

const lgamma = (z0: number): number => {
  let z = z0;
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgamma(1 - z);
  z -= 1;
  let x = 0.99999999999980993;
  for (let i = 0; i < LG.length; i++) x += LG[i] / (z + i + 1);
  const t = z + LG.length - 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
};

const lchoose = (n: number, k: number) =>
  lgamma(n + 1) - lgamma(n + 1 - k) - lgamma(k + 1);

/** P(X ≥ k) pro binomické rozdělení s parametry n, p. */
export const binomTailGe = (k: number, n: number, p = P): number => {
  if (k <= 0) return 1;
  if (k > n) return 0;
  let sum = 0;
  for (let i = k; i <= n; i++) {
    sum += Math.exp(lchoose(n, i) + i * Math.log(p) + (n - i) * Math.log1p(-p));
  }
  return Math.min(1, sum);
};

/** Nejmenší počet zásahů, který při jednostranném testu na hladině alpha obstojí. */
export const boundary = (n: number, alpha: number): number => {
  const start = Math.ceil(n * P);
  for (let k = start; k <= n; k++) {
    if (binomTailGe(k, n) <= alpha) return k;
  }
  return n;
};

export interface Interval {
  lo: number;
  hi: number;
}

/** Wilsonův interval spolehlivosti pro podíl. */
export const wilson = (k: number, n: number, z = 1.96): Interval => {
  if (n === 0) return { lo: 0, hi: 1 };
  const p = k / n;
  const d = 1 + (z * z) / n;
  const c = p + (z * z) / (2 * n);
  const s = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return { lo: Math.max(0, (c - s) / d), hi: Math.min(1, (c + s) / d) };
};

export interface Verdict {
  hits: number;
  n: number;
  rate: number;
  pValue: number;
  ci: Interval;
  critical: number;
  passed: boolean;
}

export const evaluate = (hits: number, n: number, alpha = 0.01): Verdict => ({
  hits,
  n,
  rate: n ? hits / n : 0,
  pValue: binomTailGe(hits, n),
  ci: wilson(hits, n),
  critical: boundary(n, alpha),
  passed: binomTailGe(hits, n) <= alpha,
});

/* ---------- CSV ---------- */

export const toCsv = (values: number[], role: string, seed: string): string => {
  const head = `trial,value,ts,role,seed\n`;
  const rows = values.map((v, i) => `${i + 1},${v},,${role},${seed}`);
  return head + rows.join("\n") + "\n";
};

export const parseCsv = (text: string): number[] => {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  const out: number[] = [];
  for (const line of lines) {
    const cells = line.split(",");
    if (!cells.length) continue;
    const v = Number(cells[1] ?? cells[0]);
    if (Number.isInteger(v) && v >= 0 && v <= 3) out.push(v);
  }
  return out;
};

export const scorePairs = (sender: number[], receiver: number[]): number => {
  const n = Math.min(sender.length, receiver.length);
  let hits = 0;
  for (let i = 0; i < n; i++) if (sender[i] === receiver[i]) hits++;
  return hits;
};

/* ---------- úložiště ---------- */

export interface StoredRun {
  seed: string;
  n: number;
  role: string;
  values: number[];
  startedAt: string;
}

const keyFor = (seed: string, role: string) => `aom.synchrony.${seed}.${role}`;

export const saveRun = (run: StoredRun): void => {
  try {
    localStorage.setItem(keyFor(run.seed, run.role), JSON.stringify(run));
  } catch {
    /* soukromý režim — běh zůstane jen v paměti */
  }
};

export const loadRun = (seed: string, role: string): StoredRun | null => {
  try {
    const raw = localStorage.getItem(keyFor(seed, role));
    return raw ? (JSON.parse(raw) as StoredRun) : null;
  } catch {
    return null;
  }
};

export const clearRun = (seed: string, role: string): void => {
  try {
    localStorage.removeItem(keyFor(seed, role));
  } catch {
    /* nic */
  }
};

export const download = (name: string, text: string, mime = "text/csv"): void => {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
};

/* ---------- parametry z URL ---------- */

export const queryParams = (): URLSearchParams => {
  const raw = window.location.hash.replace(/^#/, "");
  const q = raw.split("?")[1] ?? "";
  return new URLSearchParams(q.split("#")[0]);
};

export const fmtPct = (x: number, digits = 1): string =>
  `${(x * 100).toLocaleString("cs-CZ", { minimumFractionDigits: digits, maximumFractionDigits: digits })} %`;

export const fmtP = (p: number): string => {
  if (p >= 0.0001) return p.toLocaleString("cs-CZ", { maximumSignificantDigits: 3 });
  return p.toExponential(2).replace(".", ",");
};
