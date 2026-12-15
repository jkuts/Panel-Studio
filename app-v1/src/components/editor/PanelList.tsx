"use client";

import { Chip, PanelCard } from "@/components/ui";
import { currentVersion, type Episode } from "@/lib/episode";
import { shortBeat } from "./format";
import s from "./editor.module.css";

type Props = { episode: Episode; selectedId: string; onSelect: (id: string) => void; changeLabel: (panelId: string) => string | null };

export function PanelList({ episode, selectedId, onSelect, changeLabel }: Props) {
  const byId = new Map(episode.panels.map((p) => [p.id, p]));
  return (
    <nav className={s.list} aria-label="Panels">
      <div className={s.columnHead}>
        Panels <span className={s.columnMeta}>{episode.panels.length}</span>
      </div>
      {episode.scenes.map((scene) => (
        <div key={scene.id} className={s.sceneGroup}>
          <div className={s.sceneLabel} id={`scene-${scene.id}`}>
            {scene.number}. {scene.title}
          </div>
          <ul className={s.listItems} aria-labelledby={`scene-${scene.id}`}>
            {scene.panelIds.map((id) => {
              const p = byId.get(id)!;
              const cur = currentVersion(p);
              return (
                <li key={p.id}>
                  <PanelCard
                    number={p.number}
                    title={shortBeat(p.script.action)}
                    state={cur.origin === "ai" ? "accepted" : "creator"}
                    thumbnail={cur.image}
                    current={p.id === selectedId}
                    onSelect={() => onSelect(p.id)}
                    badge={
                      changeLabel(p.id) ? (
                        <Chip tone="warning" dot>
                          {changeLabel(p.id)}
                        </Chip>
                      ) : p.qc ? (
                        <Chip tone="success" dot>
                          Fixed · QC {p.qc.score}
                        </Chip>
                      ) : (
                        false
                      )
                    }
                  />
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
