import { useEffect, useState, type Dispatch, type SetStateAction, type RefObject } from "react";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { photoFrames, photoFilters } from "@/data/experience";
import { PhotoStrip } from "@/components/photo-strip";

type Props = {
  photo: string;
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

export function PhotoboothPage({ photo, setPhoto, setCameraError, setCameraOn, cameraOn, videoRef, canvasRef, selectedFrame, setSelectedFrame, selectedFilter, setSelectedFilter, cameraError, startCamera, capturePhoto }: Props) {
  const [capturing, setCapturing] = useState(false);
  const [settingsPage, setSettingsPage] = useState<"frame" | "filter">("frame");
  useEffect(() => {
    const sync = () => {
      const next = window.location.hash === "#booth/camera" && Boolean(sessionStorage.getItem("photo-strip-cells"));
      setCapturing(next);
      if (!next) setCameraOn(false);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [setCameraOn]);
  return (
    (
            <section className="page-panel booth-panel">
              <div className="page-intro centered">
                <p className="eyebrow">SEDIKIT KENANGAN HARI INI</p>
                <h1>Senyum dulu, {siteConfig.recipientName}<span> ☺</span></h1>
                <p>Satu foto kecil untuk disimpan di jurnalmu.</p>
              </div>
              <div className={capturing ? "booth-layout" : "booth-layout format-step"}>
                <div className="camera-frame" hidden={!capturing}>
                  <div className="camera-topline"><span>✦ &nbsp; FOTO KECIL HARI INI</span><button onClick={() => { setPhoto(""); setCameraError(""); setCameraOn(false); }}>↗</button></div>
                  {photo ? (
                    <Image className="captured-photo" src={photo} alt="Hasil foto photobooth" width={640} height={800} unoptimized/>
                  ) : cameraOn ? (
                    <div className={`camera-preview frame-${selectedFrame}`}>
                      <video ref={videoRef} autoPlay playsInline muted style={{ filter: photoFilters.find((filter) => filter.id === selectedFilter)?.css }}/>
                      <span className="camera-heart">♡</span><span className="frame-ornament" aria-hidden="true">{photoFrames.find((frame) => frame.id === selectedFrame)?.icon}</span>
                    </div>
                  ) : (
                    <div className={`camera-placeholder frame-${selectedFrame}`} style={{ filter: photoFilters.find((filter) => filter.id === selectedFilter)?.css }}>
                      <span className="camera-sun"/><span className="camera-cloud">☁</span><span className="camera-person">☺</span><small>ruang kecil untuk senyummu</small>
                    </div>
                  )}
                  <div className="camera-date">momen kecil hari ini <span>♡</span></div>
                  <canvas ref={canvasRef} className="hidden-canvas"/>
                </div>
                <div className="booth-controls">
                  {capturing && <><section className="booth-settings" aria-label="Pengaturan foto">
                  <div className="booth-settings-tabs" role="tablist" aria-label="Pengaturan foto">
                    <button role="tab" aria-selected={settingsPage === "frame"} onClick={() => setSettingsPage("frame")}>✿ Bingkai</button>
                    <button role="tab" aria-selected={settingsPage === "filter"} onClick={() => setSettingsPage("filter")}>✧ Filter</button>
                  </div>
                  {settingsPage === "frame" ? <div role="tabpanel">
                  <p className="eyebrow">PILIH BINGKAI</p>
                  <div className="frame-options">
                    {photoFrames.map((frame) => <button key={frame.id} className={selectedFrame === frame.id ? "frame-option selected" : "frame-option"} aria-pressed={selectedFrame === frame.id} disabled={Boolean(photo)} onClick={() => setSelectedFrame(frame.id)}><span style={{ color: frame.color }}>{frame.icon}</span>{frame.label}</button>)}
                  </div>
                  <button className="button button-soft settings-next" onClick={() => setSettingsPage("filter")}>Berikutnya · Filter →</button>
                  </div> : <div role="tabpanel">
                  <p className="eyebrow">PILIH FILTER</p>
                  <div className="filter-options">
                    {photoFilters.map((filter) => <button key={filter.id} className={selectedFilter === filter.id ? "filter-option selected" : "filter-option"} aria-pressed={selectedFilter === filter.id} disabled={Boolean(photo)} onClick={() => setSelectedFilter(filter.id)}><span className="filter-swatch" style={{ background: filter.swatch, filter: filter.css }}/><small>{filter.label}</small></button>)}
                  </div>
                  <button className="button button-soft settings-next" onClick={() => setSettingsPage("frame")}>← Bingkai</button>
                  </div>}
                  </section><p className="booth-helper">Bingkai dan filter diterapkan pada hasil foto.</p></>}
                  {cameraError && <p className="inline-message" role="status">{cameraError}</p>}
                  <PhotoStrip cameraOn={cameraOn} onStepChange={(next) => { setCapturing(next); window.location.hash = next ? "booth/camera" : "booth"; if (!next) setCameraOn(false); }} startCamera={() => { setPhoto(""); startCamera(); }} capturePhoto={capturePhoto}/>
                </div>
              </div>
            </section>
          )
  );
}
