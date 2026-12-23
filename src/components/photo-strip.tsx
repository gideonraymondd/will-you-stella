import { useEffect, useState } from "react";

export function PhotoStrip({ capturePhoto, cameraOn, startCamera, onStepChange }: {
  capturePhoto: () => string | undefined;
  cameraOn: boolean;
  startCamera: () => void;
  onStepChange: (capturing: boolean) => void;
}) {
  const [cells, setCells] = useState<number[]>([0, 5, 10, 15]);
  const [step, setStep] = useState<"format" | "capture">("format");
  const [shots, setShots] = useState<string[]>([]);
  const [download, setDownload] = useState("");
  useEffect(() => {
    const sync = () => {
      if (window.location.hash !== "#booth/camera") { setStep("format"); return; }
      try {
        const saved: unknown = JSON.parse(sessionStorage.getItem("photo-strip-cells") ?? "null");
        if (!Array.isArray(saved) || !saved.length || !saved.every((n) => Number.isInteger(n) && n >= 0 && n < 25)) throw new Error("Invalid layout");
        setCells(saved);
        setStep("capture");
      } catch {
        window.location.hash = "booth";
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const ordered = [...cells].sort((a, b) => a - b);
  const minColumn = ordered.length ? Math.min(...ordered.map((n) => n % 5)) : 0;
  const minRow = ordered.length ? Math.min(...ordered.map((n) => Math.floor(n / 5))) : 0;
  const columns = ordered.length ? Math.max(...ordered.map((n) => n % 5)) - minColumn + 1 : 1;
  const rows = ordered.length ? Math.max(...ordered.map((n) => Math.floor(n / 5))) - minRow + 1 : 1;
  const total = ordered.length;
  const position = (n: number) => ({ x: n % 5 - minColumn, y: Math.floor(n / 5) - minRow });

  function toggle(n: number) {
    setCells((current) => current.includes(n) ? current.filter((cell) => cell !== n) : [...current, n]);
    reset();
  }

  async function compose(images: string[]) {
    const pictures = await Promise.all(images.map((src) => new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new window.Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = src;
    })));
    const canvas = document.createElement("canvas");
    const cell = 480, gap = 18, margin = 24, footer = 56;
    canvas.width = margin * 2 + columns * cell + (columns - 1) * gap;
    canvas.height = margin * 2 + rows * cell + (rows - 1) * gap + footer;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#fffefa";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    pictures.forEach((image, i) => {
      const pos = position(ordered[i]);
      const x = margin + pos.x * (cell + gap);
      const y = margin + pos.y * (cell + gap);
      const size = Math.min(image.width, image.height);
      ctx.drawImage(image, (image.width - size) / 2, (image.height - size) / 2, size, size, x, y, cell, cell);
    });
    ctx.fillStyle = "#398bbd";
    ctx.font = "italic 22px Georgia";
    ctx.textAlign = "center";
    ctx.fillText("♡  Momen kecil kita  ♡", canvas.width / 2, canvas.height - 22);
    setDownload(canvas.toDataURL("image/jpeg", .94));
  }

  function take() {
    const shot = capturePhoto();
    if (!shot) return;
    const next = [...shots, shot];
    setShots(next);
    if (next.length === total) void compose(next).catch(() => setDownload(""));
  }

  function reset() { setShots([]); setDownload(""); }

  return <section className="strip-panel">
    {step === "format" ? <>
    <p className="eyebrow">1. PILIH FORMAT FOTO</p>
    <p className="booth-helper">Klik setiap kotak yang ingin diisi foto. Kamu bisa memilih pola diagonal.</p>
    <div className="strip-picker">
      {Array.from({ length: 25 }, (_, i) => {
        const col = i % 5 + 1, row = Math.floor(i / 5) + 1;
        const active = cells.includes(i);
        return <button key={i} type="button" className={active ? "strip-cell active" : "strip-cell"} aria-label={`Kolom ${col}, baris ${row}`} aria-pressed={active} onClick={() => toggle(i)}/>;
      })}
    </div>
    <p className="booth-helper" aria-live="polite">{total} foto dipilih</p>
    <p className="eyebrow">2. PREVIEW STRIP</p>
    <div className="strip-preview" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`, aspectRatio: `${columns} / ${rows}` }}>
      {ordered.map((n, i) => <span key={n} style={{ gridColumn: position(n).x + 1, gridRow: position(n).y + 1 }}>♡ {i + 1}</span>)}
    </div>
    <button disabled={!total} className="button button-primary strip-next" onClick={() => { sessionStorage.setItem("photo-strip-cells", JSON.stringify(cells)); setStep("capture"); onStepChange(true); }}>Lanjut ke kamera →</button>
    </> : <>
    <button className="text-button" onClick={() => { setStep("format"); onStepChange(false); reset(); }}>← Ubah format</button>
    <p className="eyebrow">AMBIL FOTO</p>
    <p className="booth-helper">Foto {shots.length} / {total}</p>
    <div className="strip-preview" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`, aspectRatio: `${columns} / ${rows}` }}>
      {ordered.map((n, i) => <div key={n} style={{ gridColumn: position(n).x + 1, gridRow: position(n).y + 1 }}>{shots[i] ? <img src={shots[i]} alt={`Foto ${i + 1}`}/> : <span>{i + 1}</span>}</div>)}
    </div>
    <div className="booth-actions">
      {download ? <a className="button button-primary" href={download} download="photobooth.jpg">Unduh strip ↓</a> : <button className="button button-primary" onClick={cameraOn ? take : startCamera}>{cameraOn ? "Ambil foto berikutnya" : "Aktifkan kamera"}</button>}
      {shots.length > 0 && <button className="button button-soft" onClick={reset}>Ulangi</button>}
    </div>
    </>}
  </section>;
}
