import { siteConfig } from "@/config/site";

export function QuestionPage() {
  return (
    <section className="page-panel question-panel">
      <div className="question-stars"><span>✦</span><span>✧</span><span>✿</span><span>✦</span></div>
      <div className="letter-card">
        <span className="letter-topline">SURAT ISTIMEWA &nbsp; · &nbsp; UNTUK {siteConfig.recipientName.toUpperCase()}</span>
        <div className="wax-seal">♡</div>
        <p className="eyebrow">DARI {siteConfig.senderName.toUpperCase()}, DENGAN TULUS</p>
        <h1>Untuk pacarku<br/><em>tersayang.</em></h1>
        <p className="letter-body">sayang cuuuuuuu, cintacuuuuuuu makasih ya udah mau pilih aku jadi pacarkuuuuuuu, aku janji bahagiain kamu, senengin kamu, ga buat kamu sedih, dan belajar banyak buat kamu.</p>
        <p className="letter-body">trus saynggggg ak janji bakal ada buat kmau pas sedui senegn marah atau apapaun juga. AK bakal usahaion yang terbaik b uat kamu sayangggg, syg ku annti bantu ak untuk improve juga ya sygggggg.</p>
        <p className="letter-body letter-love">LOVE YOU SYANG KU , YANG PALING CWANTIKKK PWOLLLLLLLLLLL. PALING TAK LOVE PALING BAIK PALING PENGERTIAN PALNG LEBNGKAPPPPPPPPPPPPPPP , DIBORONG SMUAAAAAAAAAAA</p>
        <span className="letter-signoff">Dengan sepenuh hati, {siteConfig.senderName} ♡</span>
        <span className="letter-bottom-flower">✿</span>
      </div>
    </section>
  );
}
