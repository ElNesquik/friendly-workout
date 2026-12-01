// Tiny global store: one State object in localStorage, React subscribes via useSyncExternalStore.
import {useSyncExternalStore} from 'react';
import {freshState} from './game';
import type {State} from './types';

const KEY = 'friendlyworkout.v1';
const OLD_KEY = 'shiftstrong.v1'; // data from the pre-React version, migrated once

function load(): State {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY);
    if (!raw) return freshState();
    const s = {...freshState(), ...JSON.parse(raw)} as State;
    for (const l of s.logs) l.entries ??= {};
    if (s.session) s.session = {...s.session, warmup: s.session.warmup ?? [], cooldown: s.session.cooldown ?? []};
    // old version stored blank inputs as '' strings
    if (s.session) for (const sets of Object.values(s.session.entries)) for (const x of sets) {
      x.w = x.w === null || (x.w as unknown) === '' ? null : Number(x.w);
      x.r = x.r === null || (x.r as unknown) === '' ? null : Number(x.r);
    }
    return s;
  } catch {
    return freshState();
  }
}

let state = load();
const listeners = new Set<() => void>();

export function getState() { return state; }

/** Clone, let the mutator change the draft, save, notify. Returns whatever the mutator returns. */
export function update<T>(mutate: (draft: State) => T): T {
  const draft = structuredClone(state);
  const out = mutate(draft);
  state = draft;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked: keep running in memory */ }
  listeners.forEach(l => l());
  return out;
}

export function replaceState(next: State) { state = next; update(() => undefined); }

export function useStore(): State {
  return useSyncExternalStore(cb => { listeners.add(cb); return () => listeners.delete(cb); }, getState);
}
