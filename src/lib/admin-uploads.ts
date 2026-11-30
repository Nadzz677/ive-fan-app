import { getApp, getApps } from "firebase/app";
import { getDownloadURL, getStorage, ref, uploadBytesResumable } from "firebase/storage";
import { isFirebaseConfigured } from "./firebase";

const MAX_AUDIO_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB
const MAX_IMAGE_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB

const ALLOWED_AUDIO_MIMES = new Set([
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/x-m4a",
  "audio/aac",
  "audio/wav",
  "audio/x-wav",
  "audio/ogg",
  "audio/webm",
  "audio/flac",
]);
const ALLOWED_AUDIO_EXT_RE = /\.(mp3|m4a|aac|wav|ogg|webm|flac)$/i;

const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const ALLOWED_IMAGE_EXT_RE = /\.(jpe?g|png|webp|avif)$/i;

function getAdminStorage() {
  if (typeof window === "undefined" || !isFirebaseConfigured || getApps().length === 0) {
    return null;
  }
  try {
    return getStorage(getApp());
  } catch {
    return null;
  }
}

function uploadResumableWithProgress(
  path: string,
  file: File,
  contentType: string,
  onProgress?: (percent: number) => void,
): Promise<string> {
  const storage = getAdminStorage();
  if (!storage) {
    return Promise.reject(
      new Error("Firebase Storage is not initialized. Check VITE_FIREBASE_STORAGE_BUCKET in .env."),
    );
  }

  const storageRef = ref(storage, path);
  const uploadTask = uploadBytesResumable(storageRef, file, {
    contentType,
    cacheControl: "public, max-age=31536000, immutable",
  });

  return new Promise<string>((resolve, reject) => {
    uploadTask.on(
      "state_changed",
      (snapshot) => {
        if (snapshot.totalBytes > 0) {
          onProgress?.(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
        }
      },
      reject,
      () => {
        void getDownloadURL(uploadTask.snapshot.ref).then(resolve).catch(reject);
      },
    );
  });
}

function probeAudioFileDuration(file: File): Promise<number | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    const tempAudio = document.createElement("audio");
    tempAudio.preload = "metadata";
    const src = URL.createObjectURL(file);

    const cleanup = () => {
      tempAudio.onloadedmetadata = null;
      tempAudio.onerror = null;
      try {
        URL.revokeObjectURL(src);
      } catch {
        /* ignore */
      }
    };

    const timeoutId = window.setTimeout(() => {
      cleanup();
      resolve(null);
    }, 6000);

    tempAudio.onloadedmetadata = () => {
      window.clearTimeout(timeoutId);
      const dur = tempAudio.duration;
      cleanup();
      resolve(dur && Number.isFinite(dur) && dur > 5 ? Math.round(dur) : null);
    };

    tempAudio.onerror = () => {
      window.clearTimeout(timeoutId);
      cleanup();
      resolve(null);
    };

    tempAudio.src = src;
  });
}

/**
 * Uploads a full-length audio file directly to Firebase Cloud Storage (`tracks/<trackId>/<filename>`).
 * Loaded lazily only inside the Admin Studio bundle.
 */
export async function uploadTrackAudioToStorage(
  trackId: string,
  file: File,
  onProgress?: (percent: number) => void,
): Promise<{ downloadUrl: string; durationSeconds: number | null }> {
  if (file.size <= 0 || file.size > MAX_AUDIO_UPLOAD_BYTES) {
    throw new Error("Audio file must be greater than 0 bytes and at most 25 MB.");
  }
  const normalizedMime = file.type.trim().toLowerCase();
  if (
    !ALLOWED_AUDIO_EXT_RE.test(file.name) ||
    (normalizedMime && !ALLOWED_AUDIO_MIMES.has(normalizedMime))
  ) {
    throw new Error("Unsupported audio file format. Allowed: MP3, M4A, AAC, WAV, OGG, WEBM, FLAC.");
  }

  const safeTrackId =
    trackId
      .replace(/[^a-zA-Z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "track";
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(0, 100);
  const contentType = ALLOWED_AUDIO_MIMES.has(normalizedMime) ? normalizedMime : "audio/mpeg";

  const durationPromise = probeAudioFileDuration(file);
  const downloadUrl = await uploadResumableWithProgress(
    `tracks/${safeTrackId}/${Date.now()}-${safeName}`,
    file,
    contentType,
    onProgress,
  );
  const durationSeconds = await durationPromise;
  return { downloadUrl, durationSeconds };
}

/**
 * Uploads a Home Screen Hero Banner photo directly to Firebase Cloud Storage (`hero/<timestamp>-<filename>`).
 * Loaded lazily only inside the Admin Studio bundle.
 */
export async function uploadHeroImageToStorage(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<string> {
  if (file.size <= 0 || file.size > MAX_IMAGE_UPLOAD_BYTES) {
    throw new Error("Image file must be greater than 0 bytes and at most 8 MB.");
  }
  const normalizedMime = file.type.trim().toLowerCase();
  if (!ALLOWED_IMAGE_EXT_RE.test(file.name) || !ALLOWED_IMAGE_MIMES.has(normalizedMime)) {
    throw new Error("Unsupported image format. Allowed: JPG, PNG, WEBP, AVIF.");
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(0, 100);
  return uploadResumableWithProgress(
    `hero/${Date.now()}-${safeName}`,
    file,
    normalizedMime,
    onProgress,
  );
}
