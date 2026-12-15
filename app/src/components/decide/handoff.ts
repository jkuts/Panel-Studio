// The handoff pack's text files, built from plain data so it can be checked without a browser.
import type { LetterItem } from "@/lib/episode"

export const MARK = "AI prototype · not final art"

export type Verdict = "greenlight" | "revise" | "pass"
export type Decision = { verdict: Verdict; note: string; decidedAt: string; onExampleData: boolean }
export const VERDICTS: { value: Verdict; label: string; hint: string }[] = [
  { value: "greenlight", label: "Greenlight", hint: "Staff a team and start production." },
  { value: "revise", label: "Revise and retest", hint: "Fix what readers stumbled on, then test again." },
  { value: "pass", label: "Pass", hint: "Don't take this one forward." },
]

export type HandoffVersion = { id: string; label: string; kind: "render" | "fix"; image: string; made: string }
export type HandoffPanel = {
  id: string
  number: number
  scene: string
  shot: string
  inIt: string
  action: string
  expression: string
  text: string
  currentVersionId: string
  versions: HandoffVersion[]
  items: LetterItem[]
}
export type HandoffSheet = { name: string; image: string; made: string; expressions: { name: string; image: string }[]; expressionsNote: string }
export type HandoffData = { title: string; panels: HandoffPanel[]; sheets: HandoffSheet[]; exampleLabel: string | null }

export const pad = (n: number) => String(n).padStart(2, "0")
const fileSafe = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

/** The panel version the creator currently uses (browser choice first, then the episode's). */
export const chosen = (p: HandoffPanel, picks: Record<string, string> | undefined) =>
  p.versions.find((v) => v.id === picks?.[p.id]) ?? p.versions.find((v) => v.id === p.currentVersionId) ?? p.versions[0]

export type Part = "sheets" | "panels" | "script" | "lettering"

/** Every file of the pack: text files with their content, images with the URL to fetch. */
export function manifest(d: HandoffData, parts: Part[], picks: Record<string, string> | undefined, letters: Record<string, LetterItem[]>) {
  const head = `${d.title} · ${MARK}`
  const text: Record<string, string> = {}
  const images: { path: string; url: string }[] = []

  text["README.md"] = [
    `# ${head}`,
    "",
    "Handoff pack from Panel Studio. Everything here is a prototype for judging whether the story reads as a webtoon; the published webtoon is drawn by artists.",
    "",
    `Every image is stamped "${MARK}" along its bottom edge; the Markdown files say so in their title and lettering.json in its "note" field.`,
  ].join("\n")

  if (parts.includes("sheets"))
    for (const s of d.sheets) {
      const dir = `characters/${fileSafe(s.name)}`
      images.push({ path: `${dir}/turnaround.jpg`, url: s.image })
      for (const e of s.expressions) images.push({ path: `${dir}/${fileSafe(e.name)}.jpg`, url: e.image })
    }
  if (parts.includes("panels"))
    for (const p of d.panels) images.push({ path: `panels/panel-${pad(p.number)}.jpg`, url: chosen(p, picks).image })
  if (parts.includes("script"))
    text["script.md"] = [`# ${head}`, "", ...d.panels.flatMap((p, i) => [
      ...(i === 0 || d.panels[i - 1].scene !== p.scene ? [`## ${p.scene}`, ""] : []),
      `### Panel ${p.number}`,
      `- Shot: ${p.shot}`,
      `- In it: ${p.inIt}`,
      `- Action: ${p.action}`,
      `- Expression: ${p.expression}`,
      `- Text: ${p.text || "none"}`,
      "",
    ])].join("\n")
  if (parts.includes("lettering"))
    text["lettering.json"] = JSON.stringify(
      { note: head, units: "x, y, w in % of the panel", panels: d.panels.map((p) => ({ panel: p.number, items: letters[p.id] ?? p.items })) },
      null,
      2,
    )

  // Always included.
  text["provenance.md"] = [
    `# ${head}`,
    "",
    "What made each file. Every AI output here was approved by the creator, who also chose which version of each panel to use.",
    "",
    "## Characters",
    ...d.sheets.flatMap((s) => [`- ${s.name}, turnaround: ${s.made}`, ...(s.expressions.length ? [`- ${s.name}, ${s.expressions.length} expressions: ${s.expressionsNote}`] : [])]),
    "",
    "## Panels",
    ...d.panels.map((p) => {
      const v = chosen(p, picks)
      const edited = letters[p.id] ? " Lettering edited by the creator." : ""
      return `- Panel ${p.number} (${v.label}${v.kind === "fix" ? ", repaired" : ""}): ${v.made}.${edited}`
    }),
  ].join("\n")

  return { text, images }
}

// Self-check: node --experimental-strip-types src/components/decide/handoff.ts
if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("handoff.ts")) {
  const v = (id: string, kind: "render" | "fix"): HandoffVersion => ({ id, label: id, kind, image: `/${id}.jpg`, made: `made ${id}` })
  const panel: HandoffPanel = { id: "p01", number: 1, scene: "Scene 1", shot: "Wide", inIt: "Mira", action: "Reads", expression: "Calm", text: "", currentVersionId: "a", versions: [v("a", "render"), v("b", "fix")], items: [] }
  const d: HandoffData = { title: "T", panels: [panel], sheets: [{ name: "Mira Lee", image: "/m.jpg", made: "GPT", expressions: [{ name: "Happy", image: "/h.jpg" }], expressionsNote: "Early set" }], exampleLabel: "Example data." }
  const m = manifest(d, ["sheets", "panels", "lettering"], { p01: "b" }, { p01: [] })
  const assert = (ok: boolean, msg: string) => { if (!ok) throw new Error(msg) }
  assert(m.images.map((i) => i.path).join() === "characters/mira-lee/turnaround.jpg,characters/mira-lee/happy.jpg,panels/panel-01.jpg", "image paths")
  assert(m.images[2].url === "/b.jpg", "uses the browser's version")
  assert(m.text["provenance.md"].includes("Panel 1 (b, repaired): made b. Lettering edited"), "provenance follows the exported version")
  assert(!("script.md" in m.text) && "README.md" in m.text && m.text["provenance.md"].includes("2 expressions") === false && m.text["provenance.md"].includes("1 expressions: Early set"), "parts and expressions")
  console.log("handoff self-check ok")
}
