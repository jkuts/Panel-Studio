import { cn } from "@/lib/utils"

export type ProposalState = "proposal" | "selected" | "accepted"

const stateClass: Record<ProposalState, string> = {
  proposal: "border-dashed border-border", // AI output not yet accepted
  selected: "border-primary ring-1 ring-primary", // the creator's current pick
  accepted: "border-transparent hover:border-border", // accepted: outline on hover only
}

// Frame around AI-made art. Provenance rule: a proposal is always visibly marked until accepted.
export function ProposalFrame({
  state = "proposal",
  className,
  ...props
}: React.ComponentProps<"div"> & { state?: ProposalState }) {
  return (
    <div
      data-provenance={state}
      className={cn("overflow-hidden rounded-[4px] border bg-muted", stateClass[state], className)}
      {...props}
    />
  )
}
