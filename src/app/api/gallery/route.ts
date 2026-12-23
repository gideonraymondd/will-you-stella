const folderId = "1DuqKtd-078o0tBAaigJLfkgoT5igwoPk";
const LIST_TTL_MS = 5 * 60 * 1000;
const THUMB_SIZE = 800;

type DriveFile = { id: string; name: string; thumbnailLink?: string };

// Cache daftar file di memori server supaya tidak query Drive tiap request.
let listCache: { at: number; files: DriveFile[] } | null = null;
let listPending: Promise<DriveFile[]> | null = null;

async function fetchFileList(key: string): Promise<DriveFile[]> {
  const files: DriveFile[] = [];
  let token = "";
  do {
    const params = new URLSearchParams({
      key,
      q: `'${folderId}' in parents and trashed = false and mimeType contains 'image/'`,
      fields: "nextPageToken,files(id,name,thumbnailLink)",
      pageSize: "1000",
      orderBy: "name",
    });
    if (token) params.set("pageToken", token);
    const response = await fetch(`https://www.googleapis.com/drive/v3/files?${params}`, { cache: "no-store" });
    if (!response.ok) throw new Response(null, { status: response.status === 403 ? 403 : 502 });
    const data = (await response.json()) as { files?: DriveFile[]; nextPageToken?: string };
    files.push(...(data.files ?? []));
    token = data.nextPageToken ?? "";
  } while (token);
  return files;
}

async function getFileList(key: string): Promise<DriveFile[]> {
  if (listCache && Date.now() - listCache.at < LIST_TTL_MS) return listCache.files;
  if (!listPending) {
    listPending = fetchFileList(key)
      .then((files) => {
        listCache = { at: Date.now(), files };
        return files;
      })
      .finally(() => {
        listPending = null;
      });
  }
  try {
    return await listPending;
  } catch (error) {
    // Drive gagal tapi ada cache lama: pakai cache lama daripada galeri kosong.
    if (listCache) return listCache.files;
    throw error;
  }
}

export async function GET(request: Request) {
  const key = process.env.GOOGLE_DRIVE_API_KEY;
  if (!key) return Response.json({ error: "Google Drive API key belum diatur." }, { status: 503 });

  const url = new URL(request.url);
  const imageId = url.searchParams.get("image");
  const wantThumb = url.searchParams.get("size") === "thumb";
  if (imageId && !/^[a-zA-Z0-9_-]+$/.test(imageId)) return new Response(null, { status: 400 });

  let files: DriveFile[];
  try {
    files = await getFileList(key);
  } catch (error) {
    if (error instanceof Response) {
      return Response.json(
        { error: error.status === 403 ? "Google Drive menolak akses ke folder." : "Folder Drive belum dapat dibaca." },
        { status: error.status },
      );
    }
    return Response.json({ error: "Folder Drive belum dapat dibaca." }, { status: 502 });
  }

  if (!imageId) {
    return Response.json(
      { files: files.map(({ id, name }) => ({ id, name })) },
      { headers: { "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=600" } },
    );
  }

  const file = files.find((item) => item.id === imageId);
  if (!file) return new Response(null, { status: 404 });

  // Thumbnail kecil untuk kartu polaroid; file asli hanya diambil saat detail dibuka.
  if (wantThumb && file.thumbnailLink) {
    const thumb = await fetch(file.thumbnailLink.replace(/=s\d+$/, `=s${THUMB_SIZE}`)).catch(() => null);
    if (thumb?.ok) {
      return new Response(thumb.body, {
        headers: {
          "Content-Type": thumb.headers.get("Content-Type") ?? "image/jpeg",
          "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
        },
      });
    }
  }

  const params = new URLSearchParams({ key, alt: "media" });
  const image = await fetch(`https://www.googleapis.com/drive/v3/files/${imageId}?${params}`, { cache: "no-store" }).catch(() => null);
  if (!image?.ok) return new Response(null, { status: 502 });
  return new Response(image.body, {
    headers: {
      "Content-Type": image.headers.get("Content-Type") ?? "application/octet-stream",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  });
}
