"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { IconButton } from "./Button";
import { IconClose } from "./icons";
import s from "./ui.module.css";

type Toast = {
  id: number;
  text: string;
  /** AI toasts (e.g. "Panel 12 render is ready") get the dashed AI border. */
  ai?: boolean;
  action?: { label: string; onClick: () => void };
};

type ToastApi = { show: (t: Omit<Toast, "id">) => void };

const Ctx = createContext<ToastApi | null>(null);
let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const dismiss = useCallback((id: number) => setToasts((all) => all.filter((t) => t.id !== id)), []);
  const show = useCallback(
    (t: Omit<Toast, "id">) => {
      const id = nextId++;
      setToasts((all) => [...all, { ...t, id }]);
      setTimeout(() => dismiss(id), 6000);
    },
    [dismiss],
  );

  return (
    <Ctx.Provider value={{ show }}>
      {children}
      <div className={s.toastRegion} role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={[s.toast, t.ai && s.toastAi].filter(Boolean).join(" ")}>
            <span className={s.toastText}>{t.text}</span>
            {t.action && (
              <button
                type="button"
                className={[s.button, s.ghost, s.sm].join(" ")}
                onClick={() => {
                  t.action?.onClick();
                  dismiss(t.id);
                }}
              >
                {t.action.label}
              </button>
            )}
            <IconButton label="Dismiss" size="sm" onClick={() => dismiss(t.id)}>
              <IconClose />
            </IconButton>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export function useToast() {
  const api = useContext(Ctx);
  if (!api) throw new Error("useToast must be used inside <ToastProvider>");
  return api;
}
