import { useSyncExternalStore } from 'react';

/* One volume for every player on the site, so a visitor sets it once. */
let state = { level: 1, muted: false };
const subs = new Set<() => void>();
const set = (s: Partial<typeof state>) => { state = { ...state, ...s }; subs.forEach(f => f()); };

export const volume = () => (state.muted ? 0 : state.level);
export const setLevel = (level: number) => set({ level, muted: level === 0 });
export const toggleMute = () => set(state.muted ? { muted: false, level: state.level || 0.6 } : { muted: true });
const first = state;
export const useVolume = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, () => state, () => first);

/** iPhones keep the volume on the side buttons and ignore a page that sets it. */
let can: boolean | undefined;
export function canSetVolume() {
  if (can === undefined) { const v = document.createElement('video'); v.volume = 0.5; can = v.volume === 0.5; }
  return can;
}
