"use client";

import Image from "next/image";
import { useState } from "react";
import { Button, Dialog, IconCheck, SegmentedControl } from "@/components/ui";
import type { Panel, PanelVersion } from "@/lib/episode";
import s from "./compare.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  panel: Panel;
  /** The version in the episode now. */
  current: PanelVersion;
  /** The version being considered. */
  other: PanelVersion;
  onAccept: () => void;
};

/** Before/after comparison: drag a wipe across the panel, or view side by side. */
export function CompareDialog({ open, onClose, panel, current, other, onAccept }: Props) {
  const [mode, setMode] = useState<"wipe" | "side">("wipe");
  const [pos, setPos] = useState(50);
  const ratio = panel.size.width / panel.size.height;
  const frame = { aspectRatio: `${panel.size.width} / ${panel.size.height}`, width: `min(100%, calc(56vh * ${ratio}))` };
  const sizes = "(max-width: 1100px) 90vw, 1000px";

  return (
    <Dialog
      open={open}
      onClose={onClose}
      wide
      title={`Panel ${panel.number}: ${current.label} vs ${other.label}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="primary"
            icon={<IconCheck />}
            onClick={() => {
              onAccept();
              onClose();
            }}
          >
            Use {other.label} in the episode
          </Button>
        </>
      }
    >
      <div className={s.toolbar}>
        <SegmentedControl
          label="Comparison view"
          options={[
            { value: "wipe", label: "Wipe" },
            { value: "side", label: "Side by side" },
          ]}
          value={mode}
          onChange={setMode}
        />
        <span className={s.legend}>
          <b>Left:</b> {current.label} (in episode) · <b>Right:</b> {other.label}
        </span>
      </div>

      {mode === "wipe" ? (
        <>
          <div className={s.wipe} style={frame}>
            <Image src={current.image} alt={`${current.label}, in the episode now`} fill sizes={sizes} />
            <div className={s.over} style={{ clipPath: `inset(0 0 0 ${pos}%)` }}>
              <Image src={other.image} alt={other.label} fill sizes={sizes} />
            </div>
            <div className={s.divider} style={{ left: `${pos}%` }} aria-hidden="true" />
          </div>
          <label className={s.range}>
            <span>{current.label}</span>
            <input
              type="range"
              min={0}
              max={100}
              value={pos}
              onChange={(e) => setPos(Number(e.target.value))}
              aria-label={`Wipe between ${current.label} and ${other.label}`}
              aria-valuetext={`${100 - pos}% ${other.label} showing`}
            />
            <span>{other.label}</span>
          </label>
        </>
      ) : (
        <div className={s.side}>
          {[current, other].map((v) => (
            <figure key={v.id} className={s.fig}>
              <div className={s.sideFrame} style={{ aspectRatio: `${panel.size.width} / ${panel.size.height}` }}>
                <Image src={v.image} alt={v.label} fill sizes="(max-width: 1100px) 45vw, 520px" />
              </div>
              <figcaption>
                <b>{v.label}</b>
                {v === current ? " · in episode" : ""}
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {other.verdict && (
        <p className={s.verdict}>
          <b>Review of {other.label}:</b> {other.verdict}
        </p>
      )}
    </Dialog>
  );
}
