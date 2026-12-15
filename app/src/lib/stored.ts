"use client"

import { useCallback, useSyncExternalStore } from "react"

/**
 * A JSON value saved in this browser (the demo has no accounts or server storage).
 * Every hook using the same key sees the same value, also across tabs.
 */
const EVENT = "ps-stored-change"
const cache = new Map<string, { raw: string | null; value: unknown }>()

function read<T>(key: string, fallback: T): T {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(key)
  } catch {}
  const hit = cache.get(key)
  if (hit && hit.raw === raw) return hit.value as T
  let value: T = fallback
  try {
    if (raw) value = JSON.parse(raw) as T
  } catch {}
  cache.set(key, { raw, value })
  return value
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb)
  window.addEventListener("storage", cb)
  return () => {
    window.removeEventListener(EVENT, cb)
    window.removeEventListener("storage", cb)
  }
}

export function useStored<T>(key: string, fallback: T) {
  const value = useSyncExternalStore(
    subscribe,
    () => read(key, fallback),
    () => fallback
  )
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = read(key, fallback)
      const v = typeof next === "function" ? (next as (p: T) => T)(prev) : next
      try {
        localStorage.setItem(key, JSON.stringify(v))
      } catch {}
      window.dispatchEvent(new Event(EVENT))
    },
    // fallback is a module constant at every call site
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key]
  )
  return [value, set] as const
}
