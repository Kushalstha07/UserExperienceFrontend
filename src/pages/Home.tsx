import { type FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CONTRACTS } from "../data/contracts";
import { WARD7_OFFICE } from "../data/wards";
import { NATIONAL } from "../data/provinces";
import { formatRs, photoSrc } from "../lib/format";
import { fetchContract, fetchContracts, fetchPublicUpdates, type PublicAnswer } from "../lib/api";
import { palikaById } from "../data/palikas";
import type { Contract } from "../data/types";

// one-tap searches for people who do not know a contract code
const TRY = ["Ward 7", "Chitapole", "drainage", "Shrestha Nirman Sewa"];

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
  const [flagshipDetail, setFlagshipDetail] = useState<Contract | null>(null);
  // questions residents really asked, and the replies they received
  const [answered, setAnswered] = useState<PublicAnswer[]>([]);
  useEffect(() => {
    let cancelled = false;
    fetchContracts().then((rows) => {
      if (!cancelled && rows) setContracts(rows);
    });
    // the record card shows what has actually been paid, so it needs the bill history
    fetchContract("sbm-2079-w7-014").then((row) => {
      if (!cancelled && row) setFlagshipDetail(row);
    });
    fetchPublicUpdates().then((r) => {
      if (!cancelled && r) setAnswered(r.answered);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  const byCode = (code: string) => contracts.find((c) => c.code === code) ?? CONTRACTS.find((c) => c.code === code)!;

  const flagship = byCode("SBM/2079/W7-014");
  const paidRs = flagshipDetail?.payments
    ? flagshipDetail.payments.filter((p) => p.status === "PAID").reduce((a, p) => a + p.amountRs, 0)
    : null;
  const school = byCode("SBM/2080/W11-007");
  const water = byCode("SBM/2080/W3-221");
  const heritage = byCode("BKT/2081/W4-052");

  function searchFor(term: string) {
    navigate(`/projects?q=${encodeURIComponent(term)}`);
  }

  function onSearch(e: FormEvent) {
    e.preventDefault();
    if (q.trim()) searchFor(q.trim());
    else navigate("/projects");
  }

  function onAsk(e: FormEvent) {
    e.preventDefault();
    if (question.trim()) setSent(true);
  }

  return (
    <main>
      <section className="hero-dark">
        <div className="container hero-split">
        <div>
          <p className="eyebrow">Public works · Every local level in Nepal</p>
          <h1 className="display">Every rupee spent on your street, on record.</h1>
          <p className="sub">Search your street, ward or contractor — see what was approved, what was paid, and who signed it off.</p>
          <form onSubmit={onSearch}>
            <div className="search-combo" data-tour="search">
              <input
                className="input"
                placeholder="Search a street, ward, contractor or code"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Search a street, ward, contractor or code"
              />
              <button className="btn-black" type="submit">Search</button>
            </div>
            <div className="hero-chips">
              <span className="hint" style={{ margin: 0 }}>Try</span>
              {TRY.map((s) => (
                <button key={s} type="button" className="chip-search" onClick={() => searchFor(s)}>{s}</button>
              ))}
            </div>
          </form>
          <Link to="/projects" className="btn-soft">
            Browse contracts in all 7 provinces →
          </Link>
        </div>

        <div className="hero-record hero-card-record" data-tour="record">
          <img src={photoSrc(flagship.photo)} alt={`${flagship.title} — site photo`} />
          <div className="body">
            <p className="eyebrow">On the record now · {flagship.code}</p>
            <div className="title">{flagship.title}</div>
            <div className="hint loc">
              {palikaById(flagship.palikaId)?.name} · Ward {flagship.ward}
              {flagship.formerVdc ? ` · Former VDC ${flagship.formerVdc}` : ""}
            </div>
            <div className="bar"><i style={{ width: `${flagship.disbursedPct}%` }} /></div>
            <div className="hint bar-meta">
              <span>{flagship.disbursedPct}% paid</span>
              <span>Due {flagship.dueDate}</span>
            </div>
            <div className="facts">
              <div className="fact-row"><span className="k">Approved</span><span className="val mono">{formatRs(flagship.approvedRs)}</span></div>
              {paidRs !== null && (
                <div className="fact-row"><span className="k">Paid to date</span><span className="val mono">{formatRs(paidRs)}</span></div>
              )}
              <div className="fact-row"><span className="k">Contractor</span><span className="val">{flagship.contractor}</span></div>
              <div className="fact-row"><span className="k">Ward engineer</span><span className="val">{flagship.engineer ?? "Ward office"}</span></div>
            </div>
            <div className="foot">
              <span className="hint">Verified {flagship.verifiedDate} · 4 site photos</span>
              <Link to={`/contracts/${flagship.id}`} className="btn-black btn-sm">Open record →</Link>
            </div>
          </div>
        </div>
        </div>
      </section>

      <section className="container">
                <div className="proof-grid landing" data-tour="figures">
          <div className="proof-tile">
            <span className="n">{NATIONAL.contracts.toLocaleString("en-IN")}</span>
            <span className="l">Contracts on record</span>
          </div>
          <div className="proof-tile t-moss">
            <span className="n">7</span>
            <span className="l">Provinces, every local level</span>
          </div>
          <div className="proof-tile t-ochre">
            <span className="n">Rs {(NATIONAL.allocatedRs / 1e9).toFixed(1)} arba</span>
            <span className="l">Public works allocated</span>
          </div>
          <div className="proof-tile t-brick">
            <span className="n">{Math.round((NATIONAL.spentRs / NATIONAL.allocatedRs) * 100)}%</span>
            <span className="l">Of that paid out so far</span>
          </div>
        </div>
      </section>

      <section className="band band-white">
        <div className="container">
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
              <span className="m">{formatRs(school.approvedRs)} approved · {school.disbursedPct}% paid</span>
              <span className="v">Verified {school.verifiedDate}</span>
            </div>
          </Link>

          <div>
            <Link to={`/contracts/${water.id}`} className="related-item" style={{ textDecoration: "none" }}>
              <img className="work-photo" src={photoSrc(water.photo)} alt={water.title} style={{ aspectRatio: "16 / 9", height: "auto" }} />
              <div className="work-cap">
                <span className="id">{water.code} · Suryabinayak · Ward 3</span>
                <span className="t" style={{ fontSize: 15 }}>{water.title}</span>
                <span className="m" style={{ fontSize: 12 }}>{formatRs(water.approvedRs)} approved · {water.disbursedPct}% paid</span>
                <span style={{ fontSize: 11, color: "var(--amber)" }}>{water.behindDays} days behind schedule</span>
              </div>
            </Link>

            <div className="rule stack-rule" />

            <Link to={`/contracts/${heritage.id}`} className="related-item" style={{ textDecoration: "none" }}>
              <img className="work-photo" src={photoSrc(heritage.photo)} alt={heritage.title} style={{ aspectRatio: "16 / 9", height: "auto" }} />
              <div className="work-cap">
                <span className="id">{heritage.code} · Bhaktapur Metropolitan · Ward 4</span>
                <span className="t" style={{ fontSize: 15 }}>{heritage.title}</span>
                <span className="m" style={{ fontSize: 12 }}>{formatRs(heritage.approvedRs)} approved · {heritage.disbursedPct}% paid</span>
                <span className="v">Verified {heritage.verifiedDate}</span>
              </div>
            </Link>
          </div>
        </div>
        </div>
      </section>

      <section className="band band-moss">
        <div className="container">
        <p className="eyebrow">The record</p>
        <h2 className="display" style={{ marginTop: 8 }}>How a bill becomes public.</h2>
        <p className="muted" style={{ margin: "10px 0 0" }}>Five steps, each one dated and signed.</p>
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

      <section className="band band-brick">
        <div className="container">
        <div className="ask-grid">
          <div>
            <div className="ask-left">
              <p className="eyebrow">Ward office</p>
              <h2 className="display">Ask your ward office.</h2>
              <p>Anyone can ask about a contract — in your ward, or any palika. The question and the reply are published together.</p>
              <form onSubmit={onAsk} data-tour="ask">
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
            {answered.length > 0 && (
              <div className="office-panel" style={{ marginTop: 28 }}>
                <h3>Recently answered</h3>
                {answered.slice(0, 2).map((a) => (
                  <div key={a.id} style={{ padding: "12px 0", borderBottom: "1px solid var(--line)" }}>
                    <div className="mono" style={{ fontSize: 11, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                      {a.id} · {a.contractCode}
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 500, marginTop: 4 }}>“{a.question}”</div>
                    <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 4, lineHeight: 1.55 }}>{a.reply}</div>
                    {a.answeredInfo && <div className="hint" style={{ marginTop: 6 }}>{a.answeredInfo}</div>}
                  </div>
                ))}
                <div style={{ marginTop: 12 }}>
                  <Link to="/ask" className="text-link" style={{ fontSize: 13, textDecoration: "underline", textUnderlineOffset: 4 }}>
                    See all answered questions →
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div />

          <div>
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

            <div className="office-panel" style={{ marginTop: 16 }}>
              <h3>What happens after you ask</h3>
              {[
                ["You ask", "Your question reaches the ward office. Your name is never published."],
                ["They reply", "The ward secretary or engineer answers within 3 working days."],
                ["It goes on the record", "Your question and the reply appear together on the contract page, for everyone."],
              ].map(([k, v], i) => (
                <div key={k} style={{ display: "flex", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--line)" }}>
                  <span className="node" style={{ flex: "none", width: 26, height: 26 }}>{i + 1}</span>
                  <div>
                    <div style={{ fontSize: 14.5, fontWeight: 500 }}>{k}</div>
                    <div style={{ fontSize: 13.5, color: "var(--muted)", lineHeight: 1.55, marginTop: 2 }}>{v}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        </div>
      </section>
    </main>
  );
}
