import { type FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CONTRACTS } from "../data/contracts";
import { WARD7_OFFICE } from "../data/wards";
import { formatRs, photoSrc } from "../lib/format";
import { fetchContracts } from "../lib/api";
import type { Contract } from "../data/types";

const STEPS = [
  { n: "01", title: "Agreement published", desc: "The contract, quantities and rate analysis go online the day they are signed.", actor: "Office of the CAO" },
  { n: "02", title: "Contractor submits", desc: "The firm reports work completed and claims its running bill with site photos.", actor: "Contractor" },
  { n: "03", title: "Work measured", desc: "The ward engineer measures work on site and enters it in the measurement book.", actor: "Engineer, Ward 7" },
  { n: "04", title: "Bill paid", desc: "Each running bill is paid and published with its voucher number.", actor: "Accounts Section" },
  { n: "05", title: "Register updated", desc: "The row changes the next morning. Earlier entries are never edited.", actor: "CivicTrack" },
];

export default function Home() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [question, setQuestion] = useState("");
  const [sent, setSent] = useState(false);

  const [contracts, setContracts] = useState<Contract[]>(CONTRACTS);
  useEffect(() => {
    let cancelled = false;
    fetchContracts().then((rows) => {
      if (!cancelled && rows) setContracts(rows);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  const byCode = (code: string) => contracts.find((c) => c.code === code) ?? CONTRACTS.find((c) => c.code === code)!;

  const flagship = byCode("SBM/2079/W7-014");
  const school = byCode("SBM/2080/W11-007");
  const water = byCode("SBM/2080/W3-221");
  const heritage = byCode("BKT/2081/W4-052");

  function onSearch(e: FormEvent) {
    e.preventDefault();
    navigate(q.trim() ? `/projects?q=${encodeURIComponent(q.trim())}` : "/projects");
  }

  function onAsk(e: FormEvent) {
    e.preventDefault();
    if (question.trim()) setSent(true);
  }

  return (
    <main>
      <section className="container">
        <div className="hero-grid">
          <div className="hero-left">
            <p className="eyebrow">Public works · Every local level in Nepal</p>
            <h1 className="display">Every rupee spent on your street, on record.</h1>
            <p className="sub">See the contract, the money, and who signed it off.</p>
            <form onSubmit={onSearch}>
              <div className="search-combo">
                <input
                  className="input"
                  placeholder="Search a contract, ward, or contractor"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  aria-label="Search a contract, ward, or contractor"
                />
                <button className="btn-black" type="submit">Search</button>
              </div>
              <div className="hint">e.g. SBM/2079/W7-014 · any palika · any ward</div>
            </form>
            <Link to="/projects" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 4, width: "fit-content" }}>
              Browse contracts in all 7 provinces →
            </Link>
          </div>

          <div>
            <img className="hero-photo" src={photoSrc(flagship.photo)} alt="Ward 7 road rehabilitation" />
            <div className="photo-caption">
              <div className="row1">
                <span>{flagship.code}</span>
                <span>Bagmati · Bhaktapur · Ward 7</span>
              </div>
              <p className="title">{flagship.title}</p>
              <p className="loc">Suryabinayak Municipality · Former VDC Chitapole</p>
              <div className="barwrap">
                <div className="bar"><i style={{ width: `${flagship.disbursedPct}%` }} /></div>
                <div className="bar-meta">
                  <span>{flagship.disbursedPct}% disbursed</span>
                  <span>Due {flagship.dueDate}</span>
                </div>
              </div>
              <div className="foot">
                <span className="mono">Verified {flagship.verifiedDate} · 4 site photos</span>
                <Link to={`/contracts/${flagship.id}`} className="text-link" style={{ fontSize: 14 }}>Open record →</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container section" style={{ paddingTop: 8 }}>
        <div className="works-head">
          <div>
            <p className="eyebrow">Works across Nepal</p>
            <h2 className="display" style={{ marginTop: 8 }}>What wards are building.</h2>
            <p className="muted" style={{ margin: "10px 0 0" }}>Photographed on site, in every province. Updated after each sign-off.</p>
          </div>
          <Link to="/projects" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 4, fontSize: 13 }}>
            Full register (12,480 contracts) →
          </Link>
        </div>

        <div className="works-grid">
          <Link to={`/contracts/${school.id}`} className="related-item" style={{ textDecoration: "none" }}>
            <img className="work-photo" src={photoSrc(school.photo)} alt={school.title} style={{ height: 520 }} />
            <div className="work-cap">
              <span className="id">{school.code} · Suryabinayak · Ward 11</span>
              <span className="t" style={{ fontSize: 20 }}>{school.title}</span>
              <span className="m">{formatRs(school.approvedRs)} approved · {school.disbursedPct}% disbursed</span>
              <span className="v">Verified {school.verifiedDate}</span>
            </div>
          </Link>

          <div>
            <Link to={`/contracts/${water.id}`} className="related-item" style={{ textDecoration: "none" }}>
              <img className="work-photo" src={photoSrc(water.photo)} alt={water.title} style={{ aspectRatio: "16 / 9", height: "auto" }} />
              <div className="work-cap">
                <span className="id">{water.code} · Suryabinayak · Ward 3</span>
                <span className="t" style={{ fontSize: 15 }}>{water.title}</span>
                <span className="m" style={{ fontSize: 12 }}>{formatRs(water.approvedRs)} approved · {water.disbursedPct}% disbursed</span>
                <span style={{ fontSize: 11, color: "var(--amber)" }}>{water.behindDays} days behind schedule</span>
              </div>
            </Link>

            <div className="rule stack-rule" />

            <Link to={`/contracts/${heritage.id}`} className="related-item" style={{ textDecoration: "none" }}>
              <img className="work-photo" src={photoSrc(heritage.photo)} alt={heritage.title} style={{ aspectRatio: "16 / 9", height: "auto" }} />
              <div className="work-cap">
                <span className="id">{heritage.code} · Bhaktapur Metropolitan · Ward 4</span>
                <span className="t" style={{ fontSize: 15 }}>{heritage.title}</span>
                <span className="m" style={{ fontSize: 12 }}>{formatRs(heritage.approvedRs)} approved · {heritage.disbursedPct}% disbursed</span>
                <span className="v">Verified {heritage.verifiedDate}</span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <section className="container section" style={{ paddingTop: 8 }}>
        <p className="eyebrow">The record</p>
        <h2 className="display" style={{ marginTop: 8 }}>How a bill becomes public.</h2>
        <p className="muted" style={{ margin: "10px 0 0" }}>Five steps, each one dated and signed.</p>
        <div className="rule" style={{ marginTop: 40 }} />
        <div className="process-grid">
          {STEPS.map((s) => (
            <div className="process-step" key={s.n}>
              <div className="node" />
              <div className="body">
                <span className="num">{s.n}</span>
                <span className="t">{s.title}</span>
                <p className="d">{s.desc}</p>
                <span className="actor">{s.actor}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container">
        <div className="rule" />
        <div className="ask-grid">
          <div className="ask-left">
            <p className="eyebrow">Ward office</p>
            <h2 className="display">Ask your ward office.</h2>
            <p>Anyone can ask about a contract — in your ward, or any palika. The question and the reply are published together.</p>
            <form onSubmit={onAsk}>
              <div className="search-combo" style={{ maxWidth: 480 }}>
                <input
                  className="input"
                  placeholder="Your question, or a contract ID"
                  value={question}
                  onChange={(e) => { setQuestion(e.target.value); setSent(false); }}
                  aria-label="Your question, or a contract ID"
                />
                <button className="btn-black" type="submit" style={{ width: 150 }}>Send question</button>
              </div>
              {sent ? (
                <div className="hint">Thank you — in the live system this publishes together with the ward&rsquo;s reply, within 3 working days.</div>
              ) : (
                <div className="hint">Replies within 3 working days.</div>
              )}
              <div style={{ marginTop: 10 }}>
                <Link to="/ask" className="muted" style={{ textDecoration: "underline", textUnderlineOffset: 4, fontSize: 13 }}>
                  Open the full question form →
                </Link>
              </div>
            </form>
          </div>
          <div />
          <div className="office-panel">
            <h3>Suryabinayak Ward 7 Office</h3>
            {[
              ["Address", WARD7_OFFICE.address],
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
                <Link to="/explorer" className="muted" style={{ textDecoration: "underline", textUnderlineOffset: 4, fontSize: 13 }}>
                  For another palika, start in the Ward Explorer →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
