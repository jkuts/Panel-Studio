import type { ReactNode } from "react";
import { IconButton } from "./Button";
import { AiChip } from "./Chip";
import { IconEye, IconEyeOff } from "./icons";
import s from "./ui.module.css";

type Props = {
  name: string;
  icon: ReactNode;
  visible: boolean;
  onToggle: () => void;
  aiAssisted?: boolean;
};

/** A row in the layer list (art, lettering…). Accepted AI layers say "AI-assisted". */
export function LayerRow({ name, icon, visible, onToggle, aiAssisted = false }: Props) {
  return (
    <div className={[s.layerRow, !visible && s.layerHidden].filter(Boolean).join(" ")}>
      <span aria-hidden="true" style={{ color: "var(--text-muted)", display: "inline-flex" }}>
        {icon}
      </span>
      <span className={s.layerName}>{name}</span>
      {aiAssisted && <AiChip>AI-assisted</AiChip>}
      <IconButton label={visible ? `Hide ${name}` : `Show ${name}`} size="sm" aria-pressed={!visible} onClick={onToggle}>
        {visible ? <IconEye /> : <IconEyeOff />}
      </IconButton>
    </div>
  );
}
