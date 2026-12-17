// Records the primary monitor (1920x1080) until out/STOP exists. Also logs GPU use once a second.
// Usage: node rec-screen.mjs <name>   ->  out/comfy/<name>.mp4 and out/comfy/<name>-gpu.csv
import ffmpeg from "ffmpeg-static";
import { spawn } from "node:child_process";
import fs from "node:fs";

const name = process.argv[2];
if (!name) throw new Error("usage: node rec-screen.mjs <name>");
fs.mkdirSync("out/comfy", { recursive: true });
fs.rmSync("out/STOP", { force: true });

const rec = spawn(ffmpeg, ["-y", "-loglevel", "error", "-f", "gdigrab", "-framerate", "30", "-draw_mouse", "1", "-offset_x", "0", "-offset_y", "0", "-video_size", "1920x1080", "-i", "desktop",
  "-c:v", "libx264", "-preset", "ultrafast", "-crf", "16", "-pix_fmt", "yuv420p", `out/comfy/${name}.mp4`], { stdio: ["pipe", "inherit", "inherit"] });
const gpu = spawn("nvidia-smi", ["--query-gpu=timestamp,utilization.gpu,memory.used", "--format=csv,noheader", "-l", "1"], { stdio: ["ignore", fs.openSync(`out/comfy/${name}-gpu.csv`, "w"), "ignore"] });
const t0 = Date.now();
console.log("recording", name, new Date(t0).toISOString());

const stop = setInterval(() => {
  if (!fs.existsSync("out/STOP")) return;
  clearInterval(stop); fs.rmSync("out/STOP", { force: true });
  gpu.kill(); rec.stdin.write("q");
}, 300);
rec.on("exit", (code) => console.log("stopped", name, ((Date.now() - t0) / 1000).toFixed(1) + " s", "exit", code));
