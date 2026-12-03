import crypto from "node:crypto";
import dns from "node:dns/promises";
import net from "node:net";

export const OFFICIAL_CBSE_DOMAINS = [
  "www.cbse.gov.in",
  "cbse.gov.in",
  "cbseacademic.nic.in",
  "www.cbseacademic.nic.in",
  "ncert.nic.in",
  "www.ncert.nic.in",
] as const;

export const MAX_PDF_DOWNLOAD_BYTES = 25 * 1024 * 1024; // 25 MB safety limit
export const MAX_ZIP_DOWNLOAD_BYTES = 80 * 1024 * 1024; // 80 MB ZIP archive limit (official CBSE multi-set archives)

function isPrivateOrReservedIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split(".").map(Number);
    const [a, b] = parts;
    if (a === 10) return true;
    if (a === 127) return true;
    if (a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const norm = ip.toLowerCase();
    if (norm === "::1" || norm === "::") return true;
    if (norm.startsWith("fc") || norm.startsWith("fd")) return true;
    if (norm.startsWith("fe80")) return true;
    if (norm.startsWith("::ffff:")) {
      const mapped = norm.slice(7);
      return isPrivateOrReservedIp(mapped);
    }
    return false;
  }
  return true;
}

export function isOfficialCbseUrl(rawUrl: string): { valid: boolean; url?: URL; reason?: string } {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "https:") {
      return { valid: false, reason: "Only HTTPS official CBSE URLs are permitted." };
    }
    if (parsed.username || parsed.password) {
      return { valid: false, reason: "Credentialed URLs are not allowed." };
    }
    const host = parsed.hostname.toLowerCase();
    const allowed = OFFICIAL_CBSE_DOMAINS.some(
      (domain) => host === domain || host.endsWith(`.${domain}`)
    );
    if (!allowed) {
      return {
        valid: false,
        reason: `Domain "${host}" is not on the verified CBSE/NCERT allowlist.`,
      };
    }
    return { valid: true, url: parsed };
  } catch {
    return { valid: false, reason: "Malformed document URL." };
  }
}

export async function assertSafeRemoteHost(url: URL): Promise<void> {
  const host = url.hostname;
  if (net.isIP(host) && isPrivateOrReservedIp(host)) {
    throw new Error("SSRF_BLOCKED_IP");
  }
  try {
    const records = await dns.lookup(host, { all: true });
    if (records.length === 0) {
      throw new Error("DNS_RESOLUTION_EMPTY");
    }
    for (const rec of records) {
      if (isPrivateOrReservedIp(rec.address)) {
        throw new Error("SSRF_BLOCKED_PRIVATE_NETWORK");
      }
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("SSRF_")) {
      throw err;
    }
    // Allow fallback when offline DNS check isn't resolvable if host already matched strict allowlist
    throw new Error("DNS_LOOKUP_FAILED");
  }
}

export function hasPdfMagicHeader(bytes: Uint8Array): boolean {
  if (bytes.length < 5) return false;
  // %PDF-
  return (
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  );
}

export function hasZipMagicHeader(bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false;
  // PK\x03\x04
  return bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
}

export function sha256Hex(data: Uint8Array | string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

export function sanitizeZipEntryPath(entryPath: string): string | null {
  const cleaned = entryPath.replace(/\\/g, "/").replace(/^\/+/, "");
  if (!cleaned || cleaned.includes("..") || !cleaned.toLowerCase().endsWith(".pdf")) {
    return null;
  }
  return cleaned;
}
