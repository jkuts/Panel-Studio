// Imports the Margin Notes pilot into the app's episode format.
//   node scripts/import-margin-notes.mjs        (run from app/)
// Reads (never writes) story/margin-notes/: the script, panel PNGs with their embedded
// ComfyUI settings, quality-control reports and the preview's lettering. Writes
// public/episodes/margin-notes/episode.json plus 900-px web JPEGs of every version and reference.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const APP = path.resolve(import.meta.dirname, "..");
const ROOT = path.resolve(APP, "..");
const STORY = path.join(ROOT, "story", "margin-notes");
const COMFY_INPUT = "T:\\ComfyUI_Storage\\input";
const OUT = path.join(APP, "public", "episodes", "margin-notes");
const WEB = "/episodes/margin-notes";
const rel = (p) => path.relative(ROOT, p).replaceAll("\\", "/");
const pad = (n) => String(n).padStart(2, "0");
const sha = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");

// ---------- references (the exact files the renders were conditioned on) ----------
const references = [
  { id: "ref-mira", kind: "character", name: "Mira turnaround", file: "mira_turnaround_v2.png", src: path.join(COMFY_INPUT, "mira_turnaround_v2.png") },
  { id: "ref-mira-v3", kind: "character", name: "Mira turnaround, version 3", file: "mira_turnaround_v3.png", src: path.join(COMFY_INPUT, "mira_turnaround_v3.png") },
  { id: "ref-hana", kind: "character", name: "Hana turnaround", file: "hana_turnaround_v2.png", src: path.join(COMFY_INPUT, "hana_turnaround_v2.png") },
  { id: "ref-park", kind: "location", name: "Juniper Park", file: "ms_park.png", src: path.join(COMFY_INPUT, "ms_park.png") },
  { id: "ref-cafe", kind: "location", name: "The café", file: "ms_cafe.png", src: path.join(COMFY_INPUT, "ms_cafe.png") },
  { id: "ref-blue-book", kind: "object", name: "The blue book", file: "blue_book_cover_m04.png", src: path.join(STORY, "references", "objects", "blue_book_cover_m04.png") },
];
const refByFile = Object.fromEntries(references.map((r) => [r.file, r.id]));

// ---------- script ----------
const scriptMd = fs.readFileSync(path.join(STORY, "ep01-script.md"), "utf8");
const logline = scriptMd.match(/## Logline\n(.+)/)[1].trim();
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const clean = (s) => s.replaceAll("`", "").replaceAll("**", "").replace(/\*([^*]+)\*/g, "$1").trim();
const scenes = [];
const rows = {};
let scene = null;
for (const line of scriptMd.split("\n")) {
  const h = line.match(/^### Scene (\d+): (.+)$/);
  if (h) {
    scene = { id: `s${h[1]}`, number: Number(h[1]), title: clean(h[2]), panelIds: [] };
    scenes.push(scene);
    continue;
  }
  const r = line.match(/^\|\s*(\d+)\s*\|(.*)\|\s*$/);
  if (r && scene) {
    const n = Number(r[1]);
    const [shot, inIt, action, expression, text] = r[2].split(" | ").map((c) => clean(c.replace(/^\|/, "")));
    rows[n] = { sceneId: scene.id, shot, inIt, action, expression, text: text === "—" ? "" : text };
    scene.panelIds.push(`p${pad(n)}`);
  }
}

// ---------- lettering (the preview's text layer is the source of truth) ----------
const previewHtml = fs.readFileSync(path.join(STORY, "preview", "index.html"), "utf8");
const block = previewHtml.slice(previewHtml.indexOf("const panels = ["), previewHtml.indexOf("\n];", previewHtml.indexOf("const panels = [")) + 3);
const ctx = { P: (n, items = [], opts = {}) => ({ n, items, ...opts }) };
vm.runInNewContext(block.replace("const panels", "globalThis.panels"), ctx);
const lettering = Object.fromEntries(ctx.panels.map((p) => [p.n, p]));

// ---------- PNG metadata (ComfyUI embeds the prompt graph) ----------
function comfyPrompt(file) {
  const b = fs.readFileSync(file);
  for (let o = 8; o < b.length; ) {
    const len = b.readUInt32BE(o);
    const type = b.toString("ascii", o + 4, o + 8);
    if (type === "tEXt") {
      const d = b.subarray(o + 8, o + 8 + len).toString("latin1");
      const key = d.split("\0")[0];
      if (key === "prompt") return JSON.parse(d.slice(key.length + 1));
    }
    if (type === "IEND") break;
    o += 12 + len;
  }
  return null;
}
function renderProvenance(file) {
  const graph = comfyPrompt(file);
  if (!graph) return { engine: "Unknown", model: null, prompt: null, referenceIds: [], seed: null, mask: null, manual: false, note: "No settings were embedded in this image." };
  const nodes = Object.values(graph);
  const gen = nodes.find((n) => n.class_type.startsWith("OpenAIGPTImage"));
  const promptKey = gen && Object.keys(gen.inputs).find((k) => k.endsWith("prompt") && typeof gen.inputs[k] === "string");
  const seedKey = gen && Object.keys(gen.inputs).find((k) => k.endsWith("seed"));
  const loads = nodes.filter((n) => n.class_type === "LoadImage").map((n) => n.inputs.image);
  return {
    engine: "GPT Image via ComfyUI (panel_render_gpt)",
    model: gen?.inputs.model ?? null,
    prompt: promptKey ? gen.inputs[promptKey] : null,
    referenceIds: loads.map((f) => refByFile[f]).filter(Boolean),
    seed: seedKey && typeof gen.inputs[seedKey] === "number" ? gen.inputs[seedKey] : null,
    mask: null,
    manual: false,
    note: loads.filter((f) => !refByFile[f]).length ? `Also used: ${loads.filter((f) => !refByFile[f]).join(", ")}` : null,
  };
}

// ---------- QC reports ----------
const reportDir = path.join(STORY, "quality-control", "reports");
const reports = Object.fromEntries(
  fs.readdirSync(reportDir).filter((f) => /^m\d\d\.json$/.test(f)).map((f) => [Number(f.slice(1, 3)), JSON.parse(fs.readFileSync(path.join(reportDir, f), "utf8"))]),
);
function toQc(r) {
  const orig = r.scores_note?.match(/original scored (\d+)/i);
  return {
    status: r.status,
    score: r.overall_score,
    originalScore: orig ? Number(orig[1]) : null,
    scores: r.scores,
    issues: (r.issues ?? []).map((i) => ({
      id: i.id,
      category: i.category,
      severity: i.severity,
      object: i.object ?? "",
      description: i.description,
      fix: i.correction_instruction ?? "",
      location: i.location ?? null,
    })),
    checkedOk: r.checked_ok ?? [],
    approvedBy: r.approved_by ?? null,
    inspected: r.inspected,
  };
}

// ---------- panels ----------
const jobs = [];
const job = (src, name, width = 900, crop) => {
  const dest = path.join(OUT, name);
  jobs.push({ src, dest, width, ...(crop && { crop }) });
  return `${WEB}/${name.replaceAll("\\", "/")}`;
};
for (const r of references) r.image = job(r.src, `refs/${r.id}.jpg`);

const panels = [];
for (let n = 1; n <= 27; n++) {
  const id = `p${pad(n)}`;
  const m = `m${pad(n)}`;
  const currentHash = sha(path.join(STORY, "panels", `${m}.png`));
  const report = reports[n];
  const versions = [];
  const mtime = (f) => fs.statSync(f).mtime.toISOString();

  // A first render that was replaced by a re-render (panel 23).
  const firstTry = path.join(STORY, "panels", "originals", `${m}_v1.png`);
  if (fs.existsSync(firstTry)) {
    versions.push({ file: firstTry, id: "v-first", label: "First render", kind: "render", origin: "ai", createdAt: mtime(firstTry), provenance: renderProvenance(firstTry), verdict: "Re-rendered so Hana reads clearly at this size." });
  }
  const original = path.join(STORY, "panels", "originals", `${m}.png`);
  versions.push({
    file: original,
    id: "v-render",
    label: versions.length ? "Re-render" : "Render",
    kind: "render",
    origin: "ai",
    createdAt: mtime(original),
    provenance: renderProvenance(original),
    verdict: null,
  });
  // A new take rendered later from the same graph (panel_render_gpt_mNN); it stays an AI proposal until the creator uses it.
  const take = path.join(STORY, "panels", "originals", `${m}_take2.png`);
  if (fs.existsSync(take)) {
    versions.push({ file: take, id: "v-take2", label: "Re-render", kind: "render", origin: "ai", createdAt: mtime(take), provenance: renderProvenance(take), verdict: null, proposal: true });
  }
  for (const a of report?.attempt_log ?? []) {
    const file = path.join(STORY, a.result.split(" ")[0]);
    const engine = a.engine ?? "";
    const manual = /^No AI/i.test(engine);
    const seed = engine.match(/seed (\d+)/);
    versions.push({
      file,
      id: `v-fix${a.attempt}`,
      label: `Fix ${a.attempt}`,
      kind: "fix",
      origin: "ai",
      createdAt: a.date ?? null,
      provenance: {
        engine: manual ? "Local recolour script (no AI)" : /^No new render/i.test(engine) ? "Local re-composite of fix 1 (no new render)" : "GPT Image 2 masked edit via ComfyUI",
        model: manual ? null : "gpt-image-2",
        prompt: engine,
        referenceIds: (report.issues ?? []).some((i) => /book/i.test(i.object ?? "")) ? ["ref-blue-book"] : [],
        seed: seed ? Number(seed[1]) : null,
        mask: a.mask ?? null,
        manual,
        note: a.outside_mask_changed ? `Pixels changed outside the mask: ${a.outside_mask_changed}` : null,
      },
      verdict: a.verdict ?? null,
      proposal: a.proposal === true,
    });
  }

  // Status: the version matching the installed panel is accepted.
  let currentId = null;
  for (const v of versions) {
    if (sha(v.file) === currentHash) currentId = v.id;
  }
  if (!currentId) throw new Error(`${m}: no version matches the installed panel`);
  const currentIdx = versions.findIndex((v) => v.id === currentId);
  const outVersions = versions.map((v, i) => {
    const status = v.id === currentId ? "accepted" : v.proposal ? "proposal" : i < currentIdx && v.kind === "render" ? "superseded" : "rejected";
    let verdict = v.verdict;
    if (status === "superseded" && !verdict && report) verdict = `Replaced after quality control: ${report.issues.map((x) => x.description).join(" ")}`;
    return {
      id: v.id,
      label: v.label,
      kind: v.kind,
      origin: v.origin,
      status,
      image: job(v.file, `panels/${m}-${v.id}.jpg`),
      createdAt: v.createdAt,
      provenance: v.provenance,
      verdict,
    };
  });

  const row = rows[n];
  if (!row) throw new Error(`Script has no row for panel ${n}`);
  const lp = lettering[n];
  panels.push({
    id,
    number: n,
    sceneId: row.sceneId,
    script: { shot: row.shot, inIt: row.inIt, action: row.action, expression: row.expression, text: row.text },
    size: { width: 0, height: 0 },
    currentVersionId: currentId,
    versions: outVersions,
    qc: report ? toQc(report) : null,
    lettering: (lp?.items ?? []).map((it, i) => ({ id: `${id}-t${i + 1}`, ...it })),
    gapBefore: Boolean(lp?.gap),
  });
}

// ---------- character bibles: story/characters/<folder>/bible.md plus expression renders ----------
const BIBLE_DIR = { Mira: "test-mira", Hana: "hana" };
const EXPRESSION_ORDER = ["neutral", "happy", "laughing", "sad", "angry", "surprised", "embarrassed", "determined"];
function readBible(name) {
  const dir = path.join(ROOT, "story", "characters", BIBLE_DIR[name]);
  const md = fs.readFileSync(path.join(dir, "bible.md"), "utf8");
  const field = (label) => {
    const line = md.split("\n").find((l) => l.startsWith(`- **${label}`));
    if (!line) return null;
    return cap(clean(line.replace(/^- \*\*[^*]+\*\*\s*/, "").replace(/\s*\(`[^)]*`\)/g, "")));
  };
  const paletteLine = md.match(/## Palette\n- (.+)/)?.[1] ?? "";
  const palette = [...paletteLine.matchAll(/([A-Za-z ]+?) `(#[0-9A-Fa-f]{6})`/g)].map(([, part, hex]) => ({ part: part.trim(), hex }));
  const exDir = path.join(dir, "refs", "expressions");
  const expressions = fs
    .readdirSync(exDir)
    .filter((x) => x.endsWith(".png"))
    .map((x) => x.slice(0, -4))
    .sort((a, b) => EXPRESSION_ORDER.indexOf(a) - EXPRESSION_ORDER.indexOf(b))
    .map((e) => ({ name: cap(e), image: job(path.join(exDir, `${e}.png`), `chars/${name.toLowerCase()}-${e}.jpg`, 400) }));
  return {
    role: field("Role"),
    personality: field("Personality"),
    voice: field("Handwriting") ?? field("Voice"),
    palette,
    expressions,
    expressionsNote: "Early expression set in the first art style (Prefect Pony), made before the manhwa redesign. The turnaround is the current reference.",
    proposal: readProposal(name, path.join(dir, "refs", "proposals")),
    bibleFile: rel(path.join(dir, "bible.md")),
  };
}
// A new sheet from the cast_sheet workflow, not yet approved: refs/proposals/turnaround_v3.png plus a 2 x 4 expression grid.
function readProposal(name, dir) {
  const sheet = path.join(dir, "turnaround_v3.png"), grid = path.join(dir, "expressions_v3.png");
  if (!fs.existsSync(sheet) || !fs.existsSync(grid)) return null;
  const id = name.toLowerCase();
  // shortcut: the grid is cut into fixed cells (1536 x 1024, 4 x 2, square crop from the top of each cell); read the cell size from the image if the workflow's size changes
  const expressions = EXPRESSION_ORDER.map((e, i) => ({
    name: cap(e),
    image: job(grid, `chars/${id}-v3-${e}.jpg`, 400, { x: (i % 4) * 384, y: Math.floor(i / 4) * 512 + 40, w: 384, h: 384 }),
  }));
  return {
    sheet: {
      id: `${id}-v3`,
      label: "Version 3",
      image: job(sheet, `chars/${id}-turnaround-v3.jpg`),
      made: "Drawn on this PC from her facts (Pony, seed 3101), redrawn in the series style by GPT Image, then her expressions from that sheet (GPT Image)",
      date: "2026-12-17",
      status: "proposal",
      note: "AI proposal: not in the bible until you use it.",
    },
    expressions,
    expressionsNote: "Expressions drawn from the version 3 sheet, in the series style (GPT Image).",
  };
}
const bibles = { Mira: readBible("Mira"), Hana: readBible("Hana") };

// ---------- images ----------
const listFile = path.join(OUT, ".resize-jobs.json");
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(listFile, JSON.stringify(jobs));
const sizes = {};
const out = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(APP, "scripts", "resize-images.ps1"), "-List", listFile], { encoding: "utf8", maxBuffer: 1 << 24 });
for (const line of out.trim().split(/\r?\n/)) {
  const [dest, w, h] = line.trim().split("|");
  sizes[path.resolve(dest)] = { width: Number(w), height: Number(h) };
}
fs.rmSync(listFile);
for (const p of panels) {
  const cur = p.versions.find((v) => v.id === p.currentVersionId);
  const s = sizes[path.join(OUT, cur.image.slice(WEB.length + 1))];
  if (!s) throw new Error(`No size for ${cur.image}`);
  p.size = s;
}

// ---------- episode ----------
const cast = [...scriptMd.matchAll(/^- \*\*(Mira|Hana):\*\* (.+)$/gm)].map(([, name, desc]) => {
  const [summary, ...rest] = desc.split(". ");
  return {
    id: `char-${name.toLowerCase()}`,
    name,
    summary: `${cap(clean(summary))}.`,
    look: clean(rest.join(". ").replace(/\s*\(`[^)]*`\)\s*$/, "").replace(/\s*\([^)]*\)\s*$/, "")),
    referenceIds: [`ref-${name.toLowerCase()}`],
    ...bibles[name],
  };
});
const locations = [...scriptMd.matchAll(/^- \*\*(Juniper Park|The café):\*\* (.+)$/gm)].map(([, name, desc]) => ({
  id: name === "Juniper Park" ? "loc-park" : "loc-cafe",
  name,
  description: cap(clean(desc)),
  referenceIds: [name === "Juniper Park" ? "ref-park" : "ref-cafe"],
}));

const episode = {
  schemaVersion: 1,
  id: "margin-notes-ep01",
  series: "Margin Notes",
  episodeNumber: 1,
  title: "Margin Notes · Episode 1",
  logline,
  status: "draft",
  label: "AI prototype · not final art",
  source: { kind: "original-pitch", summary: logline, file: rel(path.join(STORY, "ep01-script.md")) },
  cast,
  locations,
  references: references.map(({ id, kind, name, image }) => ({ id, kind, name, image })),
  scenes,
  panels,
  importedAt: new Date().toISOString(),
};
// ---------- checks ----------
const problems = [];
const seen = new Set();
for (const p of panels) {
  if (seen.has(p.id)) problems.push(`duplicate panel ${p.id}`);
  seen.add(p.id);
  if (p.versions.filter((v) => v.status === "accepted").length !== 1) problems.push(`${p.id}: needs exactly one accepted version`);
  if (!p.versions.some((v) => v.id === p.currentVersionId)) problems.push(`${p.id}: current version missing`);
  for (const v of p.versions) {
    if (!fs.existsSync(path.join(OUT, v.image.slice(WEB.length + 1)))) problems.push(`${p.id}/${v.id}: image missing`);
    for (const r of v.provenance.referenceIds) if (!references.some((x) => x.id === r)) problems.push(`${p.id}/${v.id}: unknown reference ${r}`);
  }
}
const inScenes = scenes.flatMap((s) => s.panelIds);
if (inScenes.length !== panels.length || panels.some((p) => !inScenes.includes(p.id))) problems.push("scenes do not cover every panel exactly once");
if (problems.length) throw new Error("Import checks failed:\n  " + problems.join("\n  "));

fs.writeFileSync(path.join(OUT, "episode.json"), JSON.stringify(episode, null, 2) + "\n");

const nVersions = panels.reduce((a, p) => a + p.versions.length, 0);
console.log(
  `Imported ${episode.title}: ${scenes.length} scenes, ${panels.length} panels, ${nVersions} versions, ` +
    `${panels.filter((p) => p.qc).length} QC reports, ${panels.reduce((a, p) => a + p.lettering.length, 0)} lettering items, ${references.length} references.` +
    cast.filter((c) => c.proposal).map((c) => `\nNew for ${c.name}: turnaround ${c.proposal.sheet.label.toLowerCase()} and ${c.proposal.expressions.length} expressions, as an AI proposal.`).join(""),
);
