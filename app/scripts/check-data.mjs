// Checks the pilot data files against each other: node scripts/check-data.mjs (npm run check:data)
// Fails loudly on a broken id, a missing image or example figures that drifted.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const PUBLIC = path.resolve(import.meta.dirname, "..", "public");
const dir = path.join(PUBLIC, "episodes", "margin-notes");
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
const ep = read("episode.json");
const studio = read("studio.json");
const examples = read("example-responses.json");

const panelIds = ep.panels.map((p) => p.id);
const sceneIds = ep.scenes.map((s) => s.id);
const refIds = ep.references.map((r) => r.id);
const castIds = ep.cast.map((c) => c.id);
const isPanel = (id, where) => assert.ok(panelIds.includes(id), `${where}: unknown panel ${id}`);

assert.equal(studio.episodeId, ep.id);
assert.equal(ep.panels.length, 27);

// Every image any file points at exists.
const images = [];
(function walk(v) {
  if (typeof v === "string" && /\.(jpe?g|png|webp)$/.test(v) && v.startsWith("/")) images.push(v);
  else if (v && typeof v === "object") Object.values(v).forEach(walk);
})([ep, studio]);
for (const img of images) assert.ok(fs.existsSync(path.join(PUBLIC, img)), `missing image ${img}`);

// Source text: every sentence links to real panels in story order, every panel is covered.
const order = (id) => panelIds.indexOf(id);
let last = -1;
const covered = new Set();
for (const s of studio.story.sourceText.sentences) {
  assert.ok(s.text.trim() && s.panels.length, `empty sentence or link: ${s.text}`);
  for (const id of s.panels) {
    isPanel(id, "source text");
    assert.ok(order(id) >= last, `source text out of order at ${id}`);
    last = order(id);
    covered.add(id);
  }
}
assert.deepEqual(panelIds.filter((id) => !covered.has(id)), [], "panels without source text");

for (const n of studio.story.reviewNotes) n.panels.forEach((id) => isPanel(id, `review note ${n.id}`));
for (const s of studio.characterSuggestions) s.panels.forEach((id) => isPanel(id, `suggestion ${s.id}`));
assert.deepEqual(Object.keys(studio.characters).sort(), [...castIds].sort(), "character facts must match the cast");

for (const p of studio.places) {
  p.panels.forEach((id) => isPanel(id, p.id));
  p.scenes.forEach((id) => assert.ok(sceneIds.includes(id), `${p.id}: unknown scene ${id}`));
  if (p.referenceId) assert.ok(refIds.includes(p.referenceId), `${p.id}: unknown reference ${p.referenceId}`);
  if (p.attachedOptionId) assert.ok(p.options.some((o) => o.id === p.attachedOptionId), `${p.id}: attached option missing`);
  assert.ok(p.referenceId || p.attachedOptionId || p.options.length === 0, `${p.id}: has options but none attached`);
}

// Example responses: the figures the Test and Decide screens will show (computed there by summarise()).
assert.equal(examples.example, true);
const rs = examples.responses;
const reached = (n) => rs.filter((r) => r.furthest >= n).length;
let drop = { after: 0, readers: 0 };
for (let n = 1; n < 27; n++) if (reached(n) - reached(n + 1) > drop.readers) drop = { after: n, readers: reached(n) - reached(n + 1) };
const answers = Object.fromEntries(["yes", "maybe", "no"].map((a) => [a, rs.filter((r) => r.answer === a).length]));
const figures = {
  readers: rs.length,
  phones: rs.filter((r) => r.device === "phone").length,
  finished: rs.filter((r) => r.reachedEnd).length,
  answers,
  drop: `${drop.after}->${drop.after + 1}: ${reached(drop.after)} to ${reached(drop.after + 1)}`,
};
assert.deepEqual(figures, { readers: 12, phones: 8, finished: 8, answers: { yes: 5, maybe: 2, no: 1 }, drop: "14->15: 10 to 8" });
for (const r of rs) assert.equal(Object.keys(r.dwell).length, r.furthest, "dwell must cover every panel reached");

console.log(`ok: 27 panels, ${studio.story.sourceText.sentences.length} source sentences, ${studio.places.length} places and props, ${images.length} images, example figures`, figures);
