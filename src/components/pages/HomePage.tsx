import { siteConfig } from "@/config/site";
import type { Page } from "@/data/navigation";

type Props = {
  setPage: (page: Page) => void;
};

export function HomePage({ setPage }: Props) {
  return (
    <>
            <div className="welcome-grid">
              <section className="welcome-copy">
                <p className="eyebrow"><span className="eyebrow-heart">✦</span> SEBUAH SURAT KECIL UNTUKMU</p>
                <h1>Hai, {siteConfig.recipientName}<span className="hello-flower"> ✿</span></h1>
                <p className="welcome-description">Aku menyimpan beberapa hal kecil di sini. Jelajahi pelan-pelan, ya—semuanya kubuat khusus untukmu.</p>
                {/* <div className="signature">Dengan banyak rasa sayang, <span>{siteConfig.senderName} ♡</span></div> */}
              </section>
              <section className="hero-art" aria-label="Ilustrasi surat dan bunga">
                <div className="sun-orb"/><span className="art-sparkle sparkle-one">✦</span><span className="art-sparkle sparkle-two">✧</span>
                <div className="hero-flower flower-a">✿</div><div className="hero-flower flower-b">✿</div><div className="hero-flower flower-c">✾</div>
                <div className="envelope"><div className="envelope-flap"/><div className="envelope-seal">♡</div><span>untukmu</span></div>
                <div className="hero-caption"><span className="caption-dot"/> sebuah kisah, dari aku untukmu</div>
              </section>
            </div>

            <section className="explore-section"><div className="section-heading explore-heading"><div><h2>Pilih kejutanmu</h2></div><span className="small-note">semua bisa dibuka kapan saja <span>♡</span></span></div>
              <div className="hub-grid">
                <button className="hub-card hub-scan" onClick={() => setPage("gifts")}><span className="hub-icon">▦</span><span className="hub-kicker">KADO FISIK</span><strong>Pindai hadiah</strong><span className="hub-description">Ada pesan rahasia di balik setiap kode.</span><span className="hub-arrow">↗</span></button>
                <button className="hub-card hub-jar" onClick={() => setPage("reasons")}><span className="hub-icon">♡</span><span className="hub-kicker">SEDIKIT DARI SERIBU</span><strong>Stoples alasan</strong><span className="hub-description">Satu alasan kecil, setiap kali kamu mau.</span><span className="hub-arrow">↗</span><span className="hub-decoration">✿</span></button>
                <button className="hub-card hub-gallery" onClick={() => setPage("gallery")}><span className="hub-icon">▧</span><span className="hub-kicker">KENANGAN KITA</span><strong>Galeri memori</strong><span className="hub-description">Beberapa momen yang ingin kusimpan.</span><span className="hub-arrow">↗</span></button>
                <button className="hub-card hub-booth" onClick={() => setPage("booth")}><span className="hub-icon">▣</span><span className="hub-kicker">SENYUM DULU</span><strong>Photobooth</strong><span className="hub-description">Buat satu foto kecil untuk hari ini.</span><span className="hub-arrow">↗</span></button>
              </div>
            </section>
          </>
  );
}
