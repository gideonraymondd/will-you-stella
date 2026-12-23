import { navigation, type Page } from "@/data/navigation";
import { siteConfig } from "@/config/site";

// const affectionateWords = ["bbybyyy", "Cayang", "cincacuuu", "cancicuuuuu", "loppp", "helehhh", "halohhh halohhh"];

export function Sidebar({ page, setPage }: { page: Page; setPage: (page: Page) => void }) {
  return (
    <aside className="sidebar">
      <button className="brand-lockup" onClick={() => setPage("home")} aria-label="Kembali ke beranda">
        <span className="brand-mark">♡</span>
        <span><strong>{siteConfig.appTitle}</strong><small>bwat cayangg cayang cuuu 🫶🫶</small></span>
      </button>
      <nav className="side-nav" aria-label="Menu utama">
        {navigation.map((item) => <button key={item.id} aria-current={page === item.id ? "page" : undefined} className={page === item.id ? "nav-item active" : "nav-item"} onClick={() => setPage(item.id)}><span className="nav-icon">{item.icon}</span>{item.label}{item.id === "question" && <span className="nav-sparkle">✦</span>}</button>)}
      </nav>
      <div className="sidebar-footer">
        <span className="tiny-flower" aria-hidden="true">✿ ♡ ✧</span>
        <p>Halohhh halohhh, {siteConfig.recipientName}! ♡</p>
        <div className="sidebar-words">
          {/* {affectionateWords.map((word) => <span key={word}>{word}</span>)} */}
        </div>
        <span>♡ dari {siteConfig.senderName}</span>
      </div>
    </aside>
  );
}
