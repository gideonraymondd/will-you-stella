import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";

type Props = {
  reducedMotion: boolean;
  setReducedMotion: Dispatch<SetStateAction<boolean>>;
  galleryIndex: number;
  setGalleryIndex: Dispatch<SetStateAction<number>>;
  musicOn: boolean;
  setMusicOn: Dispatch<SetStateAction<boolean>>;
};

export function GalleryPage({ reducedMotion, setReducedMotion, galleryIndex, setGalleryIndex }: Props) {
  const [files, setFiles] = useState<{ id: string; name: string }[]>([]);
  const [status, setStatus] = useState("loading");
  const detailDialog = useRef<HTMLDialogElement>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/gallery", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Drive unavailable");
        return response.json() as Promise<{ files: { id: string; name: string }[] }>;
      })
      .then((data) => { setFiles(data.files); setGalleryIndex(0); setStatus("ready"); })
      .catch(() => { if (!controller.signal.aborted) setStatus("error"); });
    return () => controller.abort();
  }, [setGalleryIndex]);

  const index = files.length ? galleryIndex % files.length : 0;
  return (
    <section className="page-panel gallery-panel">
      <div className="gallery-heading">
        <div className="page-intro"><p className="eyebrow">KENANGAN YANG INGIN KUSIMPAN</p><h1>Jurnal kecil kita<span> ✿</span></h1><p>Beberapa momen sederhana yang terasa istimewa karena ada kamu.</p></div>
        <label className="motion-toggle"><input type="checkbox" checked={reducedMotion} onChange={(event) => setReducedMotion(event.target.checked)}/><span>Kurangi gerak 3D</span></label>
      </div>
      <a className="button button-soft" href="https://drive.google.com/drive/folders/1DuqKtd-078o0tBAaigJLfkgoT5igwoPk" target="_blank" rel="noopener noreferrer">Tambah foto di Google Drive ↗</a>
      {status === "loading" ? <p role="status">Memuat foto dari Drive…</p> : status === "error" ? <p role="status">Galeri belum bisa dibuka. Periksa konfigurasi Google Drive.</p> : !files.length ? <p>Belum ada foto di folder Drive.</p> : <>
        <div className="polaroid-stage">
          <button className="gallery-control previous" onClick={() => setGalleryIndex((index + files.length - 1) % files.length)} aria-label="Foto sebelumnya">←</button>
          <div className="polaroid-deck">{files.map((file, i) => {
            const offset = (i - index + files.length) % files.length;
            if (offset > 2 && offset !== files.length - 1) return null;
            const position = offset === files.length - 1 && offset !== 0 ? -1 : offset;
            return <button key={file.id} className={`polaroid ${offset === 0 ? "polaroid-active" : ""}`} style={{ transform: `translateX(${position * 75}px) translateY(${offset === 0 ? 0 : 12 + Math.abs(position) * 7}px) rotate(${position * 8}deg) scale(${offset === 0 ? 1 : 0.88})`, zIndex: offset === 0 ? 5 : 3 }} onClick={() => setGalleryIndex(i)} aria-label={`Pilih foto ${file.name}`}>
              {/* Drive images are served through the gallery endpoint. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="drive-photo" src={`/api/gallery?image=${encodeURIComponent(file.id)}&size=thumb`} alt={file.name} loading="lazy" decoding="async"/>
              <span className="polaroid-caption"><strong>{file.name}</strong><span className="polaroid-date">♡ &nbsp; DENGAN SAYANG</span></span>
            </button>;
          })}</div>
          <button className="gallery-control next" onClick={() => setGalleryIndex((index + 1) % files.length)} aria-label="Foto berikutnya">→</button>
        </div>
        <p className="placeholder-note">{index + 1} dari {files.length} foto · {files[index].name}</p>
        <button className="button button-soft gallery-detail-button" onClick={() => { setDetailOpen(true); detailDialog.current?.showModal(); }} aria-label="Lihat detail foto">🔍 <span>Lihat detail</span></button>
        <dialog ref={detailDialog} className="gallery-detail-dialog" onClose={() => setDetailOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) detailDialog.current?.close(); }}>
          <div className="gallery-detail-content">
            <button className="gallery-detail-close" onClick={() => detailDialog.current?.close()} aria-label="Tutup detail">×</button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {detailOpen && <img src={`/api/gallery?image=${encodeURIComponent(files[index].id)}`} alt={files[index].name} decoding="async"/>}
            <p>{files[index].name}</p>
          </div>
        </dialog>
      </>}
    </section>
  );
}
