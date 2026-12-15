"use client";

import { useEffect, useState } from "react";
import {
  AiChip,
  Button,
  Chip,
  Dialog,
  EmptyState,
  IconButton,
  IconCheck,
  IconClose,
  IconImage,
  IconLayers,
  IconMore,
  IconPlus,
  IconRefresh,
  IconSparkle,
  IconText,
  Input,
  InspectorSection,
  LayerRow,
  MenuItem,
  PanelCard,
  Popover,
  Progress,
  SegmentedControl,
  Skeleton,
  Slider,
  Textarea,
  ThemeToggle,
  Tooltip,
  useToast,
} from "@/components/ui";
import s from "./showcase.module.css";

const swatches = ["--bg", "--surface-1", "--surface-2", "--border", "--text", "--text-muted", "--canvas", "--primary", "--ai", "--success", "--warning", "--danger"];

export default function ComponentsPage() {
  const toast = useToast();
  const [follow, setFollow] = useState(30);
  const [view, setView] = useState<"strip" | "phone">("strip");
  const [result, setResult] = useState<"greenlight" | "retest" | "pass">("retest");
  const [dialog, setDialog] = useState(false);
  const [layers, setLayers] = useState({ art: true, text: true });
  const [current, setCurrent] = useState(26);
  const [progress, setProgress] = useState(35);

  useEffect(() => {
    const t = setInterval(() => setProgress((p) => (p >= 100 ? 10 : p + 5)), 600);
    return () => clearInterval(t);
  }, []);

  const followText = follow < 34 ? "Strict" : follow < 67 ? "Balanced" : "Loose";

  return (
    <main className={s.page}>
      <header className={s.top}>
        <div>
          <h1 className={s.title}>Panel Studio components</h1>
          <p className={s.lede}>Design-system reference for M0. Purple dashed outlines appear only on AI content.</p>
        </div>
        <ThemeToggle />
      </header>

      <div className={s.grid}>
        <section className={`${s.card} ${s.wide}`}>
          <h2 className={s.cardTitle}>Tokens</h2>
          <div className={s.swatches}>
            {swatches.map((v) => (
              <div key={v} className={s.swatch}>
                <span className={s.chipSample} style={{ background: `var(${v})` }} />
                {v}
              </div>
            ))}
          </div>
        </section>

        <section className={s.card}>
          <h2 className={s.cardTitle}>Buttons</h2>
          <div className={s.row}>
            <Button variant="primary" icon={<IconCheck />}>Accept</Button>
            <Button>Edit script</Button>
            <Button variant="ghost">Cancel</Button>
          </div>
          <div className={s.row}>
            <Button variant="ai" icon={<IconSparkle />}>Render</Button>
            <Button variant="ai" icon={<IconRefresh />}>Variants</Button>
            <Button variant="danger" icon={<IconClose />}>Discard</Button>
          </div>
          <div className={s.row}>
            <Button size="sm">Small</Button>
            <Button disabled>Disabled</Button>
            <Tooltip text="Add panel" shortcut="N">
              <IconButton label="Add panel" variant="secondary">
                <IconPlus />
              </IconButton>
            </Tooltip>
            <Popover
              trigger={(p) => (
                <IconButton label="Panel options" {...p}>
                  <IconMore />
                </IconButton>
              )}
            >
              <MenuItem icon={<IconImage />}>Compare versions</MenuItem>
              <MenuItem icon={<IconText />}>Edit lettering</MenuItem>
              <MenuItem icon={<IconLayers />}>Show provenance</MenuItem>
            </Popover>
          </div>
        </section>

        <section className={s.card}>
          <h2 className={s.cardTitle}>Fields</h2>
          <Input label="Episode title" defaultValue="Margin Notes · Episode 1" />
          <Input label="Logline" placeholder="One sentence a PD can repeat" hint="Shown on the share page and the greenlight summary." />
          <Input label="Reader test name" defaultValue="" error="Give the test a name so results are easy to find." />
          <Textarea label="Dialogue" defaultValue="I ordered you tea. You looked like a tea person." />
        </section>

        <section className={s.card}>
          <h2 className={s.cardTitle}>Slider and segmented control</h2>
          <Slider label="Follow the script beat" ends={["Strict", "Loose"]} value={follow} onChange={setFollow} valueText={followText} />
          <div className={s.row}>
            <SegmentedControl
              label="Preview"
              options={[
                { value: "strip", label: "Strip" },
                { value: "phone", label: "Phone" },
              ]}
              value={view}
              onChange={setView}
            />
          </div>
          <SegmentedControl
            label="Decision"
            options={[
              { value: "greenlight", label: "Greenlight" },
              { value: "retest", label: "Revise and retest" },
              { value: "pass", label: "Pass" },
            ]}
            value={result}
            onChange={setResult}
          />
        </section>

        <section className={s.card}>
          <h2 className={s.cardTitle}>Chips</h2>
          <div className={s.row}>
            <Chip>Draft</Chip>
            <Chip tone="warning" dot>In test</Chip>
            <Chip tone="success" dot>Passed QC</Chip>
            <Chip tone="danger" dot>Needs fix</Chip>
          </div>
          <div className={s.row}>
            <AiChip />
            <AiChip>AI-assisted</AiChip>
            <AiChip>AI prototype · not final art</AiChip>
          </div>
        </section>

        <section className={s.card}>
          <h2 className={s.cardTitle}>Dialog and toast</h2>
          <div className={s.row}>
            <Button onClick={() => setDialog(true)}>Open dialog</Button>
            <Button onClick={() => toast.show({ text: "Script line saved." })}>Show toast</Button>
            <Button
              variant="ai"
              onClick={() => toast.show({ text: "Panel 26 render is ready to review.", ai: true, action: { label: "Review", onClick: () => setCurrent(26) } })}
            >
              AI toast
            </Button>
          </div>
          <Dialog
            open={dialog}
            onClose={() => setDialog(false)}
            title="Discard this version?"
            footer={
              <>
                <Button variant="ghost" onClick={() => setDialog(false)}>Keep it</Button>
                <Button variant="danger" onClick={() => setDialog(false)}>Discard</Button>
              </>
            }
          >
            Panel 26 goes back to the approved version. You can bring this one back from the version list.
          </Dialog>
        </section>

        <section className={s.card}>
          <h2 className={s.cardTitle}>Panel cards</h2>
          <div>
            <PanelCard number={24} title="Hana taps the glass" state="accepted" thumbnail="/demo/m24.jpg" current={current === 24} onSelect={() => setCurrent(24)} />
            <PanelCard number={25} title="Mira at the café door" state="creator" thumbnail="/demo/m25.jpg" current={current === 25} onSelect={() => setCurrent(25)} />
            <PanelCard number={26} title="Hana pushes out the chair" state="proposal" thumbnail="/demo/m26.jpg" current={current === 26} onSelect={() => setCurrent(26)} />
            <PanelCard number={27} title="Last page first" state="working" current={current === 27} onSelect={() => setCurrent(27)} />
            <PanelCard number={28} title="New panel" state="empty" current={current === 28} onSelect={() => setCurrent(28)} />
          </div>
        </section>

        <section className={s.card}>
          <h2 className={s.cardTitle}>Inspector and layers</h2>
          <div className={s.inspector}>
            <InspectorSection title="Script beat">
              <p className={s.muted}>Hana nudges the empty chair out with her foot. Mira stays standing.</p>
            </InspectorSection>
            <InspectorSection title="Layers">
              <div>
                <LayerRow name="Lettering" icon={<IconText />} visible={layers.text} onToggle={() => setLayers((l) => ({ ...l, text: !l.text }))} />
                <LayerRow name="Art" icon={<IconImage />} aiAssisted visible={layers.art} onToggle={() => setLayers((l) => ({ ...l, art: !l.art }))} />
              </div>
            </InspectorSection>
            <InspectorSection title="Provenance" defaultOpen={false}>
              <p className={s.muted}>GPT Image 2, masked edit of the chair, seed 26002. QC score 91.</p>
            </InspectorSection>
          </div>
        </section>

        <section className={s.card}>
          <h2 className={s.cardTitle}>AI proposal</h2>
          <div className={s.proposal}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/demo/m26.jpg" alt="Panel 26 proposal: Hana pushes the chair toward Mira" />
          </div>
          <div className={s.proposalBar}>
            <AiChip />
            <Button size="sm" variant="primary" icon={<IconCheck />}>Accept</Button>
            <Button size="sm" variant="ai">Variants</Button>
            <Button size="sm" variant="danger">Discard</Button>
          </div>
        </section>

        <section className={s.card}>
          <h2 className={s.cardTitle}>Loading</h2>
          <Skeleton ai label="Rendering panel 27" />
          <Progress ai value={progress} label="Panel 27 render" />
          <Progress value={64} label="Reader test: 16 of 25 readers" />
        </section>

        <section className={s.card}>
          <h2 className={s.cardTitle}>Empty state</h2>
          <EmptyState
            icon={<IconImage size={24} />}
            title="No readers yet"
            action={<Button variant="primary">Copy share link</Button>}
          >
            Share the link to start collecting results. Drop-off and the episode 2 answer appear here.
          </EmptyState>
        </section>

        <section className={`${s.card} ${s.wide}`}>
          <h2 className={s.cardTitle}>Type scale</h2>
          <div className={s.textSample}>
            <span style={{ fontSize: "var(--text-2xl)", fontWeight: 600 }}>24 · Greenlight summary</span>
            <span style={{ fontSize: "var(--text-xl)", fontWeight: 600 }}>18 · Margin Notes, episode 1</span>
            <span style={{ fontSize: "var(--text-lg)" }}>15 · 27 panels, 1 reader test</span>
            <span style={{ fontSize: "var(--text-md)" }}>13 · Body text in panels and sidebars</span>
            <span style={{ fontSize: "var(--text-sm)", color: "var(--text-muted)" }}>12 · Secondary labels</span>
            <span style={{ fontSize: "var(--text-xs)", fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>11 · PANEL 26 · SEED 26002</span>
          </div>
        </section>
      </div>
    </main>
  );
}
