import { useEffect, useState, type Dispatch, type SetStateAction, type RefObject } from "react";
import { siteConfig } from "@/config/site";
import { photoFrames, photoFilters } from "@/data/experience";
import { PhotoStrip } from "@/components/photo-strip";

type Props = {
  setPhoto: Dispatch<SetStateAction<string>>;
  setCameraError: Dispatch<SetStateAction<string>>;
  setCameraOn: Dispatch<SetStateAction<boolean>>;
  cameraOn: boolean;
  videoRef: RefObject<HTMLVideoElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  selectedFrame: (typeof photoFrames)[number]["id"];
  setSelectedFrame: Dispatch<SetStateAction<(typeof photoFrames)[number]["id"]>>;
  selectedFilter: (typeof photoFilters)[number]["id"];
  setSelectedFilter: Dispatch<SetStateAction<(typeof photoFilters)[number]["id"]>>;
  cameraError: string;
  startCamera: () => void;
  capturePhoto: () => string | undefined;
};

export function PhotoboothPage({ setPhoto, setCameraOn, cameraOn, videoRef, canvasRef, selectedFrame, setSelectedFrame, selectedFilter, setSelectedFilter, cameraError, startCamera, capturePhoto }: Props) {
  const [settingsPage, setSettingsPage] = useState<"frame" | "filter">("frame");

  useEffect(() => {
    const sync = () => {
      const inCamera = window.location.hash === "#booth/camera" && Boolean(sessionStorage.getItem("photo-strip-cells"));
      if (!inCamera) setCameraOn(false);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [setCameraOn]);

  // Kamera hidup di tahap 2. Video tetap ter-mount agar stream tidak putus saat pindah tahap.
  const liveView = (
    <div className="camera-live">
      {cameraOn ? (
        <video ref={videoRef} autoPlay playsInline muted />
      ) : (
        <div className="camera-off"><span>☺</span><small>Kamera belum aktif</small></div>
      )}
    </div>
  );

  const settings = (
    <section className="booth-settings" aria-label="Pengaturan foto">
      <div className="booth-settings-tabs" role="tablist" aria-label="Pengaturan foto">
        <button role="tab" aria-selected={settingsPage === "frame"} onClick={() => setSettingsPage("frame")}>✿ Bingkai</button>
        <button role="tab" aria-selected={settingsPage === "filter"} onClick={() => setSettingsPage("filter")}>✧ Filter</button>
      </div>
      {settingsPage === "frame" ? (
        <div role="tabpanel">
          <p className="eyebrow">PILIH BINGKAI</p>
          <div className="frame-options">
            {photoFrames.map((frame) => <button key={frame.id} className={selectedFrame === frame.id ? "frame-option selected" : "frame-option"} aria-pressed={selectedFrame === frame.id} onClick={() => setSelectedFrame(frame.id)}><span style={{ color: frame.color }}>{frame.icon}</span>{frame.label}</button>)}
          </div>
          <button className="button button-soft settings-next" onClick={() => setSettingsPage("filter")}>Berikutnya · Filter →</button>
        </div>
      ) : (
        <div role="tabpanel">
          <p className="eyebrow">PILIH FILTER</p>
          <div className="filter-options">
            {photoFilters.map((filter) => <button key={filter.id} className={selectedFilter === filter.id ? "filter-option selected" : "filter-option"} aria-pressed={selectedFilter === filter.id} onClick={() => setSelectedFilter(filter.id)}><span className="filter-swatch" style={{ background: filter.swatch, filter: filter.css }} /><small>{filter.label}</small></button>)}
          </div>
          <button className="button button-soft settings-next" onClick={() => setSettingsPage("frame")}>← Bingkai</button>
        </div>
      )}
    </section>
  );

  return (
    <section className="page-panel booth-panel">
      <div className="page-intro centered">
        <p className="eyebrow">SEDIKIT KENANGAN HARI INI</p>
        <h1>Senyum dulu, {siteConfig.recipientName}<span> ☺</span></h1>
        <p>Satu foto kecil untuk disimpan di jurnalmu.</p>
      </div>
      <canvas ref={canvasRef} className="hidden-canvas" />
      <div className="booth-layout format-step">
        <div className="booth-controls">
          {cameraError && <p className="inline-message" role="status">{cameraError}</p>}
          <PhotoStrip
            settings={settings}
            liveView={liveView}
            frameId={selectedFrame}
            filterId={selectedFilter}
            cameraOn={cameraOn}
            capturePhoto={capturePhoto}
            startCamera={() => { setPhoto(""); startCamera(); }}
            onStepChange={(next) => { window.location.hash = next ? "booth/camera" : "booth"; if (!next) setCameraOn(false); }}
          />
        </div>
      </div>
    </section>
  );
}
