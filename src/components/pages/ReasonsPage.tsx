"use client";

import { useState } from "react";
import { ReasonJar } from "@/components/reason-jar";
import { useReasonJar } from "@/components/use-reason-jar";
import { reasons } from "@/data/reasons";
import { siteConfig } from "@/config/site";

type Props = {
  reducedMotion: boolean;
};

export function ReasonsPage({ reducedMotion }: Props) {
  const total = reasons.length;
  const jar = useReasonJar(total);
  const [pickSerial, setPickSerial] = useState(0);
  const [openSection, setOpenSection] = useState<"taken" | "favorites" | null>(null);
  const taken = jar.picked.length;
  const remaining = total - taken;
  const current = jar.last;
  const isFavorite = current !== null && jar.favorites.includes(current);
  const tableItems = openSection === "favorites" ? jar.favorites : jar.picked;

  const toggleSection = (section: "taken" | "favorites") => {
    setOpenSection((current) => (current === section ? null : section));
  };

  const onPick = () => {
    if (jar.pick() === null) return;
    setPickSerial((serial) => serial + 1);
  };

  return (
    <section className="page-panel reasons-panel">
      <div className="page-intro centered">
        <p className="eyebrow">SEDIKIT DARI SERIBU</p>
        <h1>Stoples alasan,<br /><em>dan masih bertambah.</em></h1>
        <p>Satu catatan kecil untuk mengingatkanmu betapa berharganya dirimu.</p>
      </div>

      <div className="jar-layout">
        <ReasonJar
          onPick={onPick}
          reducedMotion={reducedMotion}
          capacity={total}
          remaining={remaining}
          taken={taken}
          pickSerial={pickSerial}
        />
        <div className="reason-card">
          <span className="note-tape" />
          <span className="reason-number">
            {current === null ? "BELUM ADA CATATAN" : `CATATAN KE-${String(taken).padStart(2, "0")} DARI ${total}`}
          </span>
          <p className="reason-text">{current === null ? "Ketuk stoples untuk mengambil alasan pertama." : `“${reasons[current]}”`}</p>
          <span className="reason-signature">— {siteConfig.senderName}, dengan sayang</span>
          <div className="reason-actions">
            <button className="button button-primary" onClick={onPick}>
              {remaining > 0 ? "Ambil alasan berikutnya" : "Isi ulang stoples"} <span>→</span>
            </button>
            <button
              className={isFavorite ? "favorite-button saved" : "favorite-button"}
              disabled={current === null}
              onClick={() => current !== null && jar.toggleFavorite(current)}
              aria-pressed={isFavorite}
            >
              {isFavorite ? "♥ Tersimpan" : "♡ Simpan"}
            </button>
          </div>
          <div className="reason-progress">
            <span>{taken} dari {total} alasan sudah terambil</span>
            <div className="progress-track"><span style={{ width: `${(taken / total) * 100}%` }} /></div>
          </div>
        </div>
      </div>

      <div className="stat-row">
        <button type="button" className={openSection === "taken" ? "stat-card active" : "stat-card"} onClick={() => toggleSection("taken")} aria-expanded={openSection === "taken"}>
          <span className="stat-label">Sudah diambil</span>
          <strong className="stat-count">{taken}</strong>
        </button>
        <div className="stat-card static">
          <span className="stat-label">Belum diambil</span>
          <strong className="stat-count">{remaining}</strong>
        </div>
        <button type="button" className={openSection === "favorites" ? "stat-card active" : "stat-card"} onClick={() => toggleSection("favorites")} aria-expanded={openSection === "favorites"}>
          <span className="stat-label">♥ Favorit</span>
          <strong className="stat-count">{jar.favorites.length}</strong>
        </button>
      </div>

      {openSection !== null && (
        <div className="reason-table-wrap">
          {tableItems.length === 0 ? (
            <p className="taken-empty">
              {openSection === "favorites" ? "Belum ada alasan yang kamu simpan sebagai favorit." : "Belum ada yang diambil. Semua masih di dalam stoples."}
            </p>
          ) : (
            <table className="reason-table">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Alasan</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {tableItems.map((index) => {
                  const favorite = jar.favorites.includes(index);
                  return (
                    <tr key={index} className={current === index ? "active" : undefined}>
                      <td className="reason-table-num">{String(index + 1).padStart(2, "0")}</td>
                      <td className="reason-table-text">{reasons[index]}</td>
                      <td className="reason-table-actions">
                        <button type="button" onClick={() => jar.setLast(index)} aria-label={`Baca alasan ${index + 1}`}>Baca</button>
                        <button
                          type="button"
                          className={favorite ? "taken-fav saved" : "taken-fav"}
                          onClick={() => jar.toggleFavorite(index)}
                          aria-pressed={favorite}
                          aria-label={favorite ? `Hapus favorit alasan ${index + 1}` : `Jadikan favorit alasan ${index + 1}`}
                        >
                          {favorite ? "♥" : "♡"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}
    </section>
  );
}
