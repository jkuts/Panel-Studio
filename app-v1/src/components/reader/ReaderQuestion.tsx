"use client";

import { useState } from "react";
import s from "./reader.module.css";

type Answer = "yes" | "maybe" | "no";
const CHOICES: { value: Answer; label: string }[] = [
  { value: "yes", label: "Yes" },
  { value: "maybe", label: "Maybe" },
  { value: "no", label: "No" },
];

/**
 * The reader test's end question, as on the published page. In the app it's a preview:
 * nothing is recorded; real answers come from readers on the shared link (the artifact's database).
 */
export function ReaderQuestion() {
  const [picked, setPicked] = useState<Answer | null>(null);
  const [sent, setSent] = useState(false);
  return (
    <section className={s.ask} aria-labelledby="ask-h">
      <h2 id="ask-h">Would you read episode 2?</h2>
      <div className={s.choices} role="group" aria-labelledby="ask-h">
        {CHOICES.map((c) => (
          <button
            key={c.value}
            type="button"
            aria-pressed={picked === c.value}
            onClick={() => {
              setPicked(c.value);
              setSent(false);
            }}
          >
            {c.label}
          </button>
        ))}
      </div>
      <label htmlFor="ask-c">Anything that confused you or pulled you in? (optional)</label>
      <textarea id="ask-c" maxLength={500} />
      <div className={s.row}>
        <button type="button" className={s.send} disabled={!picked} onClick={() => setSent(true)}>
          Send
        </button>
        <span className={s.status} role="status">
          {sent ? "Preview only: not counted. Readers answer on the shared link." : ""}
        </span>
      </div>
    </section>
  );
}
