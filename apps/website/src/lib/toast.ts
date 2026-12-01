import type { Key } from './dictionary';

type Listener = (key: Key) => void;
const listeners = new Set<Listener>();

/** Show a short confirmation message (translated by <Toaster />). */
export function showToast(key: Key) {
  listeners.forEach((l) => l(key));
}
export function onToast(l: Listener) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
