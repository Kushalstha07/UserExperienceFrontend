import { Link } from "react-router-dom";

const STEPS = [
  { n: "01", title: "Agreement published", desc: "The contract, quantities and rate analysis go online the day they are signed.", actor: "Office of the CAO" },
  { n: "02", title: "Contractor submits progress", desc: "The firm reports work completed and submits its bill claim with site photos.", actor: "Contractor" },
  { n: "03", title: "Work measured", desc: "The ward engineer measures work on site and enters it in the measurement book.", actor: "Engineer" },
  { n: "04", title: "Bill paid", desc: "Accounts pays the verified amount and publishes the voucher number.", actor: "Accounts Section" },
  { n: "05", title: "Register updated", desc: "The row changes the next morning. Earlier entries are never edited.", actor: "CivicTrack" },
];

const SOURCES = [
  { what: "Agreement & rate analysis", from: "Office of the CAO", when: "Day the contract is signed" },
  { what: "Progress & bill claims", from: "Contractor (firm workspace)", when: "Weekly / per running bill" },
  { what: "Measurement book", from: "Ward engineer", when: "On-site measurement, same week" },
  { what: "Bills, retention & vouchers", from: "Accounts Section", when: "When payment is made" },
  { what: "Site photos", from: "Contractor, verified by engineer", when: "Verified batch, same morning" },
  { what: "Citizen questions & replies", from: "Ward office", when: "Reply within 3 working days" },
  { what: "Hearing minutes", from: "Ward secretary", when: "Week after each hearing" },
];

export default function About() {
  return (
    <main>
      <div className="container" style={{ paddingBottom: 48 }}>
      <div className="page-head">
        <p className="eyebrow">About CivicTrack · How this record is made</p>
        <h1 className="display" style={{ fontSize: 44, marginTop: 8 }}>Public money, published plainly.</h1>
        <p className="muted" style={{ margin: "14px 0 0", fontSize: 15, maxWidth: 680 }}>
          CivicTrack is the public register of works contracts for every local level in Nepal — province,
          district, palika and ward. Each contract shows who builds it, what was approved, what has been paid,
          and who signed each step.
        </p>
      </div>

      <div className="summary-strip">
        <span>7 provinces</span>
        <span>·</span>
        <span>77 districts</span>
        <span>·</span>
        <span>753 local levels</span>
        <span>·</span>
        <span>12,480 contracts · FY 2081/82</span>
      </div>

      </div>

      <section className="band band-moss">
        <div className="container">
        <p className="eyebrow">The record</p>
        <h2 className="display" style={{ fontSize: 32, marginTop: 8 }}>How a bill becomes public.</h2>
        <p className="muted" style={{ margin: "10px 0 0", fontSize: 15 }}>Five steps, each one dated and signed.</p>
        <div className="process-grid numbered">
          {STEPS.map((s) => (
            <div className="process-step" key={s.n}>
              <div className="node">{s.n}</div>
              <div className="body">
                <span className="t">{s.title}</span>
                <p className="d">{s.desc}</p>
                <span className="actor">{s.actor}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      </section>

      <section className="band band-white">
        <div className="container">
        <p className="eyebrow">Sources</p>
        <h2 className="display" style={{ fontSize: 28, marginTop: 8 }}>Where every row comes from.</h2>
        <div className="table-wrap" style={{ marginTop: 20 }}>
          <table className="data data-fixed">
            <colgroup>
              <col style={{ width: "34%" }} /><col style={{ width: "33%" }} /><col style={{ width: "33%" }} />
            </colgroup>
            <thead>
              <tr><th>Record</th><th>Published by</th><th>When</th></tr>
            </thead>
            <tbody>
              {SOURCES.map((s) => (
                <tr key={s.what}>
                  <td style={{ fontWeight: 500 }}>{s.what}</td>
                  <td>{s.from}</td>
                  <td className="muted">{s.when}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      </section>

      <section className="band band-paper">
        <div className="container">
        <div className="detail-grid">
        <div>
          <p className="eyebrow">Rules of the record</p>
          <h2 className="display" style={{ fontSize: 28, marginTop: 8 }}>Never edited. Only corrected.</h2>
          <p className="muted" style={{ fontSize: 15, lineHeight: 1.7, marginTop: 14 }}>
            Published entries are never edited. If a quantity was wrong, a correction is published as a new entry
            and the original stays visible — for example the RB-3 asphalt correction on SBM/2079/W7-014
            (1,920 m² revised to 1,850 m², 2082-02-06).
          </p>
          <p className="muted" style={{ fontSize: 15, lineHeight: 1.7, marginTop: 12 }}>
            A contractor&rsquo;s claim is not a measurement. Progress and bills publish only after the ward
            engineer verifies them on site, and payments publish with voucher numbers from Accounts.
          </p>
        </div>
        <div>
          <p className="eyebrow">Reading the numbers</p>
          <h2 className="display" style={{ fontSize: 28, marginTop: 8 }}>Amounts, dates, places.</h2>
          <div style={{ marginTop: 16 }}>
            {[
              ["Amounts", "Nepalese rupees, Indian digit grouping (Rs 1,48,60,000)"],
              ["Dates", "Ball dates as published by the palika (BS, e.g. 2082-02-14)"],
              ["Places", "Province → District → Local level → Ward, with former VDC areas kept searchable"],
              ["Progress", "Share of the approved amount paid so far, with the due date"],
              ["Late work", "Marked in amber with days behind schedule — the only alert colour used"],
            ].map(([k, v]) => (
              <div className="fact-row" key={k}>
                <span className="k">{k}</span>
                <span className="val" style={{ maxWidth: 340 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
        </div>
      </section>

      <section className="band band-moss">
        <div className="container">
        <div className="rule" />
        <div style={{ display: "flex", gap: 28, marginTop: 28, flexWrap: "wrap" }}>
          <Link to="/projects" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 4, fontSize: 14 }}>
            Browse the register →
          </Link>
          <Link to="/hearings" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 4, fontSize: 14 }}>
            Public hearings &amp; notices →
          </Link>
          <Link to="/help" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 4, fontSize: 14 }}>
            Help &amp; FAQ →
          </Link>
          <Link to="/ask" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 4, fontSize: 14 }}>
            Ask the ward office →
          </Link>
          <Link to="/documents" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 4, fontSize: 14 }}>
            Documents &amp; open data →
          </Link>
          <Link to="/compare" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 4, fontSize: 14 }}>
            Compare contracts →
          </Link>
        </div>
        <p className="hint" style={{ marginTop: 20 }}>
          Public records are published under CC BY 4.0. Last published 2082-02-14, 09:12.
        </p>
      </div>
      </section>
    </main>
  );
}
