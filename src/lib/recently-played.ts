import { useEffect, useState } from "react";
import {
  getActiveUserUid,
  onActiveUserUidChange,
  subscribeUserDoc,
  syncUserFields,
} from "./firestore-user";

/**
 * Lightweight recently-played store backed by localStorage and synced to
 * Firestore (`users/{uid}.recentlyPlayed`) when Firebase is configured.
 */
const STORAGE_KEY = "ive-dive-archive:recently-played";
const MAX_RECENTLY_PLAYED = 15;

let ids: string[] = [];
let hydrated = false;
let firestoreUnsub: (() => void) | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function persistLocal() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    /* storage unavailable */
  }
}

function arraysEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function attachForUid(uid: string | null) {
  if (firestoreUnsub) {
    firestoreUnsub();
    firestoreUnsub = null;
  }
  if (!uid) return;
  firestoreUnsub = subscribeUserDoc(uid, (data) => {
    if (!Array.isArray(data.recentlyPlayed)) return;
    const next = data.recentlyPlayed
      .filter((x): x is string => typeof x === "string")
      .slice(0, MAX_RECENTLY_PLAYED);
    if (arraysEqual(ids, next)) return;
    ids = next;
    persistLocal();
    emit();
  });
}

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    if (Array.isArray(parsed)) ids = parsed.filter((x): x is string => typeof x === "string");
  } catch {
    ids = [];
  }

  attachForUid(getActiveUserUid());
  onActiveUserUidChange(attachForUid);
}

export function pushRecentlyPlayed(trackId: string) {
  hydrate();
  const next = [trackId, ...ids.filter((id) => id !== trackId)].slice(0, MAX_RECENTLY_PLAYED);
  if (arraysEqual(ids, next)) return;
  ids = next;
  persistLocal();
  void syncUserFields(getActiveUserUid(), { recentlyPlayed: ids });
  emit();
}

export function clearRecentlyPlayed() {
  if (ids.length === 0) return;
  ids = [];
  persistLocal();
  void syncUserFields(getActiveUserUid(), { recentlyPlayed: [] });
  emit();
}

export function useRecentlyPlayed() {
  const [state, setState] = useState<string[]>(() => {
    hydrate();
    return [...ids];
  });

  useEffect(() => {
    hydrate();
    const listener = () => setState([...ids]);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return state;
}
