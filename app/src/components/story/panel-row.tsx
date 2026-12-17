"use client"

import { useState } from "react"
import type { PanelScript } from "@/lib/episode"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Pencil } from "lucide-react"

const FIELDS: { key: keyof PanelScript; label: string; long?: boolean }[] = [
  { key: "action", label: "What happens", long: true },
  { key: "text", label: "Text (CAPTION, SAY, THINK, NOTE, SFX, SIGN)", long: true },
  { key: "shot", label: "Shot" },
  { key: "inIt", label: "In it" },
  { key: "expression", label: "Expression" },
]

/**
 * One panel of the script. `proposal` rows are AI suggestions (dashed, smaller, as 02.03);
 * script rows are the creator's approved script (02.06).
 */
export function PanelRow({
  number,
  script,
  variant = "script",
  highlighted,
  edited,
  tags,
  actions,
  trailingActions,
  onSelect,
  onSave,
}: {
  number: number
  script: PanelScript
  variant?: "script" | "proposal" | "accepted"
  highlighted?: boolean
  edited?: boolean
  tags?: React.ReactNode
  actions?: React.ReactNode
  /** Shown after Edit, so a row reads Accept · Edit · Remove (02.03). */
  trailingActions?: React.ReactNode
  /** Mouse shortcut: a click anywhere on the row but its buttons selects it. Keyboard users have the row's own buttons. */
  onSelect?: () => void
  onSave: (patch: Partial<PanelScript>) => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(script)
  const small = variant !== "script"

  if (editing) {
    return (
      <form
        className="flex flex-col gap-3 bg-muted p-3"
        aria-label={`Edit panel ${number}`}
        onSubmit={(e) => {
          e.preventDefault()
          const patch = Object.fromEntries(FIELDS.filter((f) => draft[f.key] !== script[f.key]).map((f) => [f.key, draft[f.key]]))
          if (Object.keys(patch).length) onSave(patch)
          setEditing(false)
        }}
      >
        <p className="text-xs font-medium">Panel {number}</p>
        <div className="grid grid-cols-3 gap-3">
          {FIELDS.map((f) => {
            const id = `panel-${number}-${f.key}`
            const props = { id, value: draft[f.key], onChange: (e: { target: { value: string } }) => setDraft({ ...draft, [f.key]: e.target.value }) }
            return (
              <div key={f.key} className={cn("flex flex-col gap-1.5", f.long && "col-span-3")}>
                <Label htmlFor={id}>{f.label}</Label>
                {f.long ? <Textarea {...props} /> : <Input {...props} />}
              </div>
            )
          })}
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => { setDraft(script); setEditing(false) }}>Cancel</Button>
          <Button type="submit" size="sm">Save panel</Button>
        </div>
      </form>
    )
  }

  return (
    <div
      id={`panel-row-${number}`}
      onClick={onSelect && ((e) => !(e.target as HTMLElement).closest("button") && onSelect())}
      className={cn(
        "flex scroll-mt-24 items-center bg-card transition-colors",
        onSelect && "cursor-pointer hover:bg-accent",
        small ? "gap-3 rounded-sm border p-2.5" : "gap-3.5 p-3",
        variant === "proposal" && "border-dashed border-border",
        variant === "accepted" && "border-border",
        highlighted && (small ? "border-primary bg-ai-soft hover:bg-ai-soft" : "bg-ai-soft shadow-[inset_0_0_0_1px_var(--color-primary)] hover:bg-ai-soft")
      )}
    >
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-xs bg-muted text-muted-foreground",
          small ? "size-[52px] text-[11px]" : "size-16 border border-border text-xs"
        )}
      >
        {number}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className={cn(small ? "text-xs" : "text-[13px] font-medium")}>{script.action}</p>
        <p className={cn("text-muted-foreground", small ? "text-[11px]" : "text-xs")}>{script.text || "No dialogue"}</p>
        <p className={cn("text-muted-foreground", small ? "text-[11px]" : "text-[11px]")}>
          {script.shot} · In it: {script.inIt || "—"}
        </p>
        {(edited || tags) && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {edited && <Badge variant="warning">Edited after the art</Badge>}
            {tags}
          </div>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        {actions}
        <RowAction label={`Edit panel ${number}`} icon={<Pencil />} onClick={() => { setDraft(script); setEditing(true) }} />
        {trailingActions}
      </div>
    </div>
  )
}

/** 24 px blue icon button for row actions (Rev 1.8, 1.9); the tooltip names the action. */
export function RowAction({ label, icon, onClick }: { label: string; icon: React.ReactNode; onClick: () => void }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="outline"
          size="icon-xs"
          aria-label={label}
          onClick={onClick}
          className="rounded-full border-primary text-primary hover:text-primary [&_svg:not([class*='size-'])]:size-3.5"
        >
          {icon}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
