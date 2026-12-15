"use client";

import { Button, Chip, IconRefresh, SegmentedControl, Textarea } from "@/components/ui";
import type { LetterItem, LetterKind, Panel } from "@/lib/episode";
import { canRetype, RETYPE_OPTIONS } from "@/lib/lettering";
import { HAND, LETTER_KIND } from "./format";
import s from "./editor.module.css";

type Props = {
  panel: Panel;
  selectedId: string | null;
  onSelect: (itemId: string | null) => void;
  onText: (itemId: string, text: string) => void;
  onRetype: (itemId: string, kind: LetterKind) => void;
  onReset: (itemId: string) => void;
  isEdited: (itemId: string) => boolean;
};

/** The panel's text layer as a list: pick an item to rewrite or retype it. Moving happens on the panel. */
export function LetterEditor({ panel, selectedId, onSelect, onText, onRetype, onReset, isEdited }: Props) {
  if (panel.lettering.length === 0) return <p className={s.muted}>No text in this panel. The art carries it.</p>;

  return (
    <ul className={s.letterList}>
      {panel.lettering.map((l) => {
        const open = l.id === selectedId;
        return (
          <li key={l.id} className={s.letterItem} data-open={open}>
            <button type="button" className={s.letterPick} aria-expanded={open} onClick={() => onSelect(open ? null : l.id)}>
              <span className={s.letterKind}>
                {kindLabel(l)}
                {isEdited(l.id) && <Chip tone="warning">Edited</Chip>}
              </span>
              <span className={s.letterText}>{l.t}</span>
            </button>
            {open && (
              <div className={s.letterForm}>
                <Textarea label="Text" rows={3} value={l.t} onChange={(e) => onText(l.id, e.target.value)} />
                {canRetype(l.k) ? (
                  <SegmentedControl label="Type" options={RETYPE_OPTIONS} value={l.k} onChange={(k) => onRetype(l.id, k)} />
                ) : (
                  <p className={s.muted}>
                    {l.k === "ink" ? "Handwriting stays in the character's hand, fitted to the page." : "This text belongs to the art's world, so its style is fixed."}
                  </p>
                )}
                <p className={s.muted}>Drag it on the panel to move it, or use the arrow keys (Shift for bigger steps).</p>
                {isEdited(l.id) && (
                  <div>
                    <Button size="sm" variant="ghost" icon={<IconRefresh />} onClick={() => onReset(l.id)}>
                      Back to the script&apos;s version
                    </Button>
                  </div>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function kindLabel(l: LetterItem) {
  const kind = LETTER_KIND[l.k] ?? l.k;
  return l.hand ? `${kind} · ${HAND[l.hand]}` : kind;
}
