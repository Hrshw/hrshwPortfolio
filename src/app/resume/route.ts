import { NextRequest, NextResponse } from "next/server";

// ---------------------------------------------------------------------------
// /resume — Auto-updating Google Drive resume redirector
//
// Two automatic update workflows (zero code edits or redeploy needed):
//  1. Zero-config (works immediately): Keep your resume at the same Drive file
//     and upload updates via Drive → Right-click → File information →
//     Manage versions → Upload new version. The file ID stays identical and
//     every visitor immediately gets the newest PDF.
//  2. Auto-latest from Drive folder: Set GOOGLE_DRIVE_API_KEY in .env / Vercel.
//     Whenever you upload a brand-new PDF into the configured Drive folder,
//     this route queries Drive API v3 (cached 5 min) and redirects to the
//     most recently modified PDF automatically.
//
// Supports `/resume` (Google Drive PDF viewer) and `/resume?download=1`
// (direct PDF download).
// ---------------------------------------------------------------------------

const DEFAULT_FILE_ID = "1Hc52anxyy7h5-v2OYCaR6nOfh4Vki9ya";
const DEFAULT_FOLDER_ID = "1JCToReJnvR0eViyceI2nkjQ7TBtZK40B";

interface DriveFilesResponse {
  files?: {
    id: string;
    name: string;
    modifiedTime?: string;
  }[];
}

async function resolveLatestResumeFileId(): Promise<string> {
  const fallbackId = process.env.RESUME_DRIVE_FILE_ID?.trim() || DEFAULT_FILE_ID;
  const apiKey = process.env.GOOGLE_DRIVE_API_KEY?.trim();
  const folderId = process.env.RESUME_DRIVE_FOLDER_ID?.trim() || DEFAULT_FOLDER_ID;

  if (!apiKey || !folderId) {
    return fallbackId;
  }

  try {
    const q = `'${folderId}' in parents and mimeType='application/pdf' and trashed=false`;
    const params = new URLSearchParams({
      q,
      orderBy: "modifiedTime desc",
      pageSize: "1",
      fields: "files(id,name,modifiedTime)",
      key: apiKey,
    });

    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
      { next: { revalidate: 300 } }
    );

    if (!res.ok) return fallbackId;

    const data = (await res.json()) as DriveFilesResponse;
    const latestId = data.files?.[0]?.id;
    return latestId || fallbackId;
  } catch {
    return fallbackId;
  }
}

export async function GET(request: NextRequest) {
  const fileId = await resolveLatestResumeFileId();
  const isDownload = request.nextUrl.searchParams.get("download") === "1";

  const targetUrl = isDownload
    ? `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`
    : `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/view?usp=sharing`;

  const response = NextResponse.redirect(targetUrl, 307);
  response.headers.set("Cache-Control", "no-store, max-age=0");
  return response;
}
