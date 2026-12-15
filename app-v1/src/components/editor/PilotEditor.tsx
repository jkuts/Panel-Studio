"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Button,
  Chip,
  Dialog,
  SegmentedControl,
  useToast,
} from "@/components/ui";
import { PhoneFrame } from "@/components/reader/PhoneFrame";
import { ReaderPage } from "@/components/reader/ReaderPage";
import { EpisodeHeader } from "@/components/episode/EpisodeHeader";
import { currentVersion, type Episode, type LetterKind } from "@/lib/episode";
import { movedItem } from "@/lib/lettering";
import { useEpisodeEdits } from "@/lib/edits";
import { LETTER_KIND } from "./format";
import { Inspector } from "./Inspector";
import { PanelList } from "./PanelList";
import { Strip } from "./Strip";
import s from "./editor.module.css";

const statusLabel = {
  draft: "Draft",
  "in-test": "In reader test",
  decided: "Decided",
} as const;

/** The pilot editor: panel list | episode strip | inspector for the selected panel. */
export function PilotEditor({ episode: base }: { episode: Episode }) {
  const store = useEpisodeEdits(base);
  const { episode } = store;
  const toast = useToast();
  // ?panel=p05 opens a panel directly (links from the script and character screens).
  const linked = useSearchParams().get("panel");
  const [selectedId, setSelectedId] = useState(() =>
    episode.panels.some((p) => p.id === linked)
      ? linked!
      : episode.panels[0].id,
  );
  const [showIssues, setShowIssues] = useState(true);
  const [confirmReset, setConfirmReset] = useState(false);
  const [showText, setShowText] = useState(true);
  const [view, setView] = useState<"strip" | "phone">("strip");
  const [letterId, setLetterId] = useState<string | null>(null);
  const inspectorRef = useRef<HTMLDivElement>(null);
  const panel =
    episode.panels.find((p) => p.id === selectedId) ?? episode.panels[0];
  const basePanel = base.panels.find((p) => p.id === panel.id)!;

  const select = useCallback(
    (id: string, scroll: "strip" | "list" | "both" = "both") => {
      setSelectedId(id);
      setLetterId(null);
      requestAnimationFrame(() => {
        if (scroll !== "list") {
          document
            .getElementById(`strip-${id}`)
            ?.scrollIntoView({ block: "center" });
          document
            .getElementById(`reader-${id}`)
            ?.scrollIntoView({ block: "start" });
        }
        if (scroll !== "strip")
          document
            .querySelector(`nav [aria-current="true"]`)
            ?.scrollIntoView({ block: "nearest" });
        inspectorRef.current?.querySelector("aside")?.scrollTo({ top: 0 });
      });
    },
    [],
  );

  const step = useCallback(
    (dir: 1 | -1) => {
      const i = episode.panels.findIndex((p) => p.id === selectedId);
      const next = episode.panels[i + dir];
      if (next) select(next.id);
    },
    [episode.panels, selectedId, select],
  );

  const letter = letterId
    ? panel.lettering.find((l) => l.id === letterId)
    : undefined;
  const moveLetter = useCallback(
    (panelId: string, itemId: string, dx: number, dy: number) => {
      const p = episode.panels.find((x) => x.id === panelId);
      const it = p?.lettering.find((l) => l.id === itemId);
      if (!p || !it) return;
      store.editLetter(
        panelId,
        itemId,
        movedItem(it, dx, dy, p.size.width, p.size.height),
      );
    },
    [episode.panels, store],
  );

  // Arriving from a ?panel= link: bring that panel into view once.
  useEffect(() => {
    if (!linked) return;
    const id = requestAnimationFrame(() => {
      document
        .getElementById(`strip-${linked}`)
        ?.scrollIntoView({ block: "center", behavior: "instant" });
      document
        .querySelector(`nav [aria-current="true"]`)
        ?.scrollIntoView({ block: "center", behavior: "instant" });
    });
    return () => cancelAnimationFrame(id);
  }, [linked]);

  // J / K move between panels; arrows nudge the picked text; T toggles the text layer; Esc lets go (not while typing).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target instanceof Element ? e.target : null;
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        t?.closest("input, textarea, select, dialog, [contenteditable='true']")
      )
        return;
      const arrows: Record<string, [number, number]> = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
      };
      if (letter && arrows[e.key] && !t?.closest("[role='radiogroup']")) {
        e.preventDefault();
        const step = e.shiftKey ? 2 : 0.5;
        moveLetter(
          panel.id,
          letter.id,
          arrows[e.key][0] * step,
          arrows[e.key][1] * step,
        );
      } else if (e.key === "Escape" && letter) {
        setLetterId(null);
      } else if (e.key === "t" || e.key === "T") {
        e.preventDefault();
        setShowText((v) => !v);
      } else if (e.key === "j" || e.key === "J") {
        e.preventDefault();
        step(1);
      } else if (e.key === "k" || e.key === "K") {
        e.preventDefault();
        step(-1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, letter, moveLetter, panel.id]);

  /** Applies a change and offers one-step undo. */
  function change(apply: () => void, message: string) {
    const before = store.edits;
    apply();
    toast.show({
      text: message,
      action: { label: "Undo", onClick: () => store.set(before) },
    });
  }

  const label = (versionId: string) =>
    panel.versions.find((v) => v.id === versionId)?.label ?? versionId;
  const kindName = (k: LetterKind) => (LETTER_KIND[k] ?? k).toLowerCase();
  const changeLabel = (panelId: string) => {
    if (store.versionChanged(panelId)) {
      const p = episode.panels.find((x) => x.id === panelId)!;
      return `Changed · ${currentVersion(p).label}`;
    }
    if (store.textChanged(panelId)) return "Text edited";
    return store.scriptChanged(panelId) ? "Script edited" : null;
  };

  return (
    <div className={s.shell}>
      <div className={s.top}>
        <EpisodeHeader episode={episode} active="pilot">
          <Chip>{statusLabel[episode.status]}</Chip>
          {store.hasEdits && (
            <>
              <Chip tone="warning" dot>
                {store.changedCount} panel{store.changedCount === 1 ? "" : "s"}{" "}
                changed · saved in this browser
              </Chip>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setConfirmReset(true)}
              >
                Reset
              </Button>
            </>
          )}
          <SegmentedControl
            label="View"
            options={[
              { value: "strip", label: "Strip" },
              { value: "phone", label: "Phone" },
            ]}
            value={view}
            onChange={(v) => {
              setView(v);
              requestAnimationFrame(() => {
                const id = `${v === "phone" ? "reader" : "strip"}-${panel.id}`;
                document
                  .getElementById(id)
                  ?.scrollIntoView({
                    block: v === "phone" ? "start" : "center",
                    behavior: "instant",
                  });
              });
            }}
          />
          <label className={s.check}>
            <input
              type="checkbox"
              aria-keyshortcuts="T"
              checked={showText}
              onChange={(e) => setShowText(e.target.checked)}
            />{" "}
            Text layer
          </label>
        </EpisodeHeader>
      </div>

      <PanelList
        episode={episode}
        selectedId={panel.id}
        onSelect={(id) => select(id, "strip")}
        changeLabel={changeLabel}
      />
      {view === "phone" ? (
        <PhoneFrame label="Phone preview">
          <ReaderPage
            episode={episode}
            selectedId={panel.id}
            onSelect={(id) => select(id, "list")}
            showText={showText}
          />
        </PhoneFrame>
      ) : (
        <Strip
          episode={episode}
          selectedId={panel.id}
          onSelect={(id) => select(id, "list")}
          showIssues={showIssues}
          showText={showText}
          selectedLetterId={letterId}
          onSelectLetter={(panelId, itemId) => {
            if (panelId === panel.id) setLetterId(itemId);
          }}
          onMoveLetter={(panelId, itemId, dx, dy) =>
            change(() => moveLetter(panelId, itemId, dx, dy), "Text moved.")
          }
        />
      )}
      <div ref={inspectorRef} style={{ display: "contents" }}>
        <Inspector
          key={panel.id}
          episode={episode}
          panel={panel}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
          showIssues={showIssues}
          onShowIssues={setShowIssues}
          approvedId={basePanel.currentVersionId}
          discarded={store.discardedOf(panel.id)}
          onAccept={(v) =>
            change(
              () => store.accept(panel.id, v),
              `Panel ${panel.number} now uses ${label(v)}.`,
            )
          }
          onDiscard={(v) =>
            change(
              () => store.discard(panel.id, v),
              `${label(v)} discarded from panel ${panel.number}.`,
            )
          }
          onRestore={(v) =>
            change(
              () => store.restore(panel.id, v),
              `${label(v)} restored to panel ${panel.number}.`,
            )
          }
          selectedLetterId={letterId}
          onSelectLetter={setLetterId}
          onLetterText={(itemId, text) =>
            store.editLetter(panel.id, itemId, { t: text })
          }
          onRetypeLetter={(itemId, k) =>
            change(
              () => store.editLetter(panel.id, itemId, { k }),
              `Now a ${kindName(k)}.`,
            )
          }
          onResetLetter={(itemId) =>
            change(
              () => store.resetLetter(panel.id, itemId),
              "Text back to the script's version.",
            )
          }
          isLetterEdited={(itemId) => store.letterChanged(panel.id, itemId)}
          scriptEdited={store.scriptChanged(panel.id)}
        />
      </div>

      <Dialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset your changes?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmReset(false)}>
              Keep them
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirmReset(false);
                change(
                  store.resetAll,
                  "Changes reset to the reviewed episode.",
                );
              }}
            >
              Reset
            </Button>
          </>
        }
      >
        Every panel goes back to the version approved in review, with the
        original script and lettering, and discarded versions come back. You can
        undo this right after.
      </Dialog>
    </div>
  );
}
