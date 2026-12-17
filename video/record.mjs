// Records the app shots of docs/case-study/video-shot-script.md from the live demo.
// Usage: node record.mjs [shot ids...]   (no ids = all). Output: out/shots/<id>.mp4, 1920x1080, 30 fps.
import { chromium } from "playwright";
import ffmpeg from "ffmpeg-static";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const SITE = "https://panel-studio-demo.vercel.app";
const EP = SITE + "/episodes/margin-notes-ep01";
const OUT = "out/shots";
fs.mkdirSync(OUT, { recursive: true });

// A visible cursor: headless Chrome draws none.
const CURSOR = () => {
  localStorage.setItem("ps-tour", JSON.stringify({ at: "closed", step: 0 }));
  addEventListener("DOMContentLoaded", () => {
    const c = document.createElement("div");
    c.id = "rec-cursor";
    c.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M4 2l16 9-7 2-3 7z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    Object.assign(c.style, { position: "fixed", left: "0", top: "0", zIndex: 2147483647, pointerEvents: "none", transform: "translate(-200px,-200px)" });
    document.documentElement.appendChild(c);
    const pos = JSON.parse(sessionStorage.getItem("rec-pos") || "null");
    if (pos) c.style.transform = `translate(${pos[0] - 4}px,${pos[1] - 2}px)`;
    addEventListener("mousemove", (e) => { c.style.transform = `translate(${e.clientX - 4}px,${e.clientY - 2}px)`; sessionStorage.setItem("rec-pos", JSON.stringify([e.clientX, e.clientY])) }, true);
    addEventListener("mousedown", (e) => {
      const r = document.createElement("div");
      Object.assign(r.style, { position: "fixed", left: e.clientX - 14 + "px", top: e.clientY - 14 + "px", width: "28px", height: "28px", borderRadius: "50%", border: "2px solid #0D75D9", zIndex: 2147483646, pointerEvents: "none", transition: "transform .4s, opacity .4s" });
      document.documentElement.appendChild(r);
      requestAnimationFrame(() => { r.style.transform = "scale(1.8)"; r.style.opacity = "0" });
      setTimeout(() => r.remove(), 450);
    }, true);
  });
};

let mouse = [640, 360];
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

function helpers(p) {
  const wait = (ms) => p.waitForTimeout(ms);
  const moveTo = async (x, y, ms = 600) => {
    const [x0, y0] = mouse, n = Math.max(8, Math.round(ms / 16));
    for (let i = 1; i <= n; i++) { const t = ease(i / n); await p.mouse.move(x0 + (x - x0) * t, y0 + (y - y0) * t); await wait(ms / n) }
    mouse = [x, y];
  };
  const center = async (loc) => { await loc.scrollIntoViewIfNeeded(); const b = await loc.boundingBox(); if (!b) throw new Error("not visible: " + loc); return [b.x + b.width / 2, b.y + b.height / 2] };
  const hover = async (loc, ms) => moveTo(...(await center(loc)), ms);
  const click = async (loc, ms) => { await hover(loc, ms); await wait(150); await p.mouse.down(); await wait(60); await p.mouse.up(); await wait(250) };
  // Smooth scroll of the window, or of the element under (x, y).
  const scroll = (dy, ms, at) => p.evaluate(([dy, ms, at]) => new Promise((done) => {
    let el = at ? document.elementFromPoint(at[0], at[1]) : null;
    while (el && !(el.scrollHeight > el.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(el).overflowY))) el = el.parentElement;
    const target = el || document.scrollingElement, y0 = target.scrollTop, t0 = performance.now();
    const f = (now) => { const t = Math.min(1, (now - t0) / ms), e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2; target.scrollTop = y0 + dy * e; t < 1 ? requestAnimationFrame(f) : done() };
    requestAnimationFrame(f);
  }), [dy, ms, at]);
  return { wait, moveTo, hover, click, scroll };
}

// Each shot: setup (not recorded) then act (recorded).
const SHOTS = {
  "01-cold-open": {
    setup: (p) => { mouse = [1400, 820]; return p.goto(SITE + "/share/margin-notes-ep01", { waitUntil: "networkidle" }) }, // no cursor: a reader just scrolls
    act: async (p, h) => { await h.wait(800); await h.scroll(2600, 5200); await h.wait(500) },
  },
  "02-story": {
    setup: (p) => p.goto(EP + "/story", { waitUntil: "networkidle" }),
    act: async (p, h) => {
      await h.wait(1200);
      await h.hover(p.getByText("Source text", { exact: true }).first(), 700); await h.wait(1500);
      await h.moveTo(900, 420, 800); await h.wait(600);
      await h.scroll(500, 2200, [900, 420]); await h.wait(1200);
      await h.click(p.getByRole("tab", { name: "Matching" })); await h.wait(1500);
      const s = p.getByText(/She crouches by the book crate/).first();
      await h.click(s); await h.wait(2500);
      await h.click(p.getByText(/She pulls out a worn paperback/).first()); await h.wait(2500);
    },
  },
  "03-characters": {
    setup: (p) => p.goto(EP + "/characters", { waitUntil: "networkidle" }),
    act: async (p, h) => {
      await h.wait(1500);
      await h.hover(p.getByRole("img").filter({ hasNot: p.locator("x") }).nth(2), 800).catch(() => {}); await h.wait(2000);
      await h.click(p.getByRole("button", { name: "Sheet history" })); await h.wait(2500);
      await h.moveTo(470, 380, 900); await h.wait(1500); await h.moveTo(900, 380, 900); await h.wait(2500);
    },
  },
  // Cast chapter: Mira's facts (the words her sheet is drawn from), then her new sheet back in the app.
  "02a-cast-facts": {
    setup: async (p) => { await p.goto(EP + "/characters", { waitUntil: "networkidle" }); await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("ps-cast")).forEach((k) => localStorage.removeItem(k))); await p.reload({ waitUntil: "networkidle" }); await p.getByRole("button", { name: "Edit facts" }).click(); await p.waitForTimeout(800) },
    act: async (p, h) => {
      await h.wait(1200);
      await h.hover(p.locator("#fact-hair"), 900); await h.wait(1500);
      await h.hover(p.locator("#fact-outfit"), 700); await h.wait(1500);
      await h.hover(p.getByText("Lines in the script"), 900); await h.wait(2000);
    },
  },
  "02e-cast-back": {
    setup: async (p) => { await p.goto(EP + "/characters", { waitUntil: "networkidle" }); await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("ps-cast")).forEach((k) => localStorage.removeItem(k))); await p.reload({ waitUntil: "networkidle" }); await p.waitForTimeout(1200) },
    act: async (p, h) => {
      await h.wait(1200);
      await h.hover(p.getByText("AI proposal", { exact: true }).first(), 900); await h.wait(1200);
      await h.hover(p.getByAltText(/turnaround, version 3/i), 800); await h.wait(1500);
      await h.hover(p.getByAltText(/neutral, proposed/i), 700); await h.wait(500);
      await h.hover(p.getByAltText(/laughing, proposed/i), 700); await h.wait(500);
      await h.hover(p.getByAltText(/embarrassed, proposed/i), 700); await h.wait(1200);
      await h.click(p.getByRole("button", { name: "Use this sheet" }), 800); await h.wait(2000);
      await h.hover(p.getByText(/^Using version 3/), 800); await h.wait(1500);
      await h.moveTo(820, 560, 800); await h.scroll(330, 1200, [820, 500]); await h.wait(2500);
    },
  },
  "04a-render-inputs": {
    setup: async (p) => { await p.goto(EP + "/panels", { waitUntil: "networkidle" }); await p.getByRole("tab", { name: "Render" }).click(); await p.getByText("Panel 3", { exact: true }).first().click(); await p.waitForTimeout(800) },
    act: async (p, h) => {
      await h.wait(1200);
      await h.hover(p.getByText("Made from", { exact: true }).first(), 900); await h.wait(1200);
      await h.hover(p.getByText("References", { exact: true }).first(), 700); await h.wait(2000);
      await h.hover(p.getByText("Engine", { exact: true }).first(), 700); await h.wait(2500);
    },
  },
  "04c-render-back": {
    setup: async (p) => { await p.goto(EP + "/panels", { waitUntil: "networkidle" }); await p.getByRole("tab", { name: "Inspector" }).click(); await p.getByRole("button", { name: "Select panel 3" }).click(); await p.waitForTimeout(800) },
    act: async (p, h) => {
      await h.wait(1200);
      await h.click(p.getByLabel(/^Re-render, ai proposal/i)); await h.wait(2500);
      await h.hover(p.getByRole("button", { name: /^Use re-render/i }), 700); await h.wait(1500);
      await h.click(p.getByLabel(/^Render, in episode/i)); await h.wait(2000);
    },
  },
  "05a-fix-problem": {
    setup: async (p) => { await p.goto(EP + "/panels", { waitUntil: "networkidle" }); await p.getByRole("tab", { name: "Inspector" }).click(); await p.getByRole("button", { name: "Select panel 6" }).click(); await p.waitForTimeout(800) },
    act: async (p, h) => {
      await h.wait(1000);
      await h.hover(p.getByText("Quality check", { exact: true }).first(), 700); await h.wait(1500);
      await h.click(p.getByRole("button", { name: "Fix one area" })); await h.wait(1500);
      const pad = p.getByLabel(/^Repaint mask/); const b = await pad.boundingBox();
      // touch up the flagged area with the brush, then go back to it
      await h.moveTo(b.x + b.width * 0.55, b.y + b.height * 0.3, 700);
      await p.mouse.down(); await h.moveTo(b.x + b.width * 0.62, b.y + b.height * 0.5, 700); await p.mouse.up(); await h.wait(1000);
      await h.click(p.getByLabel("Reset to the area the quality check flagged")); await h.wait(1500);
      await h.hover(p.getByLabel("What to change in the marked area"), 700); await h.wait(1500);
    },
  },
  "05c-fix-back": {
    setup: async (p) => { await p.goto(EP + "/panels", { waitUntil: "networkidle" }); await p.getByRole("tab", { name: "Inspector" }).click(); await p.getByRole("button", { name: "Select panel 6" }).click(); await p.getByRole("button", { name: "Fix one area" }).click(); await p.waitForTimeout(800) },
    act: async (p, h) => {
      await h.wait(800);
      await h.click(p.getByRole("button", { name: /Repaint area/ })); await h.wait(2200);
      await h.click(p.getByRole("radio", { name: /^Fix 2/ })); await h.wait(1500);
      await h.click(p.getByRole("tab", { name: "Before" })); await h.wait(1300);
      await h.click(p.getByRole("tab", { name: "After" })); await h.wait(1500);
      await h.hover(p.getByText(/^Quality check/i).last(), 700); await h.wait(1500);
    },
  },
  "06b-looks": {
    setup: async (p) => { await p.goto(EP + "/panels", { waitUntil: "networkidle" }); await p.getByRole("tab", { name: "Render" }).click(); await p.waitForTimeout(500) },
    act: async (p, h) => {
      await h.wait(800);
      await h.click(p.getByRole("button", { name: /Compare episode styles/i })); await h.wait(1800);
      await h.moveTo(300, 420, 700); await h.wait(1000); await h.moveTo(700, 420, 700); await h.wait(1200); await h.moveTo(1050, 420, 700); await h.wait(1800);
    },
  },
  "07-lettering": {
    setup: (p) => p.goto(EP + "/lettering", { waitUntil: "networkidle" }),
    act: async (p, h) => {
      await h.wait(1200);
      await h.moveTo(560, 380, 700); await h.wait(500);
      await p.keyboard.press("t"); await h.wait(1300); await p.keyboard.press("t"); await h.wait(1300);
      await h.click(p.getByRole("button", { name: "Read as a reader" })); await h.wait(1200);
      await h.moveTo(640, 400, 500); await h.scroll(1400, 3000, [640, 400]); await h.wait(800);
    },
  },
  "08-test-decide": {
    setup: (p) => p.goto(EP + "/test", { waitUntil: "networkidle" }),
    act: async (p, h) => {
      await h.wait(1000);
      await h.click(p.getByRole("button", { name: "Copy link" })); await h.wait(1200);
      await h.click(p.getByRole("link", { name: "Go to Decide" })); await p.waitForLoadState("networkidle"); await h.wait(2200);
      await h.click(p.getByText("Revise and retest", { exact: true })); await h.wait(800);
      await h.click(p.getByRole("button", { name: "Export summary for the meeting" })); await h.wait(1000);
      await h.click(p.getByRole("tab", { name: "Handoff pack" })); await h.wait(2500);
    },
  },
};

async function record(ctx, id, shot) {
  const p = await ctx.newPage();
  await shot.setup(p);
  await p.mouse.move(...mouse);
  const cdp = await ctx.newCDPSession(p);
  const dir = path.join(OUT, id + "_frames"); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
  const frames = [];
  cdp.on("Page.screencastFrame", async (f) => {
    const file = path.join(dir, String(frames.length).padStart(5, "0") + ".jpg");
    frames.push([file, f.metadata.timestamp]); fs.writeFileSync(file, Buffer.from(f.data, "base64"));
    cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
  const t0 = Date.now() / 1000;
  try { await shot.act(p, helpers(p)) } finally {
    const t1 = Date.now() / 1000; await cdp.send("Page.stopScreencast"); await p.close();
    // Frames arrive only on change: hold each until the next one.
    const list = frames.map(([f, ts], i) => `file '${path.resolve(f).replace(/\\/g, "/")}'\nduration ${Math.max(0.001, (frames[i + 1]?.[1] ?? t1) - (i ? ts : Math.min(ts, t0))).toFixed(3)}`).join("\n") + `\nfile '${path.resolve(frames.at(-1)[0]).replace(/\\/g, "/")}'\n`;
    fs.writeFileSync(path.join(dir, "list.txt"), list);
    execFileSync(ffmpeg, ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", path.join(dir, "list.txt"), "-vf", "scale=1920:1080:flags=lanczos,fps=30,format=yuv420p", "-c:v", "libx264", "-crf", "16", "-preset", "slow", path.join(OUT, id + ".mp4")]);
    fs.rmSync(dir, { recursive: true, force: true });
    console.log(id, `${(t1 - t0).toFixed(1)} s, ${frames.length} frames`);
  }
}

const want = process.argv.slice(2);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5, acceptDownloads: true });
await ctx.addInitScript(CURSOR);
for (const [id, shot] of Object.entries(SHOTS)) {
  if (want.length && !want.some((w) => id.startsWith(w))) continue;
  try { await record(ctx, id, shot) } catch (e) { console.log(id, "FAILED:", e.message.split("\n")[0]) }
}
await b.close();
