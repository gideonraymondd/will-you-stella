import type { Dispatch, SetStateAction } from "react";
import { ReasonJar } from "@/components/reason-jar";
import { reasons } from "@/data/reasons";
import { siteConfig } from "@/config/site";

type Props = {
  revealReason: (next?: boolean) => void;
  reducedMotion: boolean;
  reasonCount: number;
  reasonIndex: number;
  favorite: boolean;
  setFavorite: Dispatch<SetStateAction<boolean>>;
  setReasonIndex: Dispatch<SetStateAction<number>>;
};

export function ReasonsPage({ revealReason, reducedMotion, reasonCount, reasonIndex, favorite, setFavorite, setReasonIndex }: Props) {
  return (
    <section className="page-panel reasons-panel"><div className="page-intro centered"><p className="eyebrow">SEDIKIT DARI SERIBU</p><h1>Seribu alasan,<br/><em>dan masih bertambah.</em></h1><p>Satu catatan kecil untuk mengingatkanmu betapa berharganya dirimu.</p></div><div className="jar-layout"><ReasonJar onPick={() => revealReason()} reducedMotion={reducedMotion}/><div className="reason-card"><span className="note-tape"/><span className="reason-number">CATATAN KE-{String(reasonCount).padStart(3, "0")}</span><p className="reason-text">“{reasons[reasonIndex]}”</p><span className="reason-signature">— {siteConfig.senderName}, dengan sayang</span><div className="reason-actions"><button className="button button-primary" onClick={() => revealReason(true)}>Ambil alasan berikutnya <span>→</span></button><button className={favorite ? "favorite-button saved" : "favorite-button"} onClick={() => setFavorite(!favorite)} aria-pressed={favorite}>{favorite ? "♥ Tersimpan" : "♡ Simpan"}</button></div><div className="reason-progress"><span>{reasonCount} dari 1000 alasan terbuka</span><div className="progress-track"><span style={{ width: `${Math.min(reasonCount / 10, 100)}%` }}/></div></div></div></div><div className="yesterday-note"><span>☼</span><span><strong>Catatan kemarin</strong><small>Alasan yang kamu buka terakhir tetap tersimpan di sini.</small></span><button onClick={() => setReasonIndex((reasonIndex + reasons.length - 1) % reasons.length)}>Baca lagi ↗</button></div></section>
  );
}
