"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { HomePage } from "@/components/pages/HomePage";
import { Sidebar } from "@/components/sidebar";
import { GiftsPage } from "@/components/pages/GiftsPage";
import { ReasonsPage } from "@/components/pages/ReasonsPage";
import { GalleryPage } from "@/components/pages/GalleryPage";
import { PhotoboothPage } from "@/components/pages/PhotoboothPage";
import { QuestionPage } from "@/components/pages/QuestionPage";
import { navigation, type Page } from "@/data/navigation";
import { photoFrames, photoFilters } from "@/data/experience";
import { siteConfig } from "@/config/site";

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
  const [galleryIndex, setGalleryIndex] = useState(1);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [photo, setPhoto] = useState("");
  const [answer, setAnswer] = useState<"yes" | "time" | "">("");
  const [musicOn, setMusicOn] = useState(false);
  const [selectedFrame, setSelectedFrame] = useState<(typeof photoFrames)[number]["id"]>("cloud");
  const [selectedFilter, setSelectedFilter] = useState<(typeof photoFilters)[number]["id"]>("soft");
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Peramban ini belum mendukung akses kamera. Kamu tetap bisa lanjut tanpa membuat foto.");
      return;
    }
    setCameraError("");
    setCameraOn(true);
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

          {page === "gifts" && <GiftsPage/>}

          {page === "reasons" && <ReasonsPage reducedMotion={reducedMotion}/>}

          {page === "gallery" && <GalleryPage reducedMotion={reducedMotion} setReducedMotion={setReducedMotion} galleryIndex={galleryIndex} setGalleryIndex={setGalleryIndex} musicOn={musicOn} setMusicOn={setMusicOn}/>}

          {page === "booth" && <PhotoboothPage photo={photo} setPhoto={setPhoto} setCameraError={setCameraError} setCameraOn={setCameraOn} cameraOn={cameraOn} videoRef={videoRef} canvasRef={canvasRef} selectedFrame={selectedFrame} setSelectedFrame={setSelectedFrame} selectedFilter={selectedFilter} setSelectedFilter={setSelectedFilter} cameraError={cameraError} startCamera={startCamera} capturePhoto={() => capturePhoto(false)}/>}

          {page === "question" && <QuestionPage answer={answer} setAnswer={setAnswer} setPage={setPage}/>}
        </div>
        <footer className="page-footer"><span>dibuat pelan-pelan, dengan sepenuh hati</span><span>♡</span><span>{siteConfig.senderName} → {siteConfig.recipientName}</span></footer>
      </section>
    </main>
  );
}
