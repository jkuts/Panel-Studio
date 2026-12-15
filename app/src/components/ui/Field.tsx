"use client";

import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import s from "./ui.module.css";

type FieldShell = { label: string; hint?: string; error?: string };

function Shell({ id, label, hint, error, children }: FieldShell & { id: string; children: React.ReactNode }) {
  return (
    <div className={s.field}>
      <label htmlFor={id} className={s.label}>
        {label}
      </label>
      {children}
      {error ? (
        <span id={`${id}-msg`} className={s.error}>
          {error}
        </span>
      ) : hint ? (
        <span id={`${id}-msg`} className={s.hint}>
          {hint}
        </span>
      ) : null}
    </div>
  );
}

export function Input({ label, hint, error, className, ...rest }: FieldShell & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Shell id={id} label={label} hint={hint} error={error}>
      <input
        id={id}
        className={[s.input, error && s.invalid, className].filter(Boolean).join(" ")}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-msg` : undefined}
        {...rest}
      />
    </Shell>
  );
}

export function Textarea({ label, hint, error, className, ...rest }: FieldShell & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <Shell id={id} label={label} hint={hint} error={error}>
      <textarea
        id={id}
        className={[s.textarea, error && s.invalid, className].filter(Boolean).join(" ")}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-msg` : undefined}
        {...rest}
      />
    </Shell>
  );
}

type SliderProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange" | "value"> & {
  label: string;
  /** Artist-language end labels, e.g. ["Strict", "Loose"]. */
  ends: [string, string];
  value: number;
  onChange: (value: number) => void;
  /** Spoken value, e.g. "Mostly strict". */
  valueText?: string;
};

/** Phrase from the person's side ("Follow my sketch: strict ↔ loose"), never model jargon. */
export function Slider({ label, ends, value, onChange, valueText, min = 0, max = 100, step = 1, ...rest }: SliderProps) {
  const id = useId();
  return (
    <div className={s.field}>
      <label htmlFor={id} className={s.label}>
        {label}
      </label>
      <input
        id={id}
        type="range"
        className={s.slider}
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={valueText}
        onChange={(e) => onChange(Number(e.target.value))}
        {...rest}
      />
      <div className={s.sliderEnds} aria-hidden="true">
        <span>{ends[0]}</span>
        <span>{ends[1]}</span>
      </div>
    </div>
  );
}
