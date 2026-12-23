import type { Dispatch, SetStateAction, RefObject, FormEvent } from "react";
import { gifts } from "@/data/experience";

type Props = {
  openedCount: number;
  scannerOn: boolean;
  scannerVideoRef: RefObject<HTMLVideoElement | null>;
  scannerError: string;
  setScannerOn: Dispatch<SetStateAction<boolean>>;
  startScanner: () => void;
  giftCode: string;
  setGiftCode: Dispatch<SetStateAction<string>>;
  openGift: (event: FormEvent<HTMLFormElement>) => void;
  giftMessage: string;
  openedGifts: string[];
};

export function ScanPage({ openedCount, scannerOn, scannerVideoRef, scannerError, setScannerOn, startScanner, giftCode, setGiftCode, openGift, giftMessage, openedGifts }: Props) {
  return (
    <section className="page-panel scan-panel"><div className="page-intro"><p className="eyebrow">HADIAH KECIL, PESAN BESAR</p><h1>Pindai kadonya<span> ♡</span></h1><p>Setiap hadiah menyimpan satu bagian kecil dari cerita ini.</p></div><div className="scanner-layout"><div className="scanner-card"><div className="scanner-topline"><span className="live-dot"/> PEMINDAI HADIAH <span className="scanner-count">{openedCount} / 5</span></div><div className={scannerOn ? "scanner-view scanning" : "scanner-view"}><video ref={scannerVideoRef} className={scannerOn ? "scanner-video" : "scanner-video hidden"} autoPlay playsInline muted/><div className="scanner-corner corner-tl"/><div className="scanner-corner corner-tr"/><div className="scanner-corner corner-bl"/><div className="scanner-corner corner-br"/>{!scannerOn && <span className="scan-gift-icon">▦</span>}<div className="scan-line"/><span className="scan-help">{scannerOn ? "Arahkan kamera ke kode QR hadiah" : "Kamera hanya aktif saat kamu siap"}</span></div><div className="privacy-note"><span>⌑</span><span>Kamera hanya digunakan untuk membaca kode. Tidak ada foto yang disimpan.</span></div><button className="button button-primary scanner-button" onClick={() => scannerOn ? setScannerOn(false) : startScanner()}>{scannerOn ? "Tutup kamera" : <>Buka kamera untuk scan <span>↗</span></>}</button>{scannerError && <p className="inline-message" role="status">{scannerError}</p>}<form className="code-form" onSubmit={openGift}><label htmlFor="gift-code">Atau masukkan kode hadiah</label><div className="code-input-row"><input id="gift-code" value={giftCode} onChange={(event) => setGiftCode(event.target.value)} placeholder="Contoh: KADO-03" maxLength={8}/><button className="button button-dark" type="submit">Buka hadiah</button></div></form>{giftMessage && <p className="inline-message" role="status">{giftMessage}</p>}</div><aside className="gift-list"><p className="eyebrow">DAFTAR HADIAH</p><h2>Jejak hadiahmu</h2>{gifts.map((gift) => { const opened = openedGifts.includes(gift.code); return <div className={opened ? "gift-list-item opened" : "gift-list-item"} key={gift.code}><span className="gift-list-icon">{opened ? gift.icon : "✧"}</span><span><strong>{opened ? gift.title : "Hadiah rahasia"}</strong><small>{opened ? "sudah terbuka · klik untuk mengenang" : "menunggu untuk ditemukan"}</small></span><span className="gift-status">{opened ? "✓" : "· · ·"}</span></div>; })}</aside></div></section>
  );
}
