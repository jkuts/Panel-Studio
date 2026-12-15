import type { ButtonHTMLAttributes, ReactNode } from "react";
import s from "./ui.module.css";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "ai" | "danger";
type Size = "sm" | "md";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: Size;
  icon?: ReactNode;
};

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

/** Creator actions use primary/secondary/ghost. The `ai` variant is only for actions that ask AI for something. */
export function Button({ variant = "secondary", size = "md", icon, className, children, type = "button", ...rest }: ButtonProps) {
  return (
    <button type={type} className={cx(s.button, s[variant], size === "sm" && s.sm, className)} {...rest}>
      {icon}
      {children}
    </button>
  );
}

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Required: icon buttons have no visible text, so this becomes the accessible name. */
  label: string;
  variant?: ButtonVariant;
  size?: Size;
  children: ReactNode;
};

export function IconButton({ label, variant = "ghost", size = "md", className, children, type = "button", ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cx(s.button, s.iconButton, s[variant], size === "sm" && s.sm, className)}
      {...rest}
    >
      {children}
    </button>
  );
}
