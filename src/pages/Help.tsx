import { Link } from "react-router-dom";
import { WARD7_OFFICE } from "../data/wards";
import { requestTour } from "../lib/first-visit";

const FAQS = [
  {
    q: "How do I find my palika and ward?",
    a: "Use the Ward Explorer: choose province, district and local level, or type your tole or former VDC name (for example Chitapole or Gundu). It points you to the right ward office and its hearing day.",
    href: "/explorer",
    hrefLabel: "Open the Ward Explorer →",
  },
  {
    q: "What does “paid” mean on a contract?",
    a: "It is the share of the approved amount that has actually been paid out so far. Each bill is measured on site by the ward engineer first, then paid by the accounts section with a voucher number. It is not a measure of how much of the work is finished.",
    href: "/budget",
    hrefLabel: "See budget figures by province →",
  },
  {
    q: "Why is a contract marked behind schedule?",
    a: "The due date has passed and the contract is not complete. The amber line shows by how many days. The explanation and recovery note from the ward engineer publish on the contract page.",
    href: "/projects?status=behind",
    hrefLabel: "Contracts behind schedule →",
  },
  {
    q: "Can I ask the ward office a question?",
    a: "Yes — anyone can. Your name is not published. The question and the reply publish together on the contract page, normally within 3 working days. You can also raise it at the monthly public hearing.",
    href: "/ask",
    hrefLabel: "Ask the ward office →",
  },
  {
    q: "I think an amount or date is wrong. What happens?",
    a: "Published entries are never edited — corrections appear as new dated entries and the original stays on record. Ask the ward office with the contract ID and the figure you question; the correction, if needed, publishes the same way.",
    href: "/about",
    hrefLabel: "How corrections work →",
  },
  {
    q: "I am a contractor. Where do I claim a bill?",
    a: "Contractors sign in with the company email registered at agreement signing. Progress and bill claims go to the ward engineer for verification; verified amounts then move to Accounts for payment. You only ever see your own company's contracts.",
    href: "/contractor-login",
    hrefLabel: "Contractor Login →",
  },
  {
    q: "Where do staff sign in?",
    a: "Palika staff (ward, municipality, province and federal) sign in with the email issued by their local level. Staff publish agreements, measurements, bills and replies from the staff workspace.",
    href: "/login",
    hrefLabel: "Staff Login →",
  },
];

export default function Help() {
  return (
    <main>
      <div className="container" style={{ paddingBottom: 0 }}>
      <div className="page-head">
        <p className="eyebrow">Help &amp; FAQ</p>
        <h1 className="display" style={{ fontSize: 40, marginTop: 8 }}>Common questions.</h1>
        <p className="muted" style={{ margin: "12px 0 0", fontSize: 15, maxWidth: 640 }}>
          Finding a ward, reading the amounts, asking a question — and where contractors and staff sign in.{" "}
          <button type="button" className="linklike" onClick={requestTour}>
            New here? Take the tour →
          </button>
        </p>
      </div>

      </div>

      <section className="band band-white">
        <div className="container">
      <p className="eyebrow">Start here</p>
      <h2 className="display" style={{ fontSize: 28, marginTop: 8 }}>Which one are you?</h2>
      <div className="guide-grid" style={{ marginTop: 24 }}>
        {[
          {
            role: "Citizen",
            tone: "citizen",
            title: "I live here.",
            body: "Find your ward, follow a road or a tap stand near you, and ask the office a question. No account needed.",
            href: "/explorer",
            cta: "Find your ward →",
          },
          {
            role: "Ward staff",
            tone: "staff",
            title: "I work at the ward office.",
            body: "Measure bills, answer residents’ questions and publish records for your ward.",
            href: "/login",
            cta: "Open staff sign-in →",
          },
          {
            role: "Contractor",
            tone: "contractor",
            title: "I’m building a public work.",
            body: "Send progress and site photos, claim bills, and see when each one will be paid.",
            href: "/contractor-login",
            cta: "Open contractor sign-in →",
          },
        ].map((g) => (
          <div className="guide-card" key={g.role}>
            <span className={`who who-${g.tone}`}>{g.role}</span>
            <h3>{g.title}</h3>
            <p>{g.body}</p>
            <Link to={g.href} className="guide-link">{g.cta}</Link>
          </div>
        ))}
      </div>

      <div className="detail-grid">
        <div>
          {FAQS.map((f) => (
            <details key={f.q} className="faq-item">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
              <Link to={f.href} className="text-link" style={{ fontSize: 13, color: "var(--green)", textDecoration: "underline", textUnderlineOffset: 3 }}>
                {f.hrefLabel}
              </Link>
            </details>
          ))}
        </div>

        <div>
          <div className="office-panel" style={{ borderLeft: 0, paddingLeft: 0 }}>
            <h3>Still stuck?</h3>
            {[
              ["Ward 7 office", WARD7_OFFICE.address],
              ["Hours", WARD7_OFFICE.hours],
              ["Phone", WARD7_OFFICE.phone],
              ["Public hearing", WARD7_OFFICE.hearing],
            ].map(([k, v]) => (
              <div className="office-row" key={k}>
                <span className="k">{k}</span>
                <span className="val">{v}</span>
              </div>
            ))}
            <div className="office-secretary">
              Ward Secretary · {WARD7_OFFICE.secretary}
              <div style={{ marginTop: 10 }}>
                <Link to="/ask" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 4, fontSize: 13 }}>
                  Send a question instead →
                </Link>
              </div>
            </div>
          </div>

        </div>
      </div>
        </div>
      </section>

      <section className="band band-moss">
        <div className="container">
        <p className="eyebrow">Using this site</p>
        <h2 className="display" style={{ fontSize: 28, marginTop: 8 }}>Built for everyone.</h2>
        <div className="proof-grid" style={{ marginTop: 28 }}>
          {[
            ["Keyboard", "Every page works with keyboard only — Tab moves through links and fields, buttons say what they do."],
            ["Colour is never the only signal", "Late work is marked in amber and also written out in days. Progress bars always carry a percentage figure."],
            ["Big targets", "Buttons and inputs are at least 44px high, for touch screens and shaky hands alike."],
            ["Plain errors", "Errors say what happened and what to do next, in the same words as the rest of the page."],
          ].map(([k, v]) => (
            <div className="proof-tile" key={k}>
              <span className="l">{k}</span>
              <span style={{ fontSize: 14, lineHeight: 1.55 }}>{v}</span>
            </div>
          ))}
        </div>
        </div>
      </section>
    </main>
  );
}
