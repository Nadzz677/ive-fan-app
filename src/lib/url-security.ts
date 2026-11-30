const MAX_URL_LENGTH = 2048;

function isPrivateOrReservedIpv4(a: number, b: number, c: number, d: number): boolean {
  if ([a, b, c, d].some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  if (a === 0 || a === 10 || a === 127) return true; // 0.0.0.0/8, 10.0.0.0/8, 127.0.0.0/8
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
  if (a === 169 && b === 254) return true; // Link-local / cloud metadata 169.254.0.0/16
  if (a === 172 && b >= 16 && b <= 31) return true; // RFC1918 172.16.0.0/12
  if (a === 192 && b === 0 && c === 0) return true; // IETF protocol assignments 192.0.0.0/24
  if (a === 192 && b === 168) return true; // RFC1918 192.168.0.0/16
  if (a === 198 && (b === 18 || b === 19)) return true; // Benchmarking 198.18.0.0/15
  if (a >= 224) return true; // Multicast 224.0.0.0/4 & Reserved 240.0.0.0/4
  return false;
}

/**
 * Checks whether a hostname resolves to a loopback, private, link-local, or cloud metadata address.
 */
function isPrivateOrLoopbackHost(rawHost: string): boolean {
  const host = rawHost
    .trim()
    .toLowerCase()
    .replace(/^\[|\]$/g, "")
    .replace(/\.+$/, "");
  if (!host) return true;

  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "0.0.0.0"
  ) {
    return true;
  }

  // IPv6 loopback, unspecified, link-local (fe80::/10), ULA (fc00::/7), multicast (ff00::/8),
  // and IPv4-mapped IPv6 addresses (::ffff:a.b.c.d or normalized ::ffff:xxxx:xxxx)
  if (host.includes(":")) {
    if (
      host === "::1" ||
      host === "::" ||
      /^fe[89ab][0-9a-f]:/.test(host) ||
      /^f[cd][0-9a-f]{2}:/.test(host) ||
      /^ff[0-9a-f]{2}:/.test(host)
    ) {
      return true;
    }

    const mappedHex = host.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
    if (mappedHex?.[1] && mappedHex[2]) {
      const hi = Number.parseInt(mappedHex[1], 16);
      const lo = Number.parseInt(mappedHex[2], 16);
      return isPrivateOrReservedIpv4((hi >> 8) & 0xff, hi & 0xff, (lo >> 8) & 0xff, lo & 0xff);
    }

    const mappedDotted = host.match(/^::ffff:(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (mappedDotted) {
      return isPrivateOrReservedIpv4(
        Number(mappedDotted[1]),
        Number(mappedDotted[2]),
        Number(mappedDotted[3]),
        Number(mappedDotted[4]),
      );
    }

    return false;
  }

  // IPv4 private / loopback / link-local / CGNAT / multicast / reserved ranges
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    return isPrivateOrReservedIpv4(
      Number(ipv4Match[1]),
      Number(ipv4Match[2]),
      Number(ipv4Match[3]),
      Number(ipv4Match[4]),
    );
  }

  return false;
}

/**
 * Strictly validates that a URL uses `https:` on a public hostname (or an optional safe local `/...` path).
 * Blocks `http:`, `javascript:`, `data:`, `blob:`, `file:`, credentials-in-URL, and private/loopback IPs.
 */
export function sanitizeHttpsUrl(
  raw?: string | null,
  options?: { allowRelative?: boolean },
): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_URL_LENGTH) return null;

  // Reject ASCII control characters
  for (let i = 0; i < trimmed.length; i++) {
    const code = trimmed.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) return null;
  }

  if (options?.allowRelative && trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    if (trimmed.includes("..") || trimmed.includes("\\")) return null;
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    if (parsed.username || parsed.password) return null;
    if (isPrivateOrLoopbackHost(parsed.hostname)) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Validates optional Admin CMS URL fields. Empty strings are permitted (clears field);
 * non-empty strings must be valid public `https://` URLs.
 */
export function validateAdminHttpsInput(
  raw: string,
  fieldLabel: string,
): { ok: true; value: string } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, value: "" };
  const safe = sanitizeHttpsUrl(trimmed);
  if (!safe) {
    return {
      ok: false,
      error: `${fieldLabel} must be a valid public https:// URL.`,
    };
  }
  return { ok: true, value: safe };
}
