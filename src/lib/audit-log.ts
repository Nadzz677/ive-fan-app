import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "./firebase";

export type AuditActionType =
  | "Admin Sign-In"
  | "Admin Sign-Out"
  | "Stage Album"
  | "Delete Album"
  | "Stage Song"
  | "Delete Song"
  | "Stage Member"
  | "Stage News"
  | "Delete News"
  | "Stage Config"
  | "Discard Draft"
  | "Clear Queue"
  | "Push Live"
  | "Seed Catalog";

export interface AuditLogEntry {
  id: string;
  timestampMs: number;
  adminEmail: string;
  action: AuditActionType;
  details: string;
  status: "staged" | "live" | "discarded";
}

const AUDIT_STORAGE_KEY = "ive-dive-archive:audit-logs:v1";
const MAX_LOCAL_LOGS = 200;

let localAuditCache: AuditLogEntry[] = readLocalAuditLogs();
const listeners = new Set<() => void>();

function readLocalAuditLogs(): AuditLogEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(AUDIT_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is AuditLogEntry =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as AuditLogEntry).id === "string" &&
        typeof (item as AuditLogEntry).timestampMs === "number" &&
        typeof (item as AuditLogEntry).action === "string" &&
        typeof (item as AuditLogEntry).details === "string",
    );
  } catch {
    return [];
  }
}

function writeLocalAuditLogs(logs: AuditLogEntry[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(logs.slice(0, MAX_LOCAL_LOGS)));
  } catch {
    /* ignore storage quota errors */
  }
}

function emitAuditChange() {
  for (const listener of listeners) {
    listener();
  }
}

function mergeAuditLogs(remote: AuditLogEntry[], local: AuditLogEntry[]): AuditLogEntry[] {
  const byKey = new Map<string, AuditLogEntry>();
  for (const entry of remote) {
    byKey.set(entry.id, entry);
  }
  for (const entry of local) {
    // Keep local entries not yet confirmed in remote snapshot
    const duplicate = remote.some(
      (r) =>
        r.action === entry.action &&
        r.details === entry.details &&
        Math.abs(r.timestampMs - entry.timestampMs) < 5000,
    );
    if (!duplicate && !byKey.has(entry.id)) {
      byKey.set(entry.id, entry);
    }
  }
  return Array.from(byKey.values())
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
  const safeEmail = adminEmail?.trim() || "admin@ivedivearchive.com";
  const timestampMs = Date.now();
  const entry: AuditLogEntry = {
    id: `local-${timestampMs}-${Math.random().toString(36).slice(2, 7)}`,
    timestampMs,
    adminEmail: safeEmail,
    action,
    details,
    status,
  };

  localAuditCache = [entry, ...localAuditCache].slice(0, MAX_LOCAL_LOGS);
  writeLocalAuditLogs(localAuditCache);
  emitAuditChange();

  if (isFirebaseConfigured && db) {
    try {
      await addDoc(collection(db, "auditLogs"), {
        timestampMs,
        adminEmail: safeEmail,
        action,
        details,
        status,
        createdAt: serverTimestamp(),
      });
    } catch {
      /* keep local audit entry even if offline */
    }
  }
}

function parseAuditDoc(id: string, data: Record<string, unknown>): AuditLogEntry {
  const rawStatus = data["status"];
  return {
    id,
    timestampMs: typeof data["timestampMs"] === "number" ? data["timestampMs"] : Date.now(),
    adminEmail: typeof data["adminEmail"] === "string" ? data["adminEmail"] : "admin",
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
  if (!isFirebaseConfigured || !db) return localAuditCache;
  const q = query(collection(db, "auditLogs"), orderBy("timestampMs", "desc"), limit(150));
  const snap = await getDocs(q);
  const remote: AuditLogEntry[] = snap.docs.map((d) => parseAuditDoc(d.id, d.data()));
  localAuditCache = mergeAuditLogs(remote, localAuditCache);
  writeLocalAuditLogs(localAuditCache);
  emitAuditChange();
  return localAuditCache;
}

export function useAuditLogs(enabled: boolean) {
  const [logs, setLogs] = useState<AuditLogEntry[]>(localAuditCache);

  useEffect(() => {
    const sync = () => setLogs([...localAuditCache]);
    listeners.add(sync);
    return () => {
      listeners.delete(sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled || !isFirebaseConfigured || !db) return;
    const q = query(collection(db, "auditLogs"), orderBy("timestampMs", "desc"), limit(150));
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const remote: AuditLogEntry[] = snap.docs.map((d) => parseAuditDoc(d.id, d.data()));
        localAuditCache = mergeAuditLogs(remote, localAuditCache);
        writeLocalAuditLogs(localAuditCache);
        emitAuditChange();
      },
      () => {
        /* ignore transient listener errors */
      },
    );
    return () => unsubscribe();
  }, [enabled]);

  return logs;
}
