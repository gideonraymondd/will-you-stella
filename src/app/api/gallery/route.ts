const folderId = "1DuqKtd-078o0tBAaigJLfkgoT5igwoPk";

export async function GET(request: Request) {
  const key = process.env.GOOGLE_DRIVE_API_KEY;
  if (!key) return Response.json({ error: "Google Drive API key belum diatur." }, { status: 503 });

  const imageId = new URL(request.url).searchParams.get("image");
  if (imageId && !/^[a-zA-Z0-9_-]+$/.test(imageId)) return new Response(null, { status: 400 });

  const files: { id: string; name: string }[] = [];
  let token = "";
  do {
    const params = new URLSearchParams({
      key,
      q: `'${folderId}' in parents and trashed = false and mimeType contains 'image/'`,
      fields: "nextPageToken,files(id,name)",
      pageSize: "1000",
      orderBy: "name",
    });
    if (token) params.set("pageToken", token);
    const response = await fetch(`https://www.googleapis.com/drive/v3/files?${params}`, { cache: "no-store" }).catch(() => null);
    if (!response?.ok) return Response.json({ error: response?.status === 403 ? "Google Drive menolak akses ke folder." : "Folder Drive belum dapat dibaca." }, { status: 502 });
    const data = await response.json() as { files?: typeof files; nextPageToken?: string };
    files.push(...(data.files ?? []));
    token = data.nextPageToken ?? "";
  } while (token);

  if (imageId) {
    if (!files.some((file) => file.id === imageId)) return new Response(null, { status: 404 });
    const params = new URLSearchParams({ key, alt: "media" });
    const image = await fetch(`https://www.googleapis.com/drive/v3/files/${imageId}?${params}`, { cache: "no-store" }).catch(() => null);
    if (!image?.ok) return new Response(null, { status: 502 });
    return new Response(image.body, { headers: { "Content-Type": image.headers.get("Content-Type") ?? "application/octet-stream", "Cache-Control": "public, max-age=300" } });
  }

  return Response.json({ files });
}
