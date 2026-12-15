"use client";

import { useState } from "react";
import { SegmentedControl, Textarea } from "@/components/ui";
import s from "./episode.module.css";

const VIEWS = ["Wide", "Interior detail", "Outside"].map((v) => ({ value: v, label: v }));
const TIMES = ["Day", "Evening", "Night"].map((v) => ({ value: v, label: v }));

/** What the creator sets before asking AI for a place reference. */
// shortcut: state is local and lost on reload, nothing renders yet; persist and submit when the ComfyUI call exists.
export function ReferenceSettings({ description }: { description: string }) {
  const [text, setText] = useState(description);
  const [view, setView] = useState("Wide");
  const [time, setTime] = useState("Day");
  const [sketch, setSketch] = useState<string>();
  const [noPeople, setNoPeople] = useState(true);
  return (
    <div className={`${s.card} ${s.settings}`}>
      <div className={s.settingsCol}>
        <Textarea label="Describe the place" hint="Filled in from the script and your notes. Edit it freely." rows={4} value={text} onChange={(e) => setText(e.target.value)} />
        <div className={s.choices}>
          <span aria-hidden="true">View</span>
          <SegmentedControl label="View" options={VIEWS} value={view} onChange={setView} />
        </div>
        <div className={s.choices}>
          <span aria-hidden="true">Time</span>
          <SegmentedControl label="Time" options={TIMES} value={time} onChange={setTime} />
        </div>
      </div>
      <div className={s.settingsCol}>
        <label className={s.drop}>
          <span className={s.dropTitle}>Your layout (optional)</span>
          <span className={s.dropZone}>
            {sketch ?? "Drop a rough sketch or photo"}
            <input type="file" accept="image/*" onChange={(e) => setSketch(e.target.files?.[0]?.name)} />
          </span>
        </label>
        <p className={s.muted} style={{ margin: 0 }}>
          Your sketch sets where the walls, window and counter go.
        </p>
        <label className={s.check}>
          <input type="checkbox" checked={noPeople} onChange={(e) => setNoPeople(e.target.checked)} />
          No people in the shot
        </label>
      </div>
    </div>
  );
}
