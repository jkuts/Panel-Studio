import { AiChip, Chip } from "./Chip";
import { IconImage } from "./icons";
import s from "./ui.module.css";

/** Where a panel's current art came from (the provenance rule). */
export type PanelState = "empty" | "working" | "proposal" | "accepted" | "creator";

type Props = {
  number: number;
  title: string;
  state: PanelState;
  thumbnail?: string;
  current?: boolean;
  onSelect?: () => void;
  /** Replaces the state chip, e.g. a QC result. The thumbnail outline still follows `state`. */
  badge?: React.ReactNode;
};

const stateChip: Record<PanelState, React.ReactNode> = {
  empty: <Chip>No render yet</Chip>,
  working: <Chip tone="warning" dot>Rendering</Chip>,
  proposal: <AiChip>AI · review</AiChip>,
  accepted: <Chip tone="success" dot>Accepted</Chip>,
  creator: <Chip>Creator-made</Chip>,
};

export function PanelCard({ number, title, state, thumbnail, current = false, onSelect, badge }: Props) {
  const thumbClass = [s.thumb, state === "proposal" && s.thumbProposal, state === "accepted" && s.thumbAccepted]
    .filter(Boolean)
    .join(" ");
  return (
    <button type="button" className={s.panelCard} aria-current={current} onClick={onSelect}>
      <span className={thumbClass}>
        {thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumbnail} alt="" />
        ) : (
          <span style={{ display: "grid", placeItems: "center", height: "100%", color: "var(--text-muted)" }}>
            <IconImage />
          </span>
        )}
      </span>
      <span className={s.panelMeta}>
        <span className={s.panelNumber}>Panel {String(number).padStart(2, "0")}</span>
        <span className={s.panelTitle}>{title}</span>
        {(badge ?? stateChip[state]) && <span>{badge ?? stateChip[state]}</span>}
      </span>
    </button>
  );
}
