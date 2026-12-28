import { Link } from "react-router-dom";
import { WARD7_OFFICE } from "../data/wards";

const FAQS = [
  {
    q: "How do I find my palika and ward?",
    a: "Use the Ward Explorer: choose province, district and local level, or type your tole or former VDC name (for example Chitapole or Gundu). It points you to the right ward office and its hearing day.",
    href: "/explorer",
    hrefLabel: "Open the Ward Explorer →",
  },
  {
    q: "What does “disbursed” mean?",
    a: "Disbursed is the share of the approved amount already paid through running bills — each bill is measured by the ward engineer first, then paid by Accounts with a voucher number. It is not a measure of physical progress on its own.",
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
    <main className="container" style={{ paddingBottom: 96 }}>
      <div className="page-head">
        <p className="eyebrow">Help &amp; FAQ</p>
        <h1 className="display" style={{ fontSize: 40, marginTop: 8 }}>Common questions.</h1>
        <p className="muted" style={{ margin: "12px 0 0", fontSize: 15, maxWidth: 640 }}>
          Finding a ward, reading the amounts, asking a question — and where contractors and staff sign in.
        </p>
      </div>

      <div className="detail-grid" style={{ marginTop: 32 }}>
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

          <h2 className="display" style={{ fontSize: 24, marginTop: 40 }}>Using this site.</h2>
          <div style={{ marginTop: 12 }}>
            {[
              ["Keyboard", "Every page works with keyboard only — Tab moves through links and fields, buttons say what they do."],
              ["Colour is never the only signal", "Late work is marked in amber and also written out in days. Progress bars always carry a percentage figure."],
              ["Big targets", "Buttons and inputs are at least 44px high, for touch screens and shaky hands alike."],
              ["Plain errors", "Errors say what happened and what to do next, in the same words as the rest of the page."],
            ].map(([k, v]) => (
              <div className="fact-row" key={k}>
                <span className="k">{k}</span>
                <span className="val" style={{ maxWidth: 330 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
