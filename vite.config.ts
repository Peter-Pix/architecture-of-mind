import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { journalApi } from "./scripts/journal-api.mjs";

export default defineConfig({
  plugins: [react(), journalApi(import.meta.dirname)],
  server: { port: 3121, strictPort: false },
  preview: { port: 3121 },
});
