import JSZip from "jszip";
import {
  assertSafeRemoteHost,
  hasPdfMagicHeader,
  hasZipMagicHeader,
  isOfficialCbseUrl,
  MAX_PDF_DOWNLOAD_BYTES,
  MAX_ZIP_DOWNLOAD_BYTES,
  sanitizeZipEntryPath,
  sha256Hex,
} from "./security";
import type { ExamClassLevel, ExamResourceRecord } from "./types";
export {
  OFFICIAL_CBSE_SOURCE_REGISTRY,
  type OfficialCbseSourceEndpoint,
} from "./source-registry";

const FETCH_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
  Accept: "application/pdf,application/zip,text/html,*/*;q=0.8",
};

const pdfMemoryCache = new Map<string, { bytes: Uint8Array; sha256: string; cachedAt: number }>();
const CACHE_TTL_MS = 30 * 60 * 1000;

async function readBoundedResponse(response: Response, maxBytes: number): Promise<Uint8Array> {
  const contentLength = Number(response.headers.get("content-length") || "0");
  if (contentLength > maxBytes) {
    throw new Error(`REMOTE_FILE_TOO_LARGE:${contentLength}`);
  }
  const buf = new Uint8Array(await response.arrayBuffer());
  if (buf.byteLength > maxBytes) {
    throw new Error(`REMOTE_FILE_TOO_LARGE:${buf.byteLength}`);
  }
  return buf;
}

/**
 * SSRF-guarded fetch of an official CBSE PDF or PDF inside a CBSE ZIP archive.
 * Enforces HTTPS domain allowlist, private-IP DNS check, max size limits,
 * and PDF/ZIP magic header validation.
 */
export async function fetchOfficialPdfBytes(params: {
  downloadUrl: string;
  zipEntryPath?: string;
}): Promise<{ bytes: Uint8Array; sha256: string; resolvedEntry?: string }> {
  const check = isOfficialCbseUrl(params.downloadUrl);
  if (!check.valid || !check.url) {
    throw new Error(check.reason || "INVALID_CBSE_URL");
  }

  const cacheKey = `${params.downloadUrl}::${params.zipEntryPath || ""}`;
  const cached = pdfMemoryCache.get(cacheKey);
  if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    return { bytes: cached.bytes, sha256: cached.sha256, resolvedEntry: params.zipEntryPath };
  }

  await assertSafeRemoteHost(check.url);

  const isZip = check.url.pathname.toLowerCase().endsWith(".zip");
  const maxBytes = isZip ? MAX_ZIP_DOWNLOAD_BYTES : MAX_PDF_DOWNLOAD_BYTES;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);
  try {
    const res = await fetch(check.url.toString(), {
      headers: FETCH_HEADERS,
      redirect: "manual",
      signal: controller.signal,
    });

    if (res.status >= 300 && res.status < 400) {
      throw new Error("REDIRECT_BLOCKED_FOR_SECURITY");
    }
    if (!res.ok) {
      throw new Error(`UPSTREAM_HTTP_${res.status}`);
    }

    const raw = await readBoundedResponse(res, maxBytes);

    let pdfBytes: Uint8Array;
    let resolvedEntry = params.zipEntryPath;

    if (isZip) {
      if (!hasZipMagicHeader(raw)) {
        throw new Error("INVALID_ZIP_MAGIC_HEADER");
      }
      const zip = await JSZip.loadAsync(raw);
      let targetPath = params.zipEntryPath ? sanitizeZipEntryPath(params.zipEntryPath) : null;

      if (!targetPath) {
        const candidates = Object.values(zip.files)
          .filter((f) => !f.dir && f.name.toLowerCase().endsWith(".pdf") && !f.name.includes(".."))
          .map((f) => f.name)
          .sort();
        targetPath = candidates[0] || null;
      }

      if (!targetPath || !zip.files[targetPath]) {
        throw new Error("ZIP_PDF_ENTRY_NOT_FOUND");
      }

      const extracted = await zip.files[targetPath].async("uint8array");
      if (extracted.byteLength > MAX_PDF_DOWNLOAD_BYTES) {
        throw new Error("EXTRACTED_PDF_TOO_LARGE");
      }
      if (!hasPdfMagicHeader(extracted)) {
        throw new Error("INVALID_PDF_MAGIC_HEADER");
      }
      pdfBytes = extracted;
      resolvedEntry = targetPath;
    } else {
      if (!hasPdfMagicHeader(raw)) {
        throw new Error("INVALID_PDF_MAGIC_HEADER");
      }
      pdfBytes = raw;
    }

    const digest = sha256Hex(pdfBytes);
    if (pdfMemoryCache.size > 24) {
      const oldestKey = pdfMemoryCache.keys().next().value;
      if (oldestKey) pdfMemoryCache.delete(oldestKey);
    }
    pdfMemoryCache.set(cacheKey, { bytes: pdfBytes, sha256: digest, cachedAt: Date.now() });

    return { bytes: pdfBytes, sha256: digest, resolvedEntry };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Live discovery probe of an official CBSE HTML index page (used by /api/exam-intelligence/ingest).
 */
export async function discoverLiveOfficialLinks(params: {
  sourceUrl: string;
  classLevel: ExamClassLevel;
  subjectId: string;
  subjectName: string;
}): Promise<ExamResourceRecord[]> {
  const check = isOfficialCbseUrl(params.sourceUrl);
  if (!check.valid || !check.url) {
    throw new Error(check.reason || "UNTRUSTED_SOURCE_URL");
  }
  await assertSafeRemoteHost(check.url);

  const res = await fetch(check.url.toString(), {
    headers: FETCH_HEADERS,
    redirect: "manual",
  });
  if (!res.ok) {
    throw new Error(`DISCOVERY_HTTP_${res.status}`);
  }
  const html = await res.text();
  const hrefMatches = [...html.matchAll(/href\s*=\s*["']([^"']+\.(?:pdf|zip))["']/gi)];
  const token = params.subjectName.toLowerCase().split(" ")[0] || "";
  const now = new Date().toISOString();
  const out: ExamResourceRecord[] = [];
  const seen = new Set<string>();

  for (const m of hrefMatches) {
    const rawHref = m[1];
    let abs: URL;
    try {
      abs = new URL(rawHref, check.url);
    } catch {
      continue;
    }
    const hrefCheck = isOfficialCbseUrl(abs.toString());
    if (!hrefCheck.valid) continue;
    const fname = abs.pathname.split("/").pop() || "";
    if (token && !fname.toLowerCase().includes(token)) continue;
    if (seen.has(abs.toString())) continue;
    seen.add(abs.toString());

    const yearMatch = abs.pathname.match(/20\d{2}/);
    const examYear = yearMatch ? Number(yearMatch[0]) : 2026;
    const isMs = /(-|_|\b)ms\b/i.test(fname) || abs.pathname.includes("marking-scheme");
    const isSqp = abs.pathname.toLowerCase().includes("sqp");

    out.push({
      documentId: `live-${params.subjectId}-${sha256Hex(abs.toString()).slice(0, 10)}`,
      title: `${params.subjectName} (${params.classLevel}) — ${fname}`,
      classLevel: params.classLevel,
      subjectId: params.subjectId,
      subjectName: params.subjectName,
      medium: /_hi\b/i.test(fname) ? "Hindi" : "English",
      academicYear: `${examYear - 1}-${String(examYear).slice(-2)}`,
      examinationYear: examYear,
      examinationType: isMs
        ? "official_marking_scheme"
        : isSqp
          ? "official_sample_paper"
          : "main_board_paper",
      setOrPaperCode: fname,
      sourceOrganization: "Central Board of Secondary Education (CBSE)",
      originalSourceUrl: check.url.toString(),
      downloadUrl: abs.toString(),
      copyrightOrLicense: "Official CBSE Public Academic Archive",
      fileFormat: abs.pathname.toLowerCase().endsWith(".zip") ? "zip" : "pdf",
      processingStatus: "discovered",
      ocrStatus: "pending",
      verificationStatus: "official_cbse_verified",
      dateCollected: now,
    });
  }

  return out;
}
