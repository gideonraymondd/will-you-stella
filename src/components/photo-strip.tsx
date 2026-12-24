import { useEffect, useState, type ReactNode } from "react";
import { photoLayouts } from "@/data/photobooth-layouts";
import { photoFrames, photoFilters } from "@/data/experience";

type Step = "format" | "capture" | "style";

const sameCells = (a: number[], b: readonly number[]) => {
  const x = [...a].sort((p, q) => p - q);
  const y = [...b].sort((p, q) => p - q);
  return x.length === y.length && x.every((value, i) => value === y[i]);
};

function layoutOf(cells: number[]) {
  if (!cells.length) return { ordered: [] as number[], columns: 1, rows: 1, pos: () => ({ x: 0, y: 0 }) };
  const ordered = [...cells].sort((a, b) => a - b);
  const minColumn = Math.min(...ordered.map((n) => n % 5));
  const minRow = Math.min(...ordered.map((n) => Math.floor(n / 5)));
  const columns = Math.max(...ordered.map((n) => n % 5)) - minColumn + 1;
  const rows = Math.max(...ordered.map((n) => Math.floor(n / 5))) - minRow + 1;
  const pos = (n: number) => ({ x: n % 5 - minColumn, y: Math.floor(n / 5) - minRow });
  return { ordered, columns, rows, pos };
}

async function composeStrip(images: string[], layout: ReturnType<typeof layoutOf>, frameId: string, filterCss: string): Promise<string> {
  const pictures = await Promise.all(images.map((src) => new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  })));
  const canvas = document.createElement("canvas");
  const cell = 480, gap = 18, margin = 24, footer = 56;
  canvas.width = margin * 2 + layout.columns * cell + (layout.columns - 1) * gap;
  canvas.height = margin * 2 + layout.rows * cell + (layout.rows - 1) * gap + footer;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas tidak tersedia");
  const frame = photoFrames.find((item) => item.id === frameId);
  const ornament = frameId === "daisy" ? "✿" : frameId === "film" ? "✦" : frameId === "postcard" ? "✉" : frameId === "sparkle" ? "✦" : "♡";
  ctx.fillStyle = "#fffefa";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  pictures.forEach((image, i) => {
    const pos = layout.pos(layout.ordered[i]);
    const x = margin + pos.x * (cell + gap);
    const y = margin + pos.y * (cell + gap);
    const size = Math.min(image.width, image.height);
    ctx.save();
    ctx.filter = filterCss;
    ctx.drawImage(image, (image.width - size) / 2, (image.height - size) / 2, size, size, x, y, cell, cell);
    ctx.restore();
    ctx.filter = "none";
    const color = frame?.color ?? "#ffffff";
    ctx.strokeStyle = color;
    ctx.lineWidth = 10;
    ctx.strokeRect(x + 5, y + 5, cell - 10, cell - 10);
    ctx.fillStyle = color;
    ctx.font = "bold 36px Georgia";
    ctx.textAlign = "left";
    ctx.fillText(ornament, x + 14, y + 44);
    ctx.fillText(ornament, x + cell - 44, y + 44);
  });
  ctx.fillStyle = "#398bbd";
  ctx.font = "italic 22px Georgia";
  ctx.textAlign = "center";
  ctx.fillText("♡  Momen kecil kita  ♡", canvas.width / 2, canvas.height - 22);
  return canvas.toDataURL("image/jpeg", .94);
}

export function PhotoStrip({ capturePhoto, cameraOn, startCamera, onStepChange, settings, liveView, frameId, filterId }: {
  capturePhoto: () => string | undefined;
  cameraOn: boolean;
  startCamera: () => void;
  onStepChange: (capturing: boolean) => void;
  settings: ReactNode;
  liveView: ReactNode;
  frameId: string;
  filterId: string;
}) {
  const [cells, setCells] = useState<number[]>([0, 5, 10, 15]);
  const [step, setStep] = useState<Step>("format");
  const [slots, setSlots] = useState<(string | null)[]>([]);
  const [target, setTarget] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [download, setDownload] = useState("");
  const [zoomed, setZoomed] = useState(false);
  const [timer, setTimer] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [redoPick, setRedoPick] = useState(false);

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

  const { ordered } = layoutOf(cells);
  const total = ordered.length;
  const shotAt = (i: number) => slots[i] ?? null;
  const nextEmpty = ordered.findIndex((_, i) => !shotAt(i));
  const filled = ordered.filter((_, i) => shotAt(i)).length;
  const ready = total > 0 && nextEmpty === -1 && target === null;

  // Hasil strip disusun saat masuk tahap bingkai & filter, dan saat bingkai/filter diganti.
  useEffect(() => {
    if (step !== "style") return;
    const layout = layoutOf(cells);
    const filterCss = photoFilters.find((item) => item.id === filterId)?.css ?? "none";
    let cancelled = false;
    composeStrip(layout.ordered.map((_, i) => slots[i] as string), layout, frameId, filterCss)
      .then((url) => { if (!cancelled) setDownload(url); })
      .catch(() => { if (!cancelled) setDownload(""); });
    return () => { cancelled = true; };
  }, [step, slots, cells, frameId, filterId]);

  function toggle(n: number) {
    setCells((current) => current.includes(n) ? current.filter((cell) => cell !== n) : [...current, n]);
    reset();
  }

  function reset() {
    setSlots([]);
    setTarget(null);
    setSelected(null);
    setDownload("");
  }

  // Satu jepretan: mengisi kotak kosong berikutnya, atau kotak yang dipilih untuk retake.
  function take() {
    const shot = capturePhoto();
    if (!shot) return;
    const index = target ?? nextEmpty;
    if (index < 0) return;
    setSlots(ordered.map((_, i) => (i === index ? shot : shotAt(i))));
    setTarget(null);
  }

  // Timer: hitung mundur per detik, lalu jepret otomatis.
  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) { take(); setCountdown(null); return; }
    const timeout = window.setTimeout(() => setCountdown((current) => (current ?? 1) - 1), 1000);
    return () => window.clearTimeout(timeout);
  }, [countdown]);

  function shoot() {
    if (timer === 0) { take(); return; }
    setCountdown(timer);
  }

  function swap(a: number, b: number) {
    setSlots(ordered.map((_, i) => (i === a ? shotAt(b) : i === b ? shotAt(a) : shotAt(i))));
    setSelected(null);
  }

  function onSlotClick(i: number) {
    if (step === "style") {
      if (selected === null) setSelected(i);
      else if (selected === i) setSelected(null);
      else swap(selected, i);
      return;
    }
    setTarget((current) => (current === i ? null : i));
  }

  // Grid 5x5 tetap; kotak yang tidak dipilih tampil bolong (transparan).
  const grid = (renderSlot: (n: number, i: number) => ReactNode) => (
    <div className="strip-preview mini grid5">
      {Array.from({ length: 25 }, (_, n) => {
        const i = ordered.indexOf(n);
        return i < 0 ? <span key={n} className="mini-hole" /> : <span key={n} className="mini-cell">{renderSlot(n, i)}</span>;
      })}
    </div>
  );

  const miniGrid = grid((_, i) => {
    const shot = shotAt(i);
    const className = ["mini-slot", target === i ? "target" : "", selected === i && step === "style" ? "selected" : ""].filter(Boolean).join(" ");
    return (
      <button type="button" className={className} onClick={() => onSlotClick(i)} aria-label={`Kotak ${i + 1}${shot ? ", sudah terisi" : ", kosong"}`}>
        {shot ? <img src={shot} alt={`Foto ${i + 1}`} /> : <span>{i + 1}</span>}
      </button>
    );
  });

  return <section className="strip-panel">
    {/* Tahap 1: pilih layout */}
    <div hidden={step !== "format"}>
      <div className="format-presets" role="group" aria-label="Pola cepat">
        {photoLayouts.map((layout) => {
          const active = sameCells(cells, layout.cells);
          return <button key={layout.id} type="button" className={active ? "preset-chip active" : "preset-chip"} aria-pressed={active} onClick={() => { setCells([...layout.cells]); reset(); }}>{layout.label}</button>;
        })}
      </div>
      <div className="format-grid">
        <div className="format-col">
          <p className="eyebrow">1. PILIH KOTAK</p>
          <p className="booth-helper">Ketuk kotak untuk menambah atau menghapus foto.</p>
          <div className="strip-picker">
            {Array.from({ length: 25 }, (_, i) => {
              const col = i % 5 + 1, row = Math.floor(i / 5) + 1;
              const active = cells.includes(i);
              return <button key={i} type="button" className={active ? "strip-cell active" : "strip-cell"} aria-label={`Kolom ${col}, baris ${row}`} aria-pressed={active} onClick={() => toggle(i)} />;
            })}
          </div>
          <p className="booth-helper" aria-live="polite">{total} foto dipilih</p>
        </div>
        <div className="format-col">
          <p className="eyebrow">2. PREVIEW</p>
          {grid((_, i) => <span className="mini-label">♡ {i + 1}</span>)}
        </div>
      </div>
      <button disabled={!total} className="button button-primary strip-next" onClick={() => { sessionStorage.setItem("photo-strip-cells", JSON.stringify(cells)); setStep("capture"); onStepChange(true); }}>Lanjut ke kamera →</button>
    </div>

    {/* Tahap 2: kamera, preview foto, jepret */}
    <div hidden={step !== "capture"} className="capture-view">
      <div className="capture-head">
        <button className="text-button" onClick={() => { setStep("format"); onStepChange(false); reset(); }}>← Ubah format</button>
        <span className="booth-helper">Foto {filled} / {total}</span>
      </div>
      {liveView}
      <p className="eyebrow">PREVIEW FOTO</p>
      <div className="countdown-wrap">
        {miniGrid}
        {countdown !== null && <span className="countdown" aria-live="assertive">{countdown}</span>}
      </div>
      <p className="booth-helper" aria-live="polite">
        {target !== null ? `Jepret untuk mengganti kotak ${target + 1}.` : "Ketuk kotak untuk retake."}
      </p>
      <div className="timer-row" role="group" aria-label="Timer">
        {[0, 3, 5, 10].map((sec) => (
          <button key={sec} type="button" className={timer === sec ? "preset-chip active" : "preset-chip"} aria-pressed={timer === sec} disabled={countdown !== null} onClick={() => setTimer(sec)}>
            {sec === 0 ? "Tanpa timer" : `${sec} detik`}
          </button>
        ))}
      </div>
      <div className="booth-actions">
        {cameraOn
          ? <button className="button button-primary" onClick={shoot} disabled={countdown !== null}>{countdown !== null ? "Bersiap…" : "Jepret"}</button>
          : <button className="button button-primary" onClick={startCamera}>Aktifkan kamera</button>}
        {target !== null && <button className="button button-soft" onClick={() => setTarget(null)}>Batal retake</button>}
      </div>
      {ready && <button className="button button-primary strip-next" onClick={() => setStep("style")}>Lanjut ke bingkai & filter →</button>}
    </div>

    {/* Tahap 3: bingkai, filter, preview strip */}
    <div hidden={step !== "style"} className="style-view">
      <div className="capture-head">
        <button className="text-button" onClick={() => { setRedoPick(false); setStep("capture"); }}>← Kembali ke foto</button>
        <span className="booth-helper">Bingkai & filter</span>
      </div>
      {settings}
      <p className="eyebrow">HASIL AKHIR</p>
      {download ? (
        <button type="button" className="strip-thumb" onClick={() => setZoomed(true)} aria-label="Perbesar hasil strip">
          <img className="strip-final" src={download} alt="Hasil strip photobooth" />
          <span className="strip-thumb-hint">ketuk untuk perbesar</span>
        </button>
      ) : <p className="booth-helper">Menyusun strip…</p>}
      <div className="booth-actions">
        {download && <a className="button button-primary" href={download} download="photobooth.jpg">Unduh strip ↓</a>}
        {download && <button className="button button-soft" onClick={() => setZoomed(true)}>Preview strip</button>}
        <button className="button button-soft" onClick={() => setRedoPick(true)}>Ulangi</button>
      </div>
      {redoPick && (
        <div className="redo-picker">
          <p className="eyebrow">ULANGI FOTO</p>
          <p className="booth-helper">Ketuk foto yang mau diulangi.</p>
          {grid((_, i) => {
            const shot = shotAt(i);
            return (
              <button type="button" className="mini-slot" aria-label={`Ulangi kotak ${i + 1}`} onClick={() => { setTarget(i); setRedoPick(false); setStep("capture"); }}>
                {shot ? <img src={shot} alt={`Foto ${i + 1}`} /> : <span>{i + 1}</span>}
              </button>
            );
          })}
          <div className="booth-actions">
            <button className="button button-soft" onClick={() => setRedoPick(false)}>Batal</button>
            <button className="button button-soft" onClick={() => { reset(); setRedoPick(false); setStep("capture"); }}>Ulangi semua</button>
          </div>
        </div>
      )}
      {zoomed && download && (
        <div className="zoom-overlay" role="dialog" aria-modal="true" aria-label="Pratinjau hasil foto" onClick={() => setZoomed(false)}>
          <img src={download} alt="Hasil strip photobooth diperbesar" />
          <span className="zoom-hint">ketuk untuk menutup</span>
        </div>
      )}
    </div>
  </section>;
}
