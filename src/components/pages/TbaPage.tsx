import { siteConfig } from "@/config/site";

export function TbaPage() {
  return (
    <section className="page-panel question-panel">
      <div className="question-stars"><span>✦</span><span>✧</span><span>✿</span><span>✦</span></div>
      <div className="letter-card">
        <span className="letter-topline">SEGERA HADIR &nbsp; · &nbsp; UNTUK {siteConfig.recipientName.toUpperCase()}</span>
        <div className="wax-seal">♡</div>
        <p className="eyebrow">DARI {siteConfig.senderName.toUpperCase()}, DENGAN TULUS</p>
        <h1>Kejutan<br/><em>untukmu.</em></h1>
        <p className="letter-body">Masih ada hal kecil yang sedang aku siapkan khusus untukmu. Halaman ini akan terisi nanti, jadi sering-sering mampir ya.</p>
        <span className="letter-signoff">Dengan sepenuh hati, {siteConfig.senderName} ♡</span>
        <span className="letter-bottom-flower">✿</span>
      </div>
    </section>
  );
}
