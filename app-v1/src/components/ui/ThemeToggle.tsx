"use client";

import { useSyncExternalStore } from "react";
import { IconButton } from "./Button";
import { IconMoon, IconSun } from "./icons";

type Theme = "dark" | "light";

// The theme lives on <html data-theme>, set before paint by the layout script.
function subscribe(onChange: () => void) {
  const obs = new MutationObserver(onChange);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => obs.disconnect();
}
const getTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");
const getServerTheme = (): Theme => "dark";

/** Dark is the default workspace; the choice is saved in this browser. */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    if (next === "light") document.documentElement.dataset.theme = "light";
    else delete document.documentElement.dataset.theme;
    try {
      localStorage.setItem("ps-theme", next);
    } catch {}
  }

  return (
    <IconButton label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} onClick={toggle}>
      {theme === "dark" ? <IconSun /> : <IconMoon />}
    </IconButton>
  );
}
