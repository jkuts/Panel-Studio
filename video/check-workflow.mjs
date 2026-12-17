// Loads a workflow into the ComfyUI front end (without queueing) and screenshots it.
// node check-workflow.mjs <workflow.json> <out.png>
import { chromium } from "playwright";
import fs from "node:fs";
const [file, png] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.goto("http://127.0.0.1:8188", { waitUntil: "networkidle" });
await page.waitForFunction(() => window.app?.graph, null, { timeout: 60000 });
const missing = await page.evaluate(async (wf) => {
  await window.app.loadGraphData(wf);
  return wf.nodes.filter((n) => !window.LiteGraph.registered_node_types[n.type]).map((n) => n.type);
}, JSON.parse(fs.readFileSync(file, "utf8")));
await page.evaluate(() => window.app.extensionManager?.command?.execute("Comfy.Canvas.FitView")).catch(() => {});
await page.waitForTimeout(1500);
await page.screenshot({ path: png });
console.log(missing.length ? `Missing node types: ${missing.join(", ")}` : "All node types found");
await browser.close();
