// Mira's intro clips for Resolve: one ProRes 4444 (alpha) clip per voice line, with that line's voice.
// Mouth follows the voice's loudness, she blinks every few seconds and bobs slightly.
// Clips butt together: laid end to end on a timeline they replay the full read in sync.
// Run: node mira-clips.mjs   -> out/mira/mira-01-wave.mov ... + out/mira/preview.mp4
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import ffmpegPath from "ffmpeg-static";

const FPS = 30, W = 1120, H = 1600, PADH = 1640, BOTTOM = 24; // window bob keeps the thigh cut below frame
const T = JSON.parse(fs.readFileSync("intro-timing.json", "utf8"));
const VOICE = T.voice, SPR = "assets/mira/sprites";
const POSE = ["wave", "book", "book", "point", "present", "point", "present", "present", "wave"];
const HEIGHT = { wave: 1526, book: 1522, point: 1504, present: 1474 }; // figure height from alpha bounds
const OUT = "out/mira";
fs.mkdirSync(OUT, { recursive: true });

const run = (args, opts = {}) => {
  const r = spawnSync(ffmpegPath, ["-hide_banner", "-loglevel", "error", "-y", ...args], { maxBuffer: 1 << 30, ...opts });
  if (r.status !== 0) throw new Error(String(r.stderr));
  return r.stdout;
};

// 1. Loudness per video frame.
const SR = 48000, per = SR / FPS;
const pcm = run(["-i", VOICE, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"]);
const s = new Float32Array(pcm.buffer, pcm.byteOffset, pcm.length / 4);
const N = Math.floor(s.length / per);
const rms = Array.from({ length: N }, (_, f) => {
  let a = 0; for (let i = f * per; i < (f + 1) * per; i++) a += s[i] * s[i];
  return Math.sqrt(a / per);
});
const ref = [...rms].sort((a, b) => a - b)[Math.floor(N * 0.95)];

// 2. Mouth: open above the threshold (with hysteresis), each state held at least 2 frames,
//    and closed for a frame after 5 open ones so long vowels still read as talking.
const open = new Array(N).fill(false);
let st = false, held = 0;
for (let f = 0; f < N; f++) {
  const want = st ? rms[f] > ref * 0.12 : rms[f] > ref * 0.2;
  if (want !== st && held >= 2) { st = want; held = 0; }
  else if (st && held >= 5) { st = false; held = 0; }
  open[f] = st; held++;
}

// 3. Blinks: 4 frames every 2.4–4.2 s (seeded, so re-runs match).
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const blink = new Array(N).fill(false);
for (let f = Math.round(FPS * 1.2); f < N; f += Math.round(FPS * (2.4 + 1.8 * rnd())))
  for (let k = 0; k < 4 && f + k < N; k++) blink[f + k] = true;

// 4. Clip bounds: midpoints of the pauses, on whole frames.
const L = T.lines;
const b = [0, ...L.slice(1).map((l, i) => Math.round(((L[i][1] + l[0]) / 2) * FPS)), N];

const lists = [];
for (let i = 0; i < L.length; i++) {
  const pose = POSE[i], name = `mira-${String(i + 1).padStart(2, "0")}-${pose}`;
  // runs of the same sprite -> concat list
  const runs = [];
  for (let f = b[i]; f < b[i + 1]; f++) {
    const spr = blink[f] ? "eyes" : open[f] ? "mouth" : "base";
    if (runs.length && runs.at(-1).spr === spr) runs.at(-1).n++; else runs.push({ spr, n: 1 });
  }
  const file = (spr) => `file '${process.cwd().replace(/\\/g, "/")}/${SPR}/${pose}-${spr}.png'`;
  const list = runs.map((r) => `${file(r.spr)}\nduration ${(r.n / FPS).toFixed(6)}`).join("\n") + `\n${file(runs.at(-1).spr)}\n`;
  const lf = `${OUT}/${name}.txt`;
  fs.writeFileSync(lf, list);
  const k = 1526 / HEIGHT[pose], t0 = (b[i] / FPS).toFixed(4), dur = ((b[i + 1] - b[i]) / FPS).toFixed(4);
  run([
    "-f", "concat", "-safe", "0", "-i", lf,
    "-ss", t0, "-t", dur, "-i", VOICE,
    "-filter_complex",
    `[0:v]fps=${FPS},format=rgba,scale=trunc(iw*${k}/2)*2:-2:flags=lanczos,` +
      `pad=${W}:${PADH}:(ow-iw)/2:oh-ih-${BOTTOM}:color=black@0,` +
      `crop=${W}:${H}:0:'12+4*sin(2*PI*(t+${t0})/3.4)',format=yuva444p10le[v]`,
    "-map", "[v]", "-map", "1:a", "-t", dur, "-r", String(FPS),
    "-c:v", "prores_ks", "-profile:v", "4444", "-alpha_bits", "16", "-vendor", "apl0",
    "-c:a", "pcm_s16le", "-ar", "48000", `${OUT}/${name}.mov`,
  ]);
  lists.push(`${OUT}/${name}.mov`);
  console.log(name, dur + "s", `mouth open ${Math.round((100 * open.slice(b[i], b[i + 1]).filter(Boolean).length) / (b[i + 1] - b[i]))}%`);
}

// Self-check: clips cover the read exactly.
console.assert(b.at(-1) - b[0] === N, "clip frames must add up to the read");

// 5. Preview for checking: all clips in a row over grey, 540 px tall, with the voice.
fs.writeFileSync(`${OUT}/all.txt`, lists.map((f) => `file '${process.cwd().replace(/\\/g, "/")}/${f}'`).join("\n"));
run([
  "-f", "concat", "-safe", "0", "-i", `${OUT}/all.txt`,
  "-f", "lavfi", "-i", `color=0xdfe3e8:s=960x540:r=${FPS}`,
  "-filter_complex", "[0:v]scale=-2:540[m];[1:v][m]overlay=(W-w)/2-220:0:shortest=1,format=yuv420p[v]",
  "-map", "[v]", "-map", "0:a", "-c:v", "libx264", "-crf", "20", "-c:a", "aac", `${OUT}/preview.mp4`,
]);
console.log("done", N, "frames");
