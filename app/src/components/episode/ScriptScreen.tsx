"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button, Chip, Input, Textarea, useToast } from "@/components/ui";
import { currentVersion, type Episode, type Panel, type PanelScript } from "@/lib/episode";
import { useEpisodeEdits } from "@/lib/edits";
import { EpisodeHeader } from "./EpisodeHeader";
import s from "./episode.module.css";

const SOURCE_KIND = { "original-pitch": "Original pitch", "web-novel-adaptation": "Web novel adaptation", "contest-entry": "Contest entry" } as const;

const FIELDS: { key: keyof PanelScript; label: string; wide?: boolean; long?: boolean }[] = [
  { key: "shot", label: "Shot" },
  { key: "inIt", label: "In the panel" },
  { key: "action", label: "What happens", wide: true, long: true },
  { key: "expression", label: "Expression" },
  { key: "text", label: "Text (lettering)", wide: true, long: true },
];

/** The script: the story's source beside its panel breakdown. Every line can be edited. */
export function ScriptScreen({ episode: base }: { episode: Episode }) {
  const store = useEpisodeEdits(base);
  const { episode } = store;
  const toast = useToast();
  const [editing, setEditing] = useState<string | null>(null);
  const editedCount = episode.panels.filter((p) => store.scriptChanged(p.id)).length;
  const dialogue = episode.panels.filter((p) => p.script.text && p.script.text !== "—").length;
  const byId = new Map(episode.panels.map((p) => [p.id, p]));

  function save(panelId: string, patch: Partial<PanelScript>, number: number) {
    const before = store.edits;
    store.editScript(panelId, patch);
    setEditing(null);
    toast.show({ text: `Panel ${number} script saved.`, action: { label: "Undo", onClick: () => store.set(before) } });
  }

  function reset(panelId: string, number: number) {
    const before = store.edits;
    store.resetScript(panelId);
    toast.show({ text: `Panel ${number} back to the original script.`, action: { label: "Undo", onClick: () => store.set(before) } });
  }

  return (
    <div className={s.page}>
      <EpisodeHeader episode={episode} active="script">
        {editedCount > 0 && (
          <Chip tone="warning" dot>
            {editedCount} line{editedCount === 1 ? "" : "s"} edited · saved in this browser
          </Chip>
        )}
      </EpisodeHeader>
      <main className={s.main}>
        <div className={s.pageHead}>
          <div>
            <h1 className={s.pageTitle}>Script</h1>
            <p className={s.pageLede}>The panel breakdown the pilot was drawn from. Edit any line; the art isn&apos;t redrawn, and the panel is flagged so you know its art came from the earlier wording.</p>
          </div>
        </div>

        <div className={s.scriptLayout}>
          <aside className={`${s.card} ${s.source}`} aria-label="Source">
            <div>
              <p className={s.eyebrow}>Source</p>
              <Chip>{SOURCE_KIND[episode.source.kind]}</Chip>
            </div>
            <div>
              <p className={s.eyebrow}>Logline</p>
              <p>{episode.logline}</p>
            </div>
            <div className={s.stats}>
              <span className={s.stat}>
                <strong>{episode.scenes.length}</strong> scenes
              </span>
              <span className={s.stat}>
                <strong>{episode.panels.length}</strong> panels
              </span>
              <span className={s.stat}>
                <strong>{dialogue}</strong> with text
              </span>
            </div>
            <div>
              <p className={s.eyebrow}>Cast</p>
              <ul className={s.sourceList}>
                {episode.cast.map((c) => (
                  <li key={c.id}>
                    <Link href={`/episodes/${episode.id}/characters/${c.id}`}>{c.name}</Link>
                    <span className={s.muted}> · {c.summary}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className={s.eyebrow}>Scenes</p>
              <ol className={s.sourceList}>
                {episode.scenes.map((sc) => (
                  <li key={sc.id}>
                    <a href={`#scene-${sc.id}`}>
                      {sc.number}. {sc.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </aside>

          <div>
            {episode.scenes.map((sc) => (
              <section key={sc.id} id={`scene-${sc.id}`} className={s.scene} aria-labelledby={`scene-h-${sc.id}`}>
                <h2 id={`scene-h-${sc.id}`} className={s.sceneTitle}>
                  Scene {sc.number}: {sc.title}
                </h2>
                <ol className={s.rows}>
                  {sc.panelIds.map((pid) => {
                    const p = byId.get(pid)!;
                    return (
                      <ScriptRow
                        key={p.id}
                        episodeId={episode.id}
                        panel={p}
                        edited={store.scriptChanged(p.id)}
                        editing={editing === p.id}
                        onEdit={() => setEditing(p.id)}
                        onCancel={() => setEditing(null)}
                        onSave={(patch) => save(p.id, patch, p.number)}
                        onReset={() => reset(p.id, p.number)}
                      />
                    );
                  })}
                </ol>
              </section>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

type RowProps = {
  episodeId: string;
  panel: Panel;
  edited: boolean;
  editing: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: (patch: Partial<PanelScript>) => void;
  onReset: () => void;
};

function ScriptRow({ episodeId, panel, edited, editing, onEdit, onCancel, onSave, onReset }: RowProps) {
  const cur = currentVersion(panel);
  return (
    <li id={`row-${panel.id}`} className={`${s.card} ${s.row}`} data-editing={editing}>
      <span className={s.rowNum}>{String(panel.number).padStart(2, "0")}</span>
      <Link href={`/episodes/${episodeId}?panel=${panel.id}`} className={s.rowThumb} aria-label={`Open panel ${panel.number} in the pilot`}>
        <Image src={cur.image} alt="" fill sizes="96px" />
      </Link>
      <div className={s.rowBody}>
        <div className={s.rowHead}>
          <span className={s.rowShot}>{panel.script.shot}</span>
          {edited && <Chip tone="warning">Edited after the art was made</Chip>}
          {!editing && (
            <span className={s.rowActions}>
              {edited && (
                <Button size="sm" variant="ghost" onClick={onReset}>
                  Revert
                </Button>
              )}
              <Button size="sm" variant="ghost" onClick={onEdit} aria-label={`Edit panel ${panel.number} script`}>
                Edit
              </Button>
            </span>
          )}
        </div>
        {editing ? (
          <ScriptForm panel={panel} onCancel={onCancel} onSave={onSave} />
        ) : (
          <dl className={s.fields}>
            <dt>In the panel</dt>
            <dd>{panel.script.inIt}</dd>
            <dt>What happens</dt>
            <dd>{panel.script.action}</dd>
            <dt>Expression</dt>
            <dd>{panel.script.expression}</dd>
            <dt>Text</dt>
            <dd className={s.mono}>{panel.script.text}</dd>
          </dl>
        )}
      </div>
    </li>
  );
}

/** Mounted only while editing, so the draft starts from the current script each time. */
function ScriptForm({ panel, onCancel, onSave }: { panel: Panel; onCancel: () => void; onSave: (patch: Partial<PanelScript>) => void }) {
  const [draft, setDraft] = useState<PanelScript>(panel.script);
  const dirty = FIELDS.some((f) => draft[f.key] !== panel.script[f.key]);
  return (
    <form
      className={s.form}
      onSubmit={(e) => {
        e.preventDefault();
        onSave(draft);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") onCancel();
      }}
    >
      {FIELDS.map((f) => {
        const props = {
          label: f.label,
          value: draft[f.key],
          onChange: (e: { target: { value: string } }) => setDraft({ ...draft, [f.key]: e.target.value }),
        };
        return (
          <div key={f.key} className={f.wide ? s.formWide : undefined}>
            {f.long ? <Textarea rows={3} {...props} autoFocus={f.key === "action"} /> : <Input {...props} />}
          </div>
        );
      })}
      <div className={s.formActions}>
        <Button type="submit" size="sm" variant="primary" disabled={!dirty}>
          Save
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <p className={s.formNote}>Saving doesn&apos;t redraw the art.</p>
      </div>
    </form>
  );
}
