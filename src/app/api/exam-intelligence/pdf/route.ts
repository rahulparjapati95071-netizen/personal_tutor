import { NextResponse } from "next/server";
import { getResourceById } from "@/lib/exam-intelligence/question-store";
import { fetchOfficialPdfBytes } from "@/lib/exam-intelligence/resource-collector";
import { isOfficialCbseUrl } from "@/lib/exam-intelligence/security";
import { checkRateLimit } from "@/lib/security/rate-limit";

/**
 * GET /api/exam-intelligence/pdf?documentId=... or ?url=...&entry=...
 * SSRF-guarded official CBSE PDF proxy and on-the-fly ZIP entry extractor.
 */
export async function GET(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local-student";
  const rate = checkRateLimit({
    key: `exam-pdf:${ip}`,
    maxRequests: 30,
    windowMs: 60_000,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many PDF requests. Please wait a moment." },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(request.url);
  const documentId = searchParams.get("documentId")?.trim();
  const rawUrl = searchParams.get("url")?.trim();
  const entry = searchParams.get("entry")?.trim() || undefined;

  let downloadUrl = rawUrl || "";
  let zipEntryPath = entry;

  if (documentId) {
    const resource = getResourceById(documentId);
    if (!resource || !resource.downloadUrl) {
      return NextResponse.json(
        { error: "Requested CBSE document was not found in the registry." },
        { status: 404 }
      );
    }
    downloadUrl = resource.downloadUrl;
    zipEntryPath = zipEntryPath || resource.zipEntryPath;
  }

  if (!downloadUrl) {
    return NextResponse.json(
      { error: "Missing documentId or official url parameter." },
      { status: 400 }
    );
  }

  const check = isOfficialCbseUrl(downloadUrl);
  if (!check.valid) {
    return NextResponse.json(
      { error: check.reason || "Blocked untrusted PDF URL." },
      { status: 403 }
    );
  }

  try {
    const { bytes, sha256 } = await fetchOfficialPdfBytes({
      downloadUrl,
      zipEntryPath,
    });

    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": "inline",
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
        "X-Content-Type-Options": "nosniff",
        "X-Document-SHA256": sha256,
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "PDF_FETCH_FAILED";
    const status = msg.startsWith("SSRF_") ? 403 : 502;
    return NextResponse.json(
      { error: `Unable to load official CBSE PDF (${msg}).` },
      { status }
    );
  }
}
