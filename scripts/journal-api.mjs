import fs from "node:fs";
import path from "node:path";

/**
 * Zápis do deníku z prohlížeče.
 *
 * Statický web neumí psát na disk, ale v dev režimu to jde: middleware přijme
 * JSON a zapíše Markdown do content/journal/. Tím zůstává zdroj pravdy
 * v souborech a verze v gitu — nic se neukládá do prohlížeče.
 */

const MODULES = {
  past: "reprogramming-the-past",
  present: "present-state-control",
  future: "future-simulation",
  reality: "reality-engineering",
  synchrony: "synchrony-001",
};

const slug = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);

const stamp = (d) => {
  const p = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
};

export function journalApi(root) {
  const dir = path.join(root, "content", "journal");

  return {
    name: "aom-journal-api",
    configureServer(server) {
      server.middlewares.use("/api/journal", (req, res) => {
        const send = (code, data) => {
          res.statusCode = code;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(JSON.stringify(data));
        };

        if (req.method === "GET") {
          const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".md")) : [];
          send(200, { ok: true, files });
          return;
        }

        if (req.method !== "POST") {
          send(405, { ok: false, error: "method" });
          return;
        }

        let body = "";
        req.on("data", (chunk) => {
          body += chunk;
          if (body.length > 64_000) req.destroy();
        });
        req.on("end", () => {
          let data;
          try {
            data = JSON.parse(body);
          } catch {
            send(400, { ok: false, error: "json" });
            return;
          }

          const moduleKey = String(data.module ?? "past");
          const folder = MODULES[moduleKey];
          if (!folder) {
            send(400, { ok: false, error: "module" });
            return;
          }

          const now = new Date();
          const method = String(data.method ?? "").trim();
          if (!method) {
            send(400, { ok: false, error: "method" });
            return;
          }

          const target = path.join(dir, `${folder}-${stamp(now)}-${slug(method)}.md`);
          if (path.dirname(target) !== dir) {
            send(400, { ok: false, error: "path" });
            return;
          }

          const pick = (k) => String(data[k] ?? "").trim().replace(/\r/g, "");
          const fm = [
            "---",
            `id: ${folder}-${stamp(now)}`,
            `date: ${now.toISOString().slice(0, 10)}`,
            `module: ${moduleKey}`,
            `method: ${method.replace(/\n/g, " ")}`,
            `status: zaznamenano`,
            "---",
            "",
            `## Výchozí stav`,
            "",
            pick("baseline") || "—",
            "",
            `## Cíl`,
            "",
            pick("target") || "—",
            "",
            `## Měření`,
            "",
            pick("measurement") || "—",
            "",
            `## Výsledek`,
            "",
            pick("result") || "—",
            "",
            `## Poznámka`,
            "",
            pick("note") || "—",
            "",
          ].join("\n");

          fs.mkdirSync(dir, { recursive: true });
          fs.writeFileSync(target, fm, "utf8");
          send(200, { ok: true, file: path.relative(root, target) });
        });
      });
    },
  };
}
