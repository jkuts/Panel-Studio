import { cva } from "class-variance-authority"

// Cards and list rows. Selected = light blue fill + blue border (handover: replaces the black outline).
export const selectableVariants = cva(
  "rounded-sm border text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
  {
    variants: {
      selected: {
        true: "border-primary bg-ai-soft",
        false: "border-border bg-card hover:bg-accent",
      },
    },
    defaultVariants: { selected: false },
  }
)
