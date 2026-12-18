// Edits the walkthrough (cut 2) from the raw takes: a story in chapters, with title cards, chapter and
// location chips, captions, crops, speed-ups with a real-time timer, and crossfades between shots.
// Usage: node build.mjs [shot ids...]  -> out/cut/<shot>.mp4 per shot and out/panel-studio-walkthrough.mp4
// CLEAN=1 node build.mjs -> out/clean/<shot>.mp4 for Resolve: no captions, chips, notes or cards (titles are done
// there), only the facts an editor can't recreate (speed tag, real-time timer, GPU readout), plus out/clean/shots.md.
import { chromium } from "playwright";
import ffmpeg from "ffmpeg-static";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const FONTS = "../app/node_modules/pretendard/dist/public/static/alternative";
const FONT_BOLD = `${FONTS}/Pretendard-SemiBold.ttf`;
const CLEAN = process.env.CLEAN === "1";
const G = "out/gfx", C = CLEAN ? "out/clean" : "out/cut";
fs.mkdirSync(G, { recursive: true }); fs.mkdirSync(C, { recursive: true });
const XFADE = 0.35;
const MUSIC = "music/CrazyTunes_Tutorial-Video_main-01.wav"; // not in git: licence not recorded here

// Crops of the 1920x1080 screen takes (w:h:x:y). The terminal keeps a dark band on top for the chips.
const CROP = {
  "2wide": "1500:844:210:80", "2local": "960:540:200:290", "2redraw": "960:540:590:290", "2expr": "960:540:960:290",
  "4b": "1600:900:300:60", "5b": "1600:900:240:100", "6a": "1300:731:580:90",
  term: "1120:540:0:30,pad=1120:630:0:90:color=0x0C0C0C",
};
const LOC = {
  app: ["Panel Studio", "#0D75D9"],
  local: ["ComfyUI · your PC", "#2D7040"],
  cloud: ["ComfyUI · GPT Image (cloud)", "#7B3FA0"],
  term: ["Terminal", "#5A6572"],
};
const CHAPTERS = {
  1: ["The story", "From plain text to a panel script."],
  2: ["The cast", "Mira, from a few words to an approved character sheet."],
  3: ["A panel", "Panel 3, drawn from the script and Mira's new sheet."],
  4: ["A fix", "One flagged area repainted. Everything else untouched."],
  5: ["A look", "The same panel in other styles, made on the writer's PC."],
  6: ["Letter, test, decide", "Add the words, show readers, make the call."],
};

// A shot: id, ch (chapter), cap (caption), segs. A segment: src, from/to (source seconds), speed, crop,
// loc, run = [start, end] of the real run (timer), gpu = csv, note. Cards: { id, card, dur }.
const C2 = "out/comfy/2b-cast-mira.mp4", C2RUN = [14, 117.5];
const SHOTS = [
  { id: "01", cap: "This writer made a test pilot first: Margin Notes, 27 panels, made in an afternoon.", segs: [{ src: "out/shots/01-cold-open.mp4" }] },
  { id: "01-how", card: "how", dur: 3 },

  { id: "ch1", card: 1, dur: 2.2 },
  { id: "02", ch: 1, cap: "Paste in the story and Claude suggests a panel script. The writer edits and approves it.", segs: [{ src: "out/shots/02-story.mp4", from: 0.6, speed: 1.2, loc: "app" }] },

  { id: "ch2", card: 2, dur: 2.2 },
  { id: "2a", ch: 2, cap: "Mira is described once, in words. Every drawing of her starts from these facts.", segs: [{ src: "out/shots/02a-cast-facts.mp4", from: 0.8, speed: 1.1, loc: "app" }] },
  { id: "2b", ch: 2, cap: "Her turnaround is drawn on the writer's own PC: front, side and back.", segs: [
    { src: C2, from: 4, to: 14, speed: 1.5, crop: CROP["2wide"], loc: "local" },
    { src: C2, from: 14, to: 85, speed: 10, crop: CROP["2local"], loc: "local", run: C2RUN, gpu: "out/comfy/2b-cast-mira-gpu.csv" },
    { src: C2, from: 85, to: 87, crop: CROP["2local"], loc: "local", run: C2RUN },
  ] },
  { id: "2c", ch: 2, cap: "GPT Image redraws it in the series style.", segs: [
    { src: C2, from: 87, to: 101, speed: 2.5, crop: CROP["2redraw"], loc: "cloud", run: C2RUN },
    { src: C2, from: 101, to: 103, crop: CROP["2redraw"], loc: "cloud", run: C2RUN },
  ] },
  { id: "2d", ch: 2, cap: "Then her expressions, from that same sheet.", segs: [
    { src: C2, from: 103, to: 117.5, speed: 2.5, crop: CROP["2expr"], loc: "cloud", run: C2RUN },
    { src: C2, from: 117.5, to: 121, crop: CROP["2expr"], loc: "cloud", run: C2RUN },
  ] },
  { id: "2e", ch: 2, cap: "The import brings the new sheet into the app.", segs: [{ src: "out/comfy/2d-import-cast.mp4", from: 4.5, to: 12.5, crop: CROP.term, loc: "term" }] },
  { id: "2f", ch: 2, cap: "It arrives as a proposal. Nothing becomes Mira's reference until the writer approves it.", segs: [{ src: "out/shots/02e-cast-back.mp4", from: 1, speed: 1.25, loc: "app" }] },

  { id: "ch3", card: 3, dur: 2.2 },
  { id: "04b", ch: 3, cap: "Panel 3 goes to GPT Image with two references: the park and Mira's new sheet.", segs: [
    { src: "out/comfy/4b-render-m03.mp4", from: 2.5, to: 16.3, speed: 1.4, crop: CROP["4b"], loc: "cloud" },
    { src: "out/comfy/4b-render-m03.mp4", from: 16.3, to: 35.2, speed: 3, crop: CROP["4b"], loc: "cloud", run: [16.3, 35.2] },
    { src: "out/comfy/4b-render-m03.mp4", from: 35.2, to: 41.5, crop: CROP["4b"], loc: "cloud", run: [16.3, 35.2] },
  ] },
  { id: "04c", ch: 3, cap: "It comes back as a new version. Nothing approved is replaced until the writer picks it.", segs: [
    { src: "out/comfy/4c-import.mp4", from: 4, to: 11.5, crop: CROP.term, loc: "term" },
    { src: "out/shots/04c-render-back.mp4", from: 0.6, speed: 1.1, loc: "app" },
  ] },

  { id: "ch4", card: 4, dur: 2.2 },
  { id: "05a", ch: 4, cap: "A quality check spots a problem. The writer adjusts exactly what gets repainted.", segs: [{ src: "out/shots/05a-fix-problem.mp4", from: 0.5, speed: 1.2, loc: "app" }] },
  { id: "05b", ch: 4, cap: "Only the marked area is redrawn. Every other pixel stays exactly the same.", segs: [
    { src: "out/comfy/5b-fix-m06.mp4", from: 2, to: 11, speed: 1.3, crop: CROP["5b"], loc: "cloud" },
    { src: "out/comfy/5b-fix-m06.mp4", from: 11, to: 46, speed: 5, crop: CROP["5b"], loc: "cloud", run: [11, 46] },
    { src: "out/comfy/5b-fix-m06.mp4", from: 46, to: 53, crop: CROP["5b"], loc: "cloud", run: [11, 46], note: "Pixels changed outside the mask: 0 of 1,330,590" },
  ] },
  { id: "05c", ch: 4, cap: "The fix comes back as a suggestion, with its quality score. The writer decides.", segs: [{ src: "out/shots/05c-fix-back.mp4", from: 0.5, speed: 1.15, loc: "app" }] },

  { id: "ch5", card: 5, dur: 2.2 },
  { id: "06a", ch: 5, cap: "Style tests run free on the writer's own PC: an RTX 2070 and an open manhwa model.", segs: [
    { src: "out/comfy/6a-look-m15.mp4", from: 2, to: 11.5, speed: 1.3, crop: CROP["6a"], loc: "local" },
    { src: "out/comfy/6a-look-m15.mp4", from: 11.5, to: 87, speed: 10, crop: CROP["6a"], loc: "local", run: [11.5, 87], gpu: "out/comfy/6a-look-m15-gpu.csv" },
    { src: "out/comfy/6a-look-m15.mp4", from: 87, to: 93, crop: CROP["6a"], loc: "local", run: [11.5, 87] },
  ] },
  { id: "06b", ch: 5, cap: "The same panel in three styles. Readers can help pick one.", segs: [{ src: "out/shots/06b-looks.mp4", from: 0.5, loc: "app" }] },

  { id: "ch6", card: 6, dur: 2.2 },
  { id: "07", ch: 6, cap: "Text sits on its own layer, apart from the art, so it can be edited or translated anytime.", segs: [{ src: "out/shots/07-lettering.mp4", from: 0.8, speed: 1.1, loc: "app" }] },
  { id: "08", ch: 6, cap: "Share a link, see where readers stop, make the call, then hand it off to artists.", segs: [{ src: "out/shots/08-test-decide.mp4", from: 0.6, speed: 1.15, loc: "app" }] },

  { id: "09-close", card: "close", dur: 4 },
  { id: "10-end", card: "end", dur: 5 },
];

// ---------- graphics, rendered in the app's font ----------
const css = `@font-face{font-family:P;src:url(data:font/ttf;base64,${fs.readFileSync(FONTS + "/Pretendard-SemiBold.ttf").toString("base64")})}
@font-face{font-family:P;font-weight:400;src:url(data:font/ttf;base64,${fs.readFileSync(FONTS + "/Pretendard-Regular.ttf").toString("base64")})}
*{margin:0;box-sizing:border-box}body{width:1920px;height:1080px;font-family:P;background:transparent;position:relative}
.pill{position:absolute;padding:10px 18px;border-radius:999px;color:#fff;font-size:28px;font-weight:600;white-space:nowrap}
.card{position:absolute;inset:0;background:#F0F2F5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;color:#242A31;text-align:center;padding:0 200px}`;
const html = {
  caption: (t) => `<div style="position:absolute;left:0;right:0;margin:0 auto;width:fit-content;bottom:56px;max-width:1760px;padding:18px 32px;border-radius:14px;background:rgba(20,24,30,.86);color:#fff;font-size:38px;font-weight:600;line-height:1.35;text-align:center;letter-spacing:-.2px">${t}</div>`,
  chips: ([ch, loc]) => `<div style="position:absolute;left:40px;top:36px;display:flex;gap:10px">
    ${ch ? `<div class="pill" style="position:static;background:rgba(20,24,30,.9)">${ch} · ${CHAPTERS[ch][0]}</div>` : ""}
    ${loc ? `<div class="pill" style="position:static;background:#fff;color:#242A31;display:flex;align-items:center;gap:10px;box-shadow:0 1px 3px rgba(0,0,0,.25)"><span style="width:14px;height:14px;border-radius:99px;background:${LOC[loc][1]}"></span>${LOC[loc][0]}</div>` : ""}</div>`,
  tag: ([t, y]) => `<div class="pill" style="left:40px;top:${y}px;background:rgba(13,117,217,.95)">${t}</div>`,
  note: ([t, y]) => `<div class="pill" style="left:40px;top:${y}px;border-radius:12px;background:rgba(45,112,64,.95)">${t}</div>`,
  card: (k) =>
    k === "how" ? `<div class="card"><div style="font-size:56px;font-weight:600;letter-spacing:-1px">Here's how it was made,</div><div style="font-size:44px;color:#5A6572">following Mira from text to page.</div></div>`
    : k === "close" ? `<div class="card"><div style="font-size:60px;font-weight:600;letter-spacing:-1.2px;line-height:1.25;max-width:1400px">Now the studio decides with a pilot in hand, not a synopsis.</div></div>`
    : k === "end" ? `<div class="card" style="gap:22px">
    <div style="font-size:96px;font-weight:600;letter-spacing:-2px">Panel Studio</div>
    <div style="font-size:44px;font-weight:400;color:#5A6572">Prototype a webtoon before you commit.</div>
    <div style="margin-top:28px;font-size:40px;font-weight:600;color:#0D75D9">panel-studio-demo.vercel.app</div>
    <div style="margin-top:36px;font-size:26px;font-weight:400;color:#5A6572">The demo replays these results. It doesn't run ComfyUI. AI prototype · not final art.</div></div>`
    : `<div class="card"><div style="font-size:30px;font-weight:600;color:#0D75D9;letter-spacing:2px">CHAPTER ${k}</div>
    <div style="font-size:92px;font-weight:600;letter-spacing:-2px">${CHAPTERS[k][0]}</div>
    <div style="font-size:40px;color:#5A6572">${CHAPTERS[k][1]}</div></div>`,
};
const want = new Map(), key = (kind, v) => kind + JSON.stringify(v);
const need = (kind, v) => { const k = key(kind, v); if (!want.has(k)) want.set(k, [kind, v, `${G}/g${want.size}.png`]); return want.get(k)[2] };

// Top-left stack: chips, then speed tag, timer, GPU, note, each on its own row.
function layout(s, g) {
  const sp = g.speed ?? 1; let y = CLEAN ? 40 : 104; const next = () => (y += 70) - 70;
  return {
    chips: !CLEAN && (s.ch || g.loc) ? need("chips", [s.ch ?? null, g.loc ?? null]) : null,
    tag: sp >= 2 ? need("tag", [`Sped up ×${sp}`, next()]) : null,
    timerY: g.run ? next() : null,
    gpuY: g.gpu ? next() : null,
    note: !CLEAN && g.note ? need("note", [g.note, next()]) : null,
  };
}

async function renderGfx() {
  for (const s of SHOTS) {
    if (s.card) need("card", s.card);
    if (s.cap) need("caption", s.cap);
    for (const g of s.segs ?? []) layout(s, g);
  }
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  for (const [kind, v, file] of want.values()) {
    await p.setContent(`<style>${css}</style>${html[kind](v)}`); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: file, omitBackground: kind !== "card" });
  }
  await b.close();
}

// ---------- video ----------
const esc = (s) => s.replace(/\\/g, "/").replace(/:/g, "\\:").replace(/'/g, "\\'");
const mmss = (expr) => `%{eif\\:floor((${expr})/60)\\:d}\\:%{eif\\:mod(floor(${expr})\\,60)\\:d\\:2}`;
const enc = ["-an", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p", "-r", "30"];

function segment(s, g, i) {
  const out = `${C}/_${s.id}-${i}.mp4`, speed = g.speed ?? 1, from = g.from ?? 0, L = layout(s, g);
  const inputs = ["-ss", String(from), ...(g.to ? ["-to", String(g.to)] : []), "-i", g.src];
  const vf = [];
  if (g.crop) vf.push(`crop=${g.crop}`);
  vf.push("scale=1920:1080:flags=lanczos,setsar=1");
  const src = `(${from}+t)`; // source time, before the speed-up
  const text = (t, y, color, extra = "") => `drawtext=fontfile='${esc(FONT_BOLD)}'${extra}:text='${t}':x=54:y=${y + 12}:fontsize=30:fontcolor=white:box=1:boxcolor=${color}:boxborderw=12`;
  if (g.run) {
    const [a, e] = g.run;
    vf.push(text(`Real time ${mmss(`max(0\\,min(${src}\\,${e})-${a})`)}`, L.timerY, "0x14181E@0.88"));
  }
  if (g.gpu) {
    const rows = fs.readFileSync(g.gpu, "utf8").trim().split("\n").map((l) => parseInt(l.split(",")[1]));
    for (let k = Math.floor(from); k < Math.ceil(g.to) && k < rows.length; k++)
      vf.push(text(`RTX 2070 GPU ${rows[k]}%`, L.gpuY, "0x2D7040@0.95", ":expansion=none") + `:enable='between(${src}\\,${k}\\,${k + 1})'`);
  }
  vf.push(`setpts=(PTS-STARTPTS)/${speed}`, "fps=30");
  const overlays = [CLEAN ? null : need("caption", s.cap), L.chips, L.tag, L.note].filter(Boolean);
  const fc = [`[0:v]${vf.join(",")}[v0]`, ...overlays.map((o, k) => `[v${k}][${k + 1}:v]overlay=0:0[v${k + 1}]`)].join(";");
  execFileSync(ffmpeg, ["-y", "-loglevel", "error", ...inputs, ...overlays.flatMap((o) => ["-i", o]), "-filter_complex", fc, "-map", `[v${overlays.length}]`, ...enc, out]);
  return out;
}

const concat = (parts, out) => {
  fs.writeFileSync(`${C}/_list.txt`, parts.map((p) => `file '${path.resolve(p).replace(/\\/g, "/")}'`).join("\n"));
  execFileSync(ffmpeg, ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", `${C}/_list.txt`, "-c", "copy", out]);
  fs.rmSync(`${C}/_list.txt`);
};
const duration = (f) => {
  const m = spawnSync(ffmpeg, ["-i", f], { encoding: "utf8" }).stderr.match(/Duration: (\d+):(\d+):([\d.]+)/);
  return +m[1] * 3600 + +m[2] * 60 + +m[3];
};

await renderGfx();
const only = process.argv.slice(2);
for (const s of SHOTS) {
  if ((only.length && !only.includes(s.id)) || (CLEAN && s.card)) continue;
  const out = `${C}/${s.id}.mp4`;
  if (s.card) execFileSync(ffmpeg, ["-y", "-loglevel", "error", "-loop", "1", "-t", String(s.dur), "-i", need("card", s.card), "-vf", "fps=30,format=yuv420p", ...enc, out]);
  else { const parts = s.segs.map((g, i) => segment(s, g, i)); concat(parts, out); parts.forEach((p) => fs.rmSync(p)) }
  console.log("shot", s.id, duration(out).toFixed(1) + " s");
}
if (CLEAN) {
  const rows = SHOTS.filter((s) => !s.card).map((s) => `| ${s.id} | ${s.ch ? `${s.ch} · ${CHAPTERS[s.ch][0]}` : "Opening"} | ${[...new Set(s.segs.map((g) => g.loc).filter(Boolean))].map((l) => LOC[l][0]).join(", ")} | ${duration(`${C}/${s.id}.mp4`).toFixed(1)} s | ${s.cap}${s.segs.some((g) => g.note) ? ` Note: ${s.segs.find((g) => g.note).note}.` : ""} |`);
  fs.writeFileSync(`${C}/shots.md`, `# Clean shots for Resolve\n\nIn edit order. Chapter titles: ${Object.entries(CHAPTERS).map(([k, v]) => `${k} ${v[0]} (${v[1]})`).join("; ")}.\n\n| Shot | Chapter | Where it runs | Length | Caption (from cut 2) |\n|---|---|---|---|---|\n${rows.join("\n")}\n`);
  console.log("wrote", `${C}/shots.md`);
} else if (!only.length) {
  // Crossfade every shot into the next: each offset is the running length minus one fade.
  const files = SHOTS.map((s) => `${C}/${s.id}.mp4`), durs = files.map(duration);
  const fc = files.map((_, k) => `[${k}:v]settb=AVTB,fps=30,format=yuv420p[p${k}]`);
  let t = 0, last = "p0";
  for (let k = 1; k < files.length; k++) {
    t += durs[k - 1] - XFADE;
    fc.push(`[${last}][p${k}]xfade=transition=fade:duration=${XFADE}:offset=${t.toFixed(3)}[x${k}]`); last = `x${k}`;
  }
  fc.push(`[${last}]fade=in:0:12[out]`);
  // Music: the track twice with a crossfade at the loop, levelled for YouTube, faded out over the end card.
  const total = durs.reduce((a, d) => a + d, 0) - XFADE * (files.length - 1), m = files.length;
  fc.push(`[${m}:a][${m + 1}:a]acrossfade=d=4,atrim=0:${total.toFixed(2)},loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,afade=in:d=1,afade=out:st=${(total - 4).toFixed(2)}:d=4[aout]`);
  execFileSync(ffmpeg, ["-y", "-loglevel", "error", ...files.flatMap((f) => ["-i", f]), "-i", MUSIC, "-i", MUSIC, "-filter_complex", fc.join(";"), "-map", "[out]", "-map", "[aout]", "-c:a", "aac", "-b:a", "192k", "-c:v", "libx264", "-crf", "18", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "out/panel-studio-walkthrough.mp4"]);
  console.log("built out/panel-studio-walkthrough.mp4", duration("out/panel-studio-walkthrough.mp4").toFixed(1) + " s");
}
