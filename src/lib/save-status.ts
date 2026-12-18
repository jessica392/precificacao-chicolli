import { useSyncExternalStore } from "react";

// Indicador discreto "Salvando… / Salvo" no topo do app.
export type SaveState = "idle" | "saving" | "saved" | "error";

let state: SaveState = "idle";
let pending = 0;
const listeners = new Set<() => void>();

function set(next: SaveState) {
  state = next;
  listeners.forEach((l) => l());
}

export async function trackSave<T>(work: PromiseLike<T>): Promise<T> {
  pending += 1;
  set("saving");
  try {
    const result = await work;
    pending -= 1;
    if (pending === 0) set("saved");
    return result;
  } catch (e) {
    pending -= 1;
    set("error");
    throw e;
  }
}

export function useSaveState(): SaveState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
    () => "idle" as SaveState,
  );
}
