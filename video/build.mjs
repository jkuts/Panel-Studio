// Edits the walkthrough from the raw takes: captions, crops, speed-ups with a real-time timer, end card.
// Usage: node build.mjs [shot ids...]  -> out/cut/<shot>.mp4 per shot and out/panel-studio-walkthrough.mp4
import { chromium } from "playwright";
import ffmpeg from "ffmpeg-static";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const FONTS = "../app/node_modules/pretendard/dist/public/static/alternative";
const FONT_BOLD = `${FONTS}/Pretendard-SemiBold.ttf`;
const G = "out/gfx", C = "out/cut";
fs.mkdirSync(G, { recursive: true }); fs.mkdirSync(C, { recursive: true });

// Crops of the 1920x1080 screen takes (w:h:x:y): taskbar, window edges and empty canvas out.
const CROP = { "4b": "1494:840:380:90", "5b": "1600:900:240:100", "6a": "1300:731:580:90", term: "1280:720:0:30" };

// A segment: src, from/to in source seconds, speed, crop, run = [start, end] of the real run (timer), gpu = csv.
const SHOTS = [
  { id: "01", cap: "This is Margin Notes: a 27-panel pilot episode, made in one afternoon.", segs: [{ src: "out/shots/01-cold-open.mp4" }] },
  { id: "02", cap: "Paste in the story and Claude suggests a panel script. The writer edits and approves it.", segs: [{ src: "out/shots/02-story.mp4", from: 0.6, speed: 1.15 }] },
  { id: "03", cap: "Each character is approved once, and that sheet guides every panel they're in.", segs: [{ src: "out/shots/03-characters.mp4", from: 0.8, speed: 1.15 }] },
  { id: "04a", cap: "Panel 3 starts from its line in the script and two approved references.", segs: [{ src: "out/shots/04a-render-inputs.mp4", from: 0.6 }] },
  { id: "04b", cap: "The same inputs go into ComfyUI. GPT Image draws the panel in the cloud, paid per image.", segs: [
    { src: "out/comfy/4b-render-m03.mp4", from: 2.5, to: 17, speed: 1.4, crop: CROP["4b"] },
    { src: "out/comfy/4b-render-m03.mp4", from: 17, to: 37.5, speed: 3, crop: CROP["4b"], run: [17, 37.5] },
    { src: "out/comfy/4b-render-m03.mp4", from: 37.5, to: 42.5, crop: CROP["4b"], run: [17, 37.5] },
  ] },
  { id: "04c", cap: "It comes back as a new version. Nothing you approved is replaced unless you pick it.", segs: [
    { src: "out/comfy/4c-import.mp4", from: 4, to: 12.5, crop: CROP.term },
    { src: "out/shots/04c-render-back.mp4", from: 0.6, speed: 1.1 },
  ] },
  { id: "05a", cap: "A quality check spots a problem. You can adjust exactly what gets repainted.", segs: [{ src: "out/shots/05a-fix-problem.mp4", from: 0.5, speed: 1.2 }] },
  { id: "05b", cap: "Only the marked area is redrawn. Every other pixel stays exactly the same.", segs: [
    { src: "out/comfy/5b-fix-m06.mp4", from: 2, to: 11, speed: 1.3, crop: CROP["5b"] },
    { src: "out/comfy/5b-fix-m06.mp4", from: 11, to: 46, speed: 5, crop: CROP["5b"], run: [11, 46] },
    { src: "out/comfy/5b-fix-m06.mp4", from: 46, to: 53, crop: CROP["5b"], run: [11, 46], note: "Pixels changed outside the mask: 0 of 1,330,590" },
  ] },
  { id: "05c", cap: "The fix comes back as a suggestion, with its quality score. You decide.", segs: [{ src: "out/shots/05c-fix-back.mp4", from: 0.5, speed: 1.15 }] },
  { id: "06a", cap: "Style tests can also run free on your own PC: here, an RTX 2070 and an open manhwa model.", segs: [
    { src: "out/comfy/6a-look-m15.mp4", from: 2, to: 11.5, speed: 1.3, crop: CROP["6a"] },
    { src: "out/comfy/6a-look-m15.mp4", from: 11.5, to: 87, speed: 10, crop: CROP["6a"], run: [11.5, 87], gpu: "out/comfy/6a-look-m15-gpu.csv" },
    { src: "out/comfy/6a-look-m15.mp4", from: 87, to: 93, crop: CROP["6a"], run: [11.5, 87] },
  ] },
  { id: "06b", cap: "The same panel in three styles. Readers can help pick one.", segs: [{ src: "out/shots/06b-looks.mp4", from: 0.5 }] },
  { id: "07", cap: "Text sits on its own layer, apart from the art, so you can edit or translate it anytime.", segs: [{ src: "out/shots/07-lettering.mp4", from: 0.8, speed: 1.1 }] },
  { id: "08", cap: "Share a link, see where readers stop, make the call, then hand it off to artists.", segs: [{ src: "out/shots/08-test-decide.mp4", from: 0.6, speed: 1.15 }] },
  { id: "09", card: true },
];

// Graphics, rendered in the app's font.
const css = `@font-face{font-family:P;src:url(data:font/ttf;base64,${fs.readFileSync(FONTS + "/Pretendard-SemiBold.ttf").toString("base64")})}
@font-face{font-family:P;font-weight:400;src:url(data:font/ttf;base64,${fs.readFileSync(FONTS + "/Pretendard-Regular.ttf").toString("base64")})}
*{margin:0;box-sizing:border-box}body{width:1920px;height:1080px;font-family:P;background:transparent;position:relative}`;
const pages = {
  caption: (t) => `<div style="position:absolute;left:0;right:0;margin:0 auto;width:fit-content;bottom:56px;max-width:1760px;padding:18px 32px;border-radius:14px;background:rgba(20,24,30,.86);color:#fff;font-size:38px;font-weight:600;line-height:1.35;text-align:center;letter-spacing:-.2px">${t}</div>`,
  tag: (t) => `<div style="position:absolute;left:40px;top:36px;padding:10px 18px;border-radius:999px;background:rgba(13,117,217,.95);color:#fff;font-size:28px;font-weight:600">${t}</div>`,
  note: (t) => `<div style="position:absolute;left:40px;top:104px;padding:10px 18px;border-radius:12px;background:rgba(45,112,64,.95);color:#fff;font-size:28px;font-weight:600">${t}</div>`,
  card: () => `<div style="position:absolute;inset:0;background:#F0F2F5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;color:#242A31">
    <div style="font-size:96px;font-weight:600;letter-spacing:-2px">Panel Studio</div>
    <div style="font-size:44px;font-weight:400;color:#5A6572">Prototype a webtoon before you commit.</div>
    <div style="margin-top:28px;font-size:40px;font-weight:600;color:#0D75D9">panel-studio-demo.vercel.app</div>
    <div style="margin-top:36px;font-size:26px;font-weight:400;color:#5A6572">The demo replays these results. It doesn't run ComfyUI. AI prototype · not final art.</div></div>`,
};
const gfx = new Map();
async function renderGfx() {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const want = [];
  for (const s of SHOTS) {
    if (s.card) want.push(["card", "", `${G}/card.png`]);
    if (s.cap) want.push(["caption", s.cap, `${G}/cap-${s.id}.png`]);
    for (const g of s.segs ?? []) {
      if (g.speed >= 2) want.push(["tag", `Sped up ×${g.speed}`, `${G}/speed-${g.speed}.png`]);
      if (g.note) want.push(["note", g.note, `${G}/note-${s.id}.png`]);
    }
  }
  for (const [kind, text, file] of want) {
    gfx.set(kind + text, file);
    await p.setContent(`<style>${css}</style>${pages[kind](text)}`); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: file, omitBackground: kind !== "card" });
  }
  await b.close();
}

const esc = (s) => s.replace(/\\/g, "/").replace(/:/g, "\\:").replace(/'/g, "\\'");
const mmss = (expr) => `%{eif\\:floor((${expr})/60)\\:d}\\:%{eif\\:mod(floor(${expr})\\,60)\\:d\\:2}`;

function segment(s, g, i) {
  const out = `${C}/_${s.id}-${i}.mp4`, speed = g.speed ?? 1, from = g.from ?? 0;
  const inputs = ["-ss", String(from), ...(g.to ? ["-to", String(g.to)] : []), "-i", g.src];
  let vf = [];
  if (g.crop) vf.push(`crop=${g.crop}`);
  vf.push("scale=1920:1080:flags=lanczos,setsar=1");
  const src = `(${from}+t)`; // source time, before the speed-up
  if (g.run) {
    const [a, e] = g.run, el = `max(0\\,min(${src}\\,${e})-${a})`;
    vf.push(`drawtext=fontfile='${esc(FONT_BOLD)}':text='Real time ${mmss(el)}':x=54:y=${speed >= 2 ? 112 : 50}:fontsize=34:fontcolor=white:box=1:boxcolor=0x14181E@0.86:boxborderw=14`);
  }
  if (g.gpu) {
    const rows = fs.readFileSync(g.gpu, "utf8").trim().split("\n").map((l) => parseInt(l.split(",")[1]));
    const a = Math.floor(from), e = Math.ceil(g.to);
    for (let k = a; k < e && k < rows.length; k++)
      vf.push(`drawtext=fontfile='${esc(FONT_BOLD)}':expansion=none:text='RTX 2070 GPU ${rows[k]}%':x=54:y=184:fontsize=34:fontcolor=white:box=1:boxcolor=0x2D7040@0.95:boxborderw=14:enable='between(${src}\\,${k}\\,${k + 1})'`);
  }
  vf.push(`setpts=(PTS-STARTPTS)/${speed}`, "fps=30");
  const overlays = [gfx.get("caption" + s.cap), speed >= 2 && gfx.get("tag" + `Sped up ×${speed}`), g.note && gfx.get("note" + g.note)].filter(Boolean);
  const fc = [`[0:v]${vf.join(",")}[v0]`, ...overlays.map((o, k) => `[v${k}][${k + 1}:v]overlay=0:0[v${k + 1}]`)].join(";");
  execFileSync(ffmpeg, ["-y", "-loglevel", "error", ...inputs, ...overlays.flatMap((o) => ["-i", o]), "-filter_complex", fc, "-map", `[v${overlays.length}]`, "-an", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p", "-r", "30", out]);
  return out;
}

const concat = (parts, out) => {
  fs.writeFileSync(`${C}/_list.txt`, parts.map((p) => `file '${path.resolve(p).replace(/\\/g, "/")}'`).join("\n"));
  execFileSync(ffmpeg, ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", `${C}/_list.txt`, "-c", "copy", out]);
};

await renderGfx();
const want = process.argv.slice(2);
for (const s of SHOTS) {
  if (want.length && !want.includes(s.id)) continue;
  const parts = s.card
    ? [(execFileSync(ffmpeg, ["-y", "-loglevel", "error", "-loop", "1", "-t", "5", "-i", gfx.get("card"), "-vf", "fps=30,format=yuv420p,fade=in:0:15", "-c:v", "libx264", "-crf", "17", `${C}/_09-0.mp4`]), `${C}/_09-0.mp4`)]
    : s.segs.map((g, i) => segment(s, g, i));
  concat(parts, `${C}/${s.id}.mp4`); parts.forEach((p) => fs.rmSync(p));
  console.log("shot", s.id);
}
if (!want.length) {
  const all = SHOTS.map((s) => `${C}/${s.id}.mp4`);
  concat(all, "out/_joined.mp4");
  execFileSync(ffmpeg, ["-y", "-loglevel", "error", "-i", "out/_joined.mp4", "-vf", "fade=in:0:12", "-c:v", "libx264", "-crf", "18", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "out/panel-studio-walkthrough.mp4"]);
  fs.rmSync("out/_joined.mp4"); fs.rmSync(`${C}/_list.txt`, { force: true });
  console.log("built out/panel-studio-walkthrough.mp4");
}
