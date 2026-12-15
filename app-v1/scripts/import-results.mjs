// Syncs reader-test results into the app: node scripts/import-results.mjs <dump.json>
// <dump.json> is the "responses" collection read from the published page's database
// (an array of { id, data } or of plain records). Reader ids are dropped here: the app
// only ever holds what the summary needs.
import fs from "node:fs";
import path from "node:path";

const [dumpFile] = process.argv.slice(2);
if (!dumpFile) throw new Error("Usage: node scripts/import-results.mjs <dump.json>");
const out = path.resolve(import.meta.dirname, "..", "public", "episodes", "margin-notes", "results.json");
const current = JSON.parse(fs.readFileSync(out, "utf8"));
const raw = JSON.parse(fs.readFileSync(dumpFile, "utf8"));
const n = (v, lo, hi) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : lo);

const responses = raw
  .map((d) => d.data ?? d)
  .filter((r) => r && r.episode === current.episodeId)
  .map((r) => ({
    furthest: n(r.furthest, 0, 27),
    dwell: Object.fromEntries(Object.entries(r.dwell ?? {}).filter(([k]) => /^\d+$/.test(k) && +k >= 1 && +k <= 27).map(([k, v]) => [k, n(v, 0, 3600)])),
    reachedEnd: Boolean(r.reachedEnd),
    answer: ["yes", "maybe", "no"].includes(r.answer) ? r.answer : null,
    comment: String(r.comment ?? "").slice(0, 500),
    device: r.device === "phone" ? "phone" : "desktop",
    startedAt: String(r.startedAt ?? ""),
    updatedAt: String(r.updatedAt ?? r.startedAt ?? ""),
  }));

fs.writeFileSync(out, JSON.stringify({ ...current, syncedAt: new Date().toISOString(), responses }, null, 2) + "\n");
console.log(`Synced ${responses.length} reader response(s) into ${path.relative(process.cwd(), out)}`);
