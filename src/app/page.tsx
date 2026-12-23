"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { HomePage } from "@/components/pages/HomePage";
import { Sidebar } from "@/components/sidebar";
import { ScanPage } from "@/components/pages/ScanPage";
import { ReasonsPage } from "@/components/pages/ReasonsPage";
import { GalleryPage } from "@/components/pages/GalleryPage";
import { PhotoboothPage } from "@/components/pages/PhotoboothPage";
import { QuestionPage } from "@/components/pages/QuestionPage";
import { navigation, type Page } from "@/data/navigation";
import { gifts, photoFrames, photoFilters } from "@/data/experience";
import { reasons } from "@/data/reasons";
import { siteConfig } from "@/config/site";

type BarcodeDetectorLike = { detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]> };
type BarcodeDetectorConstructor = new (options: { formats: string[] }) => BarcodeDetectorLike;

export default function Home() {
  const [page, updatePage] = useState<Page>("home");
  const setPage = useCallback((destination: Page) => {
    window.location.hash = destination === "home" ? "" : destination;
    updatePage(destination);
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const syncPage = () => {
      const hash = window.location.hash.slice(1).split("/")[0];
      const destination = navigation.find((item) => item.id === hash)?.id ?? "home";
      updatePage(destination);
      window.scrollTo({ top: 0 });
    };
    const initialSync = window.setTimeout(syncPage, 0);
    window.addEventListener("hashchange", syncPage);
    return () => {
      window.clearTimeout(initialSync);
      window.removeEventListener("hashchange", syncPage);
    };
  }, []);
  const [reasonIndex, setReasonIndex] = useState(0);
  const [reasonCount, setReasonCount] = useState(14);
  const [favorite, setFavorite] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(1);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [giftCode, setGiftCode] = useState("");
  const [giftMessage, setGiftMessage] = useState("");
  const [openedGifts, setOpenedGifts] = useState<string[]>(["KADO-01", "KADO-02"]);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [scannerOn, setScannerOn] = useState(false);
  const [scannerError, setScannerError] = useState("");
  const [photo, setPhoto] = useState("");
  const [answer, setAnswer] = useState<"yes" | "time" | "">("");
  const [musicOn, setMusicOn] = useState(false);
  const [selectedFrame, setSelectedFrame] = useState<(typeof photoFrames)[number]["id"]>("cloud");
  const [selectedFilter, setSelectedFilter] = useState<(typeof photoFilters)[number]["id"]>("soft");
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scannerVideoRef = useRef<HTMLVideoElement>(null);

  const processGiftCode = useCallback((code: string) => {
    const normalized = code.trim().toUpperCase().match(/KADO-\d{2}/)?.[0] ?? code.trim().toUpperCase();
    const gift = gifts.find((item) => item.code === normalized);
    if (!gift) {
      setGiftMessage("Kode belum cocok. Coba periksa lagi tulisan pada kadonya ya.");
      return;
    }
    if (openedGifts.includes(gift.code)) {
      setGiftMessage(`${gift.title} sudah pernah dibuka. Pesan kecilnya tetap bisa kamu baca lagi 💙`);
      return;
    }
    setOpenedGifts((current) => [...current, gift.code]);
    setGiftMessage(`${gift.icon} ${gift.title} terbuka. Ada pesan manis menunggumu di dalamnya!`);
    setGiftCode("");
  }, [openedGifts]);

  function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Peramban ini belum mendukung akses kamera. Kamu tetap bisa lanjut tanpa membuat foto.");
      return;
    }
    setCameraError("");
    setCameraOn(true);
  }

  function startScanner() {
    const Detector = (window as Window & { BarcodeDetector?: BarcodeDetectorConstructor }).BarcodeDetector;
    if (!Detector) {
      setScannerError("Pemindaian kamera belum didukung di peramban ini. Masukkan kode hadiah secara manual ya.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setScannerError("Kamera tidak tersedia di perangkat ini. Masukkan kode hadiah secara manual ya.");
      return;
    }
    setScannerError("");
    setScannerOn(true);
  }

  useEffect(() => {
    if (!cameraOn || page !== "booth") return;
    let stream: MediaStream | undefined;
    let cancelled = false;

    navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false })
      .then((result) => {
        stream = result;
        if (cancelled) return result.getTracks().forEach((track) => track.stop());
        if (videoRef.current) videoRef.current.srcObject = result;
      })
      .catch(() => {
        setCameraError("Kamera belum bisa dibuka. Periksa izin kamera atau coba buka situs lewat HTTPS.");
        setCameraOn(false);
      });

    return () => {
      cancelled = true;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [cameraOn, page]);

  useEffect(() => {
    if (!scannerOn || page !== "scan") return;
    let stream: MediaStream | undefined;
    let timer: number | undefined;
    let cancelled = false;
    const mediaDevices = navigator.mediaDevices;
    const Detector = (window as Window & { BarcodeDetector?: BarcodeDetectorConstructor }).BarcodeDetector;
    if (!Detector) return;
    const detector = new Detector({ formats: ["qr_code"] });
    mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false })
      .then(async (result) => {
        stream = result;
        if (cancelled) return result.getTracks().forEach((track) => track.stop());
        const video = scannerVideoRef.current;
        if (video) {
          video.srcObject = result;
          await video.play().catch(() => undefined);
        }
        const inspectFrame = async () => {
          if (cancelled) return;
          const currentVideo = scannerVideoRef.current;
          if (currentVideo && currentVideo.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA) {
            try {
              const found = await detector.detect(currentVideo);
              if (found[0]?.rawValue) {
                setScannerOn(false);
                processGiftCode(found[0].rawValue);
                return;
              }
            } catch { /* Ignore frames the browser cannot decode. */ }
          }
          timer = window.setTimeout(inspectFrame, 450);
        };
        inspectFrame();
      })
      .catch(() => {
        setScannerError("Kamera belum bisa dibuka. Periksa izin kamera atau masukkan kode di bawah.");
        setScannerOn(false);
      });

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [scannerOn, page, processGiftCode]);

  function revealReason(next = false) {
    setReasonIndex((current) => next ? (current + 1) % reasons.length : Math.floor(Math.random() * reasons.length));
    setReasonCount((count) => Math.min(1000, count + 1));
    setFavorite(false);
  }

  function openGift(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    processGiftCode(giftCode);
  }

  function capturePhoto(saveSingle = true) {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !video.videoWidth) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.save();
    context.filter = photoFilters.find((filter) => filter.id === selectedFilter)?.css ?? "none";
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    context.restore();
    context.filter = "none";
    const frame = photoFrames.find((item) => item.id === selectedFrame);
    context.lineWidth = Math.max(7, canvas.width * 0.018);
    context.strokeStyle = frame?.color ?? "#ffffff";
    context.strokeRect(context.lineWidth, context.lineWidth, canvas.width - context.lineWidth * 2, canvas.height - context.lineWidth * 2);
    context.fillStyle = frame?.color ?? "#ffffff";
    context.font = `bold ${Math.max(24, canvas.width * 0.065)}px Georgia`;
    const ornament = selectedFrame === "daisy" ? "✿" : selectedFrame === "film" ? "✦" : selectedFrame === "postcard" ? "✉" : selectedFrame === "sparkle" ? "✦" : "♡";
    context.fillText(ornament, context.lineWidth * 2, context.lineWidth * 4);
    context.fillText(ornament, canvas.width - context.lineWidth * 5, context.lineWidth * 4);
    const result = canvas.toDataURL("image/jpeg", 0.92);
    if (saveSingle) {
      setPhoto(result);
      setCameraOn(false);
    }
    return result;
  }

  const openedCount = openedGifts.length;

  return (
    <main className={`app-shell ${reducedMotion ? "reduced-motion" : ""}`}>
      <Sidebar page={page} setPage={setPage}/>

      <section className="main-column">
        <header className="topbar">
          <div className="mobile-brand"><span className="brand-mark">♡</span><strong>{siteConfig.appTitle}</strong></div>
          <p className="topbar-date">SEBUAH HARI ISTIMEWA <span>·</span> TERTULIS UNTUKMU</p>
          <button className={musicOn ? "music-button playing" : "music-button"} onClick={() => setMusicOn(!musicOn)} aria-pressed={musicOn}><span>♫</span>{musicOn ? "Musik aktif" : "Putar lagu"}</button>
        </header>
        <nav className="mobile-nav" aria-label="Navigasi halaman">
          {navigation.map((item) => <button key={item.id} className={page === item.id ? "mobile-nav-item active" : "mobile-nav-item"} onClick={() => setPage(item.id)}><span>{item.icon}</span><small>{item.label}</small></button>)}
        </nav>

        <div className="content-wrap">
          {page === "home" && <HomePage setPage={setPage}/>}

          {page === "scan" && <ScanPage openedCount={openedCount} scannerOn={scannerOn} scannerVideoRef={scannerVideoRef} scannerError={scannerError} setScannerOn={setScannerOn} startScanner={startScanner} giftCode={giftCode} setGiftCode={setGiftCode} openGift={openGift} giftMessage={giftMessage} openedGifts={openedGifts}/>}

          {page === "reasons" && <ReasonsPage revealReason={revealReason} reducedMotion={reducedMotion} reasonCount={reasonCount} reasonIndex={reasonIndex} favorite={favorite} setFavorite={setFavorite} setReasonIndex={setReasonIndex}/>}

          {page === "gallery" && <GalleryPage reducedMotion={reducedMotion} setReducedMotion={setReducedMotion} galleryIndex={galleryIndex} setGalleryIndex={setGalleryIndex} musicOn={musicOn} setMusicOn={setMusicOn}/>}

          {page === "booth" && <PhotoboothPage photo={photo} setPhoto={setPhoto} setCameraError={setCameraError} setCameraOn={setCameraOn} cameraOn={cameraOn} videoRef={videoRef} canvasRef={canvasRef} selectedFrame={selectedFrame} setSelectedFrame={setSelectedFrame} selectedFilter={selectedFilter} setSelectedFilter={setSelectedFilter} cameraError={cameraError} startCamera={startCamera} capturePhoto={() => capturePhoto(false)}/>}

          {page === "question" && <QuestionPage answer={answer} setAnswer={setAnswer} setPage={setPage}/>}
        </div>
        <footer className="page-footer"><span>dibuat pelan-pelan, dengan sepenuh hati</span><span>♡</span><span>{siteConfig.senderName} → {siteConfig.recipientName}</span></footer>
      </section>
    </main>
  );
}
