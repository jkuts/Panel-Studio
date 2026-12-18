// Captions for Mira's intro, as SRT for Resolve (File > Import > Subtitle).
// Each line is split into cues at sentence/clause breaks (2 rows of <= 42 chars);
// cue breaks snap to real pauses in the voice where one is near, else go by character share.
// Run: node intro-captions.mjs -> intro-captions.srt
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import ffmpegPath from "ffmpeg-static";

const T = JSON.parse(fs.readFileSync("intro-timing.json", "utf8"));
const TEXT = [
  "Hi! Let me show you something.",
  "Say there's a web novel you'd love to see as a webtoon.",
  "Before anyone commits artists to a whole series, you want a pilot chapter: one episode that shows whether the story works on the page.",
  "Drawing that pilot by hand takes weeks. Panel Studio helps you build it in a fraction of the time, with AI.",
  "You stay the author. You approve the script, the characters and every panel. The AI proposes, you decide.",
  "It runs on ComfyUI, so a lot of the drawing happens on your own PC and you spend less on cloud AI and credits.",
  "And you can train a small model on your own art style, so the pilot looks like yours.",
  "It's a proof of concept: a quick way to test a webtoon before it becomes a full series. Creators can pitch with it, studios can try a look, and publishers can decide which stories to greenlight.",
  "Let me show you how it works, following me, Mira, from text to page.",
];
const ROW = 42, MAX = ROW * 2;

// Pauses in the read (midpoints), for snapping cue breaks.
const log = spawnSync(ffmpegPath, ["-hide_banner", "-i", T.voice, "-af", "silencedetect=noise=-35dB:d=0.2", "-f", "null", "-"]).stderr.toString();
const starts = [...log.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]);
const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
const pauses = starts.map((s, i) => [s, ends[i]]).filter((p) => p[1] != null);

// Split into cues: sentences first, then clauses if still too long.
function chunks(line) {
  const out = [];
  for (const sent of line.match(/[^.!?:]+[.!?:]+|[^.!?:]+$/g).map((s) => s.trim())) {
    if (sent.length <= MAX) { out.push(sent); continue; }
    let cur = "";
    for (const part of sent.split(/(?<=,)\s+|\s+(?=(?:and|so) )/)) {
      if (cur && (cur + " " + part).length > MAX) { out.push(cur); cur = part; } else cur = cur ? cur + " " + part : part;
    }
    out.push(cur);
  }
  // merge very short neighbours ("Hi!" + "Let me show you something.")
  return out.reduce((a, c) => (a.length && (a.at(-1) + " " + c).length <= ROW ? [...a.slice(0, -1), a.at(-1) + " " + c] : [...a, c]), []);
}
const wrap = (s) => {
  if (s.length <= ROW) return s;
  // break at a space near the middle; prefer after a comma, never after a small word like "a" or "the"
  const cost = (i) => Math.abs(i - s.length / 2) - (s[i - 1] === "," ? 10 : 0) +
    (/(^|\s)(a|an|the|to|of|in|on|you|your|it)$/i.test(s.slice(0, i)) ? 15 : 0);
  let best = -1;
  for (let i = 1; i < s.length; i++)
    if (s[i] === " " && i <= ROW && s.length - i - 1 <= ROW && (best < 0 || cost(i) < cost(best))) best = i;
  return s.slice(0, best) + "\n" + s.slice(best + 1);
};

const cues = [];
T.lines.forEach(([a, b], li) => {
  const parts = chunks(TEXT[li]);
  const total = parts.reduce((n, p) => n + p.length, 0);
  const inside = pauses.filter(([s, e]) => s > a + 0.3 && e < b - 0.3);
  let t = a, acc = 0;
  parts.forEach((p, i) => {
    acc += p.length;
    let end = b;
    let next = b;
    if (i < parts.length - 1) {
      const est = a + ((b - a) * acc) / total;
      const near = inside.map(([s, e]) => ({ s, e, d: Math.abs((s + e) / 2 - est) })).sort((x, y) => x.d - y.d)[0];
      if (near && near.d < 1.2) { end = near.s; next = near.e; } else { end = next = est; }
    }
    cues.push({ from: t, to: end, text: wrap(p) });
    t = next;
  });
});
// Hold each cue a little past the speech, never into the next one.
cues.forEach((c, i) => { c.to = Math.min(c.to + 0.3, i + 1 < cues.length ? cues[i + 1].from - 0.05 : c.to + 0.3); });

const ts = (x) => {
  const ms = Math.round(x * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`;
};
// Self-check: every row fits, cues are in order and don't overlap, and all the words are there.
for (const [i, c] of cues.entries()) {
  console.assert(c.text.split("\n").every((r) => r.length <= ROW) && c.text.split("\n").length <= 2, "too long: " + c.text);
  console.assert(c.to > c.from && (i === 0 || c.from >= cues[i - 1].to), "timing: " + c.text);
}
console.assert(cues.map((c) => c.text.replace(/\n/g, " ")).join(" ") === TEXT.join(" "), "words lost");

fs.writeFileSync("intro-captions.srt", cues.map((c, i) => `${i + 1}\n${ts(c.from)} --> ${ts(c.to)}\n${c.text}\n`).join("\n"));
for (const c of cues) console.log(c.from.toFixed(2).padStart(6), c.to.toFixed(2).padStart(6), (c.to - c.from).toFixed(1).padStart(4) + "s", c.text.replace(/\n/g, " / "));
