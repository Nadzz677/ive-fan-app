import { sanitizeHttpsUrl } from "@/lib/url-security";

const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

function isHostMatch(hostname: string, domain: string): boolean {
  const lower = hostname.toLowerCase().replace(/\.+$/, "");
  return lower === domain || lower.endsWith(`.${domain}`);
}

/**
 * Converts common cloud share URLs (Google Drive, Dropbox, GitHub) into direct
 * streamable audio URLs after strict hostname & HTTPS verification.
 */
export function resolveDirectAudioUrl(input?: string): string | null {
  if (!input) return null;
  const safeInput = sanitizeHttpsUrl(input, { allowRelative: true });
  if (!safeInput) return null;
  if (safeInput.startsWith("/")) return safeInput;

  try {
    const parsed = new URL(safeInput);
    const host = parsed.hostname.toLowerCase().replace(/\.+$/, "");

    // 1. Google Drive share URL -> direct download stream
    if (host === "drive.google.com") {
      const fileMatch = parsed.pathname.match(/^\/file\/d\/([a-zA-Z0-9_-]+)/);
      const openId = parsed.pathname === "/open" ? parsed.searchParams.get("id") : null;
      const fileId = fileMatch?.[1] ?? (openId && /^[a-zA-Z0-9_-]+$/.test(openId) ? openId : null);
      if (fileId) {
        return `https://docs.google.com/uc?export=download&id=${fileId}`;
      }
    }

    // 2. Dropbox share URL -> direct stream
    if (host === "www.dropbox.com" || host === "dropbox.com") {
      parsed.hostname = "dl.dropboxusercontent.com";
      parsed.searchParams.delete("dl");
      return sanitizeHttpsUrl(parsed.toString());
    }

    // 3. GitHub blob URL -> raw.githubusercontent.com
    if (host === "github.com" && parsed.pathname.includes("/blob/")) {
      parsed.hostname = "raw.githubusercontent.com";
      parsed.pathname = parsed.pathname.replace("/blob/", "/");
      return sanitizeHttpsUrl(parsed.toString());
    }
  } catch {
    return null;
  }

  return safeInput;
}

/**
 * Extracts an 11-character YouTube Video ID from verified YouTube URLs or a raw 11-char ID:
 * - https://www.youtube.com/watch?v=XXXXXXXXXXX
 * - https://youtu.be/XXXXXXXXXXX
 * - https://music.youtube.com/watch?v=XXXXXXXXXXX
 * - https://www.youtube.com/embed/XXXXXXXXXXX
 * - https://www.youtube.com/shorts/XXXXXXXXXXX
 * - Raw 11-character video ID
 */
export function extractYouTubeId(input?: string): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (YOUTUBE_ID_RE.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    const isYouTubeHost =
      isHostMatch(url.hostname, "youtube.com") ||
      isHostMatch(url.hostname, "youtu.be") ||
      isHostMatch(url.hostname, "youtube-nocookie.com");
    if (!isYouTubeHost) return null;

    const vParam = url.searchParams.get("v");
    if (vParam && YOUTUBE_ID_RE.test(vParam)) {
      return vParam;
    }

    const segments = url.pathname.split("/").filter(Boolean);
    if (isHostMatch(url.hostname, "youtu.be")) {
      const candidate = segments[0];
      return candidate && YOUTUBE_ID_RE.test(candidate) ? candidate : null;
    }

    const firstSeg = segments[0];
    if (firstSeg && segments.length >= 2 && ["embed", "shorts", "live", "v"].includes(firstSeg)) {
      const candidate = segments[1];
      return candidate && YOUTUBE_ID_RE.test(candidate) ? candidate : null;
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Detects whether a track's `audioUrl` is a 30-second Apple/iTunes preview URL using hostname verification.
 */
export function isItunesPreviewUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return (
      isHostMatch(parsed.hostname, "itunes.apple.com") ||
      isHostMatch(parsed.hostname, "mzstatic.com")
    );
  } catch {
    return false;
  }
}
