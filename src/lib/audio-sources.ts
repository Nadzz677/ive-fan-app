import { resolveDirectAudioUrl } from "./media-urls";

const AUDIO_CACHE_NAME = "ive-dive-archive-audio-v1";
const MAX_CACHED_AUDIO_ENTRIES = 30;
const MAX_CACHED_AUDIO_BYTES = 25 * 1024 * 1024; // 25 MB

// Bounded in-memory map of network URL -> local Blob ObjectURL for 0ms synchronous playback
const blobUrlCache = new Map<string, string>();
const inFlightPrefetches = new Set<string>();

function setBoundedBlobUrl(networkUrl: string, objectUrl: string) {
  if (blobUrlCache.has(networkUrl)) {
    const prev = blobUrlCache.get(networkUrl);
    if (prev && prev !== objectUrl) {
      try {
        URL.revokeObjectURL(prev);
      } catch {
        /* ignore */
      }
    }
    blobUrlCache.delete(networkUrl);
  }
  while (blobUrlCache.size >= MAX_CACHED_AUDIO_ENTRIES) {
    const oldestKey = blobUrlCache.keys().next().value;
    if (!oldestKey) break;
    const oldestBlobUrl = blobUrlCache.get(oldestKey);
    blobUrlCache.delete(oldestKey);
    if (oldestBlobUrl) {
      try {
        URL.revokeObjectURL(oldestBlobUrl);
      } catch {
        /* ignore */
      }
    }
  }
  blobUrlCache.set(networkUrl, objectUrl);
}

/**
 * On-Device Audio Cache & Next-Track Preloader (`CacheStorage`).
 * Returns a local `blob:` ObjectURL if the track is already cached on the phone/browser (0ms!),
 * or returns the resolved network URL while caching it in the background for next time.
 */
export function getInstantAudioSrc(rawAudioUrl?: string): string | null {
  const resolved = resolveDirectAudioUrl(rawAudioUrl);
  if (!resolved) return null;

  const cachedBlob = blobUrlCache.get(resolved);
  if (cachedBlob) return cachedBlob;

  void warmAudioCacheInBackground(resolved);
  return resolved;
}

export async function warmAudioCacheInBackground(rawAudioUrl?: string): Promise<void> {
  if (typeof window === "undefined") return;
  const resolved = resolveDirectAudioUrl(rawAudioUrl);
  if (!resolved) return;
  if (blobUrlCache.has(resolved) || inFlightPrefetches.has(resolved)) return;

  inFlightPrefetches.add(resolved);
  try {
    if ("caches" in window) {
      const cache = await window.caches.open(AUDIO_CACHE_NAME);
      const existing = await cache.match(resolved);
      if (existing) {
        const blob = await existing.blob();
        if (blob.size > 1024 && blob.size <= MAX_CACHED_AUDIO_BYTES) {
          setBoundedBlobUrl(resolved, URL.createObjectURL(blob));
          return;
        }
      }

      const response = await fetch(resolved, {
        mode: "cors",
        credentials: "omit",
        referrerPolicy: "no-referrer",
      });
      if (response.ok) {
        const contentLength = Number(response.headers.get("content-length") || "0");
        if (contentLength > MAX_CACHED_AUDIO_BYTES) return;

        const clone = response.clone();
        const blob = await response.blob();
        if (blob.size > 1024 && blob.size <= MAX_CACHED_AUDIO_BYTES) {
          const keys = await cache.keys();
          if (keys.length >= MAX_CACHED_AUDIO_ENTRIES) {
            const overflow = keys.length - MAX_CACHED_AUDIO_ENTRIES + 1;
            for (let i = 0; i < overflow; i++) {
              const req = keys[i];
              if (req) await cache.delete(req);
            }
          }
          await cache.put(resolved, clone);
          setBoundedBlobUrl(resolved, URL.createObjectURL(blob));
        }
      }
    }
  } catch {
    /* CORS-opaque or offline URLs still stream fine directly via <audio src={resolved}> */
  } finally {
    inFlightPrefetches.delete(resolved);
  }
}
