import type { Dispatch, SetStateAction } from "react";
import { siteConfig } from "@/config/site";
import type { Page } from "@/data/navigation";

type Props = {
  answer: "yes" | "time" | "";
  setAnswer: Dispatch<SetStateAction<"yes" | "time" | "">>;
  setPage: (page: Page) => void;
};

export function QuestionPage({ answer, setAnswer, setPage }: Props) {
  return (
    <section className="page-panel question-panel"><div className="question-stars"><span>✦</span><span>✧</span><span>✿</span><span>✦</span></div><div className="letter-card"><span className="letter-topline">SURAT ISTIMEWA &nbsp; · &nbsp; UNTUK {siteConfig.recipientName.toUpperCase()}</span><div className="wax-seal">♡</div><p className="eyebrow">DARI {siteConfig.senderName.toUpperCase()}, DENGAN TULUS</p>{answer ? <><div className="answer-icon">{answer === "yes" ? "💙" : "🌷"}</div><h1>{answer === "yes" ? "Terima kasih sudah memilihku." : "Tentu, ambil waktumu."}</h1><p className="letter-body">{answer === "yes" ? `Aku senang sekali, ${siteConfig.recipientName}. Semoga ini jadi awal banyak cerita baik yang kita tulis bersama.` : `Terima kasih sudah jujur, ${siteConfig.recipientName}. Apa pun jawabanmu nanti, aku tetap menghargaimu dan ingin kita selalu merasa nyaman.`}</p><span className="letter-signoff">Dengan sepenuh hati, {siteConfig.senderName} ♡</span></> : <><h1>{siteConfig.recipientName},<br/><em>mau jadi pacarku?</em></h1><p className="letter-body">Aku suka semua hal kecil tentangmu—cara kamu bercerita, tertawa, dan membuat hari-hariku terasa lebih hangat. Aku ingin terus mengenalmu dan membuat lebih banyak kenangan bersamamu.</p><p className="letter-question">Kalau kamu juga merasa nyaman, mau kita jalani cerita ini bersama?</p><div className="answer-buttons"><button className="button button-primary" onClick={() => setAnswer("yes")}>Iya, aku mau! <span>♡</span></button><button className="button button-soft" onClick={() => setAnswer("time")}>Beri aku waktu dulu ya <span>☺</span></button></div><p className="no-pressure">Apa pun jawabanmu, terima kasih sudah membaca surat ini.</p></>}<span className="letter-bottom-flower">✿</span></div><button className="back-home-link" onClick={() => { setAnswer(""); setPage("home"); }}>← Kembali ke jurnal</button></section>
  );
}
