"use client";

/**
 * The selected sheet, shared by the switch and the drawing without a common
 * client parent. Not persisted: the site tells readers nothing is saved.
 */

import { useSyncExternalStore } from "react";

export type Era = "1964" | "1939";

const DEFAULT: Era = "1964";

let current: Era = DEFAULT;
const listeners = new Set<() => void>();

export function setEra(next: Era) {
  if (next === current) return;
  current = next;
  for (const notify of listeners) notify();
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

export function useEra(): Era {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => DEFAULT,
  );
}
