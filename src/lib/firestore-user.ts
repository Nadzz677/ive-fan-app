import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import type { FavoriteKind } from "@/types";
import type { Settings } from "./settings";
import { db } from "./firebase";

interface UserDocData {
  favorites?: Record<FavoriteKind, string[]>;
  theme?: string;
  settings?: Settings;
  recentlyPlayed?: string[];
  updatedAt?: unknown;
}

let activeUid: string | null = null;
const uidListeners = new Set<(uid: string | null) => void>();

// Single multiplexed Firestore onSnapshot per active user UID so theme, favorites,
// settings, and recently-played never open 4 duplicate document subscriptions.
interface SharedUserSubscription {
  uid: string;
  unsub: () => void;
  listeners: Set<(data: UserDocData) => void>;
  lastData: UserDocData | null;
}

let sharedSub: SharedUserSubscription | null = null;

function teardownSharedSub() {
  if (!sharedSub) return;
  try {
    sharedSub.unsub();
  } catch {
    /* ignore */
  }
  sharedSub = null;
}

export function setActiveUserUid(uid: string | null) {
  if (activeUid === uid) return;
  activeUid = uid;
  if (!uid) {
    teardownSharedSub();
  }
  uidListeners.forEach((listener) => listener(uid));
}

export function getActiveUserUid(): string | null {
  return activeUid;
}

export function onActiveUserUidChange(listener: (uid: string | null) => void): () => void {
  uidListeners.add(listener);
  return () => {
    uidListeners.delete(listener);
  };
}

export async function syncUserFields(
  uid: string | null,
  patch: Partial<UserDocData>,
): Promise<void> {
  if (!db || !uid) return;
  try {
    await setDoc(
      doc(db, "users", uid),
      {
        ...patch,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  } catch (err) {
    console.warn("[Firestore] Failed to sync user fields:", err);
  }
}

export function subscribeUserDoc(
  uid: string | null,
  onData: (data: UserDocData) => void,
): () => void {
  if (!db || !uid) return () => {};

  if (!sharedSub || sharedSub.uid !== uid) {
    teardownSharedSub();
    const listeners = new Set<(data: UserDocData) => void>();
    const entry: SharedUserSubscription = {
      uid,
      listeners,
      lastData: null,
      unsub: () => {},
    };
    entry.unsub = onSnapshot(
      doc(db, "users", uid),
      (snapshot) => {
        if (!snapshot.exists()) return;
        const raw = snapshot.data();
        if (!raw || typeof raw !== "object") return;
        const data = raw as UserDocData;
        entry.lastData = data;
        entry.listeners.forEach((cb) => cb(data));
      },
      (err) => {
        console.warn("[Firestore] User doc subscription error:", err);
      },
    );
    sharedSub = entry;
  }

  const currentSub = sharedSub;
  currentSub.listeners.add(onData);
  if (currentSub.lastData) {
    onData(currentSub.lastData);
  }

  return () => {
    currentSub.listeners.delete(onData);
    if (currentSub.listeners.size === 0 && sharedSub === currentSub) {
      teardownSharedSub();
    }
  };
}
