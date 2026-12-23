"use client";

import { useState, type CSSProperties } from "react";
import { gifts } from "@/data/experience";
import { siteConfig } from "@/config/site";

export function GiftsPage() {
  const [openedCodes, setOpenedCodes] = useState<string[]>([]);
  const [focusedCode, setFocusedCode] = useState<string | null>(null);
  const focused = gifts.find((gift) => gift.code === focusedCode) ?? null;

  const handleClick = (code: string) => {
    if (!openedCodes.includes(code)) {
      setOpenedCodes((current) => [...current, code]);
      setFocusedCode(code);
      return;
    }
    setFocusedCode(focusedCode === code ? null : code);
  };

  return (
    <section className="page-panel gifts-panel">
      <div className="page-intro">
        <p className="eyebrow">LIMA KADO, LIMA ALASAN</p>
        <h1>Hadiah kecil untukmu<span> 🎀</span></h1>
        <p>Ketuk tanda tanya untuk membuka kadonya. {openedCodes.length} / {gifts.length} sudah terbuka.</p>
      </div>

      <div className="gift-grid">
        {gifts.map((gift, index) => {
          const opened = openedCodes.includes(gift.code);
          const isFocused = focused?.code === gift.code;
          return (
            <button
              key={gift.code}
              type="button"
              className={`gift-box ${opened ? "opened" : "locked"}${isFocused ? " focused" : ""}`}
              style={{ "--tilt": `${index % 2 ? 2 : -2}deg` } as CSSProperties}
              onClick={() => handleClick(gift.code)}
              aria-pressed={opened ? isFocused : undefined}
              aria-label={opened ? `Baca alasan kado ${gift.title}` : `Buka hadiah rahasia nomor ${index + 1}`}
            >
              <span className="gift-ribbon" aria-hidden="true" />
              {opened ? (
                <>
                  <span className="gift-emoji" aria-hidden="true">{gift.icon}</span>
                  <strong className="gift-title">{gift.title}</strong>
                  <small className="gift-hint">ketuk untuk baca ♡</small>
                </>
              ) : (
                <>
                  <span className="gift-emoji gift-mystery" aria-hidden="true">?</span>
                  <strong className="gift-title">Hadiah rahasia</strong>
                  <small className="gift-hint">ketuk untuk membuka</small>
                </>
              )}
            </button>
          );
        })}
      </div>

      {focused && (
        <article className="gift-note" key={focused.code}>
          <span className="gift-note-tape" aria-hidden="true" />
          <p className="eyebrow">DARI AKU, UNTUKMU ♡</p>
          <h2>{focused.icon} {focused.title}</h2>
          <p className="gift-note-text">{focused.reason}</p>
          <span className="gift-note-sign">— {siteConfig.senderName}</span>
        </article>
      )}
    </section>
  );
}
