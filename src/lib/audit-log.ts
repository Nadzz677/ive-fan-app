import { useEffect, useState } from "react";
import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { auth, db, isFirebaseConfigured } from "./firebase";

export const AUDIT_ACTION_TYPES = [
  "Admin Sign-In",
  "Admin Sign-Out",
  "Stage Album",
  "Delete Album",
  "Stage Song",
  "Delete Song",
  "Stage Member",
  "Stage News",
  "Delete News",
  "Stage Config",
  "Discard Draft",
  "Clear Queue",
  "Push Live",
  "Seed Catalog",
] as const;

export type AuditActionType = (typeof AUDIT_ACTION_TYPES)[number];

interface AuditLogEntry {
  id: string;
  timestampMs: number;
  adminEmail: string;
  adminUid?: string;
  action: AuditActionType;
  details: string;
  status: "staged" | "live" | "discarded";
}

const LEGACY_AUDIT_STORAGE_KEY = "ive-dive-archive:audit-logs:v1";
const MAX_LOCAL_LOGS = 200;

let memoryAuditCache: AuditLogEntry[] = [];
const listeners = new Set<() => void>();

function emitAuditChange() {
  for (const listener of listeners) {
    listener();
  }
}

function sanitizeAuditText(raw: string, maxLen: number): string {
  let cleaned = "";
  for (let i = 0; i < raw.length; i++) {
    const code = raw.charCodeAt(i);
    cleaned += code <= 0x1f || code === 0x7f ? " " : raw[i];
  }
  return cleaned.trim().slice(0, maxLen);
}

/**
 * Clears in-memory audit cache and purges any legacy localStorage audit logs on sign-out.
 */
export function clearLocalAuditLogs() {
  memoryAuditCache = [];
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(LEGACY_AUDIT_STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }
  emitAuditChange();
}

function mergeAuditLogs(remote: AuditLogEntry[], local: AuditLogEntry[]): AuditLogEntry[] {
  const byId = new Map<string, AuditLogEntry>();
  for (const entry of remote) {
    byId.set(entry.id, entry);
  }
  for (const entry of local) {
    if (!byId.has(entry.id)) {
      byId.set(entry.id, entry);
    }
  }
  return Array.from(byId.values())
    .sort((a, b) => b.timestampMs - a.timestampMs)
    .slice(0, MAX_LOCAL_LOGS);
}

export async function recordAuditLog({
  adminEmail,
  action,
  details,
  status,
}: {
  adminEmail: string | null | undefined;
  action: AuditActionType;
  details: string;
  status: "staged" | "live" | "discarded";
}): Promise<void> {
  const currentUser = auth?.currentUser;
  const safeEmail = sanitizeAuditText(currentUser?.email ?? adminEmail ?? "", 200) || "unknown";
  const safeDetails = sanitizeAuditText(details, 600) || action;
  const adminUid = currentUser?.uid ?? "";
  const timestampMs = Date.now();

  const docRef = isFirebaseConfigured && db ? doc(collection(db, "auditLogs")) : null;
  const entryId = docRef?.id ?? `local-${timestampMs}-${Math.random().toString(36).slice(2, 7)}`;

  const entry: AuditLogEntry = {
    id: entryId,
    timestampMs,
    adminEmail: safeEmail,
    ...(adminUid ? { adminUid } : {}),
    action,
    details: safeDetails,
    status,
  };

  memoryAuditCache = [entry, ...memoryAuditCache.filter((e) => e.id !== entryId)].slice(
    0,
    MAX_LOCAL_LOGS,
  );
  emitAuditChange();

  if (docRef && adminUid) {
    try {
      await setDoc(docRef, {
        timestampMs,
        adminEmail: safeEmail,
        adminUid,
        action,
        details: safeDetails,
        status,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn("[AuditLog] Failed to persist audit entry:", err);
    }
  }
}

function parseAuditDoc(id: string, data: Record<string, unknown>): AuditLogEntry {
  const rawStatus = data["status"];
  const createdAt = data["createdAt"] as { toMillis?: () => number } | undefined;
  const timestampMs =
    typeof data["timestampMs"] === "number"
      ? data["timestampMs"]
      : typeof createdAt?.toMillis === "function"
        ? createdAt.toMillis()
        : Date.now();

  return {
    id,
    timestampMs,
    adminEmail: typeof data["adminEmail"] === "string" ? data["adminEmail"] : "unknown",
    ...(typeof data["adminUid"] === "string" ? { adminUid: data["adminUid"] } : {}),
    action: (typeof data["action"] === "string"
      ? data["action"]
      : "Stage Config") as AuditActionType,
    details: typeof data["details"] === "string" ? data["details"] : "",
    status:
      rawStatus === "live" || rawStatus === "discarded" || rawStatus === "staged"
        ? rawStatus
        : "live",
  };
}

export async function refreshAuditLogs(): Promise<AuditLogEntry[]> {
  if (!isFirebaseConfigured || !db) return memoryAuditCache;
  const q = query(collection(db, "auditLogs"), orderBy("createdAt", "desc"), limit(150));
  const snap = await getDocs(q);
  const remote: AuditLogEntry[] = snap.docs.map((d) => parseAuditDoc(d.id, d.data()));
  memoryAuditCache = mergeAuditLogs(remote, memoryAuditCache);
  emitAuditChange();
  return memoryAuditCache;
}

export function useAuditLogs(enabled: boolean) {
  const [logs, setLogs] = useState<AuditLogEntry[]>(memoryAuditCache);

  useEffect(() => {
    const sync = () => setLogs([...memoryAuditCache]);
    listeners.add(sync);
    return () => {
      listeners.delete(sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled || !isFirebaseConfigured || !db) return;
    // Purge any legacy localStorage copy of admin logs
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(LEGACY_AUDIT_STORAGE_KEY);
      } catch {
        /* ignore */
      }
    }
    const q = query(collection(db, "auditLogs"), orderBy("createdAt", "desc"), limit(150));
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const remote: AuditLogEntry[] = snap.docs.map((d) => parseAuditDoc(d.id, d.data()));
        memoryAuditCache = mergeAuditLogs(remote, memoryAuditCache);
        emitAuditChange();
      },
      (err) => {
        console.warn("[AuditLog] Snapshot error:", err);
      },
    );
    return () => unsubscribe();
  }, [enabled]);

  return logs;
}
