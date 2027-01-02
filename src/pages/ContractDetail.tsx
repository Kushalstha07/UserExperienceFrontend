import { type FormEvent, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { contractById, paymentsFor, relatedContracts } from "../data/contracts";
import { palikaById, palikaShort } from "../data/palikas";
import { provinceById } from "../data/provinces";
import { WARD7_OFFICE } from "../data/wards";
import { formatRs, photoSrc } from "../lib/format";
import { fetchContract } from "../lib/api";
import type { Contract } from "../data/types";

export default function ContractDetail() {
  const { id } = useParams();
  const [question, setQuestion] = useState("");
  const [sent, setSent] = useState(false);
  const [apiContract, setApiContract] = useState<Contract | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    fetchContract(id).then((row) => {
      if (!cancelled && row) setApiContract(row);
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const c = apiContract ?? (id ? contractById(id) : undefined);

  if (!c) {
    return (
      <main className="container" style={{ paddingTop: 64, paddingBottom: 96 }}>
        <p className="eyebrow">Not found</p>
        <h1 className="display" style={{ marginTop: 12 }}>This contract is not on the record.</h1>
        <p className="muted" style={{ marginTop: 16, maxWidth: 520 }}>
          The contract ID you opened does not match any published record. Check the ID, or browse the register.
        </p>
        <p style={{ marginTop: 24 }}>
          <Link to="/projects" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 4 }}>
            ← Back to the projects register
          </Link>
        </p>
      </main>
    );
  }

  const palika = palikaById(c.palikaId)!;
  const province = provinceById(palika.provinceId)!;
  const payments = c.payments ?? paymentsFor(c);
  const paidRs = payments.filter((p) => p.status === "PAID").reduce((a, p) => a + p.amountRs, 0);
  const related = relatedContracts(c, 3);
  const isWard7 = c.palikaId === "suryabinayak" && c.ward === 7;
  const gallery = ["road", "bricklayers", "water", "bhaktapur"] as const;

  function onAsk(e: FormEvent) {
    e.preventDefault();
    if (question.trim()) setSent(true);
  }

  const facts: [string, string, boolean?][] = [
    ["Province", province.name],
    ["District", palika.district],
    ["Local level", palika.name],
    ["Ward", `Ward ${c.ward}`],
  ];
  if (c.formerVdc) facts.push(["Former VDC", c.formerVdc]);
  facts.push(
    ["Contractor", c.contractor],
    ...(c.contractorPan ? [["PAN", c.contractorPan, true] as [string, string, boolean]] : []),
    ["Agreement", c.agreementDate ?? "—"],
    ["Completion due", c.dueDate],
    ["Ward engineer", c.engineer ?? "Ward office"],
    ["Approved", formatRs(c.approvedRs), true],
    ["Paid to date", `${formatRs(paidRs)} · ${c.disbursedPct}%`, true],
    ["Retention (held back)", `5% · ${formatRs(Math.round(c.approvedRs * 0.05))}`, true]
  );

  // every step carries the name of who did it, in the colour of their role:
  // moss for ward staff, ochre for the contractor, espresso for the record itself
  const paidCount = payments.filter((p) => p.status === "PAID").length;
  const timeline = [
    { n: "01", title: "Agreement published", date: c.agreementDate ?? "—", actor: "Office of the CAO", role: "staff" },
    { n: "02", title: "Bills claimed", date: `${payments.length} bills, with site photos`, actor: c.contractor.replace(/ Pvt\.? Ltd\.?/i, ""), role: "contractor" },
    { n: "03", title: "Work measured", date: c.verifiedDate ?? "—", actor: c.engineer ?? `Engineer, Ward ${c.ward}`, role: "staff" },
    { n: "04", title: "Bills paid", date: `${paidCount} vouchers`, actor: "Accounts Section", role: "staff" },
    { n: "05", title: "Register updated", date: "2082-02-14", actor: "CivicTrack", role: "record" },
  ];

  return (
    <main>
      <div className="container" style={{ paddingBottom: 56 }}>
      <div className="page-head" style={{ paddingBottom: 0 }}>
        <p className="crumbs">
          Nepal / <Link to="/budget">{province.name} Province</Link> / {palika.district} District /{" "}
          <Link to="/explorer">{palika.name}</Link> / Ward {c.ward} / {c.code}
        </p>
        <p className="eyebrow" style={{ marginTop: 20 }}>
          Contract record · {province.name} Province · {palika.name}
        </p>
        <h1 className="display" style={{ marginTop: 8 }}>{c.title}</h1>
        <p className="muted" style={{ margin: "14px 0 0", fontSize: 16, maxWidth: 680 }}>
          {c.description ?? `${c.title} in ${palika.name}, Ward ${c.ward}. ${c.sector} work by ${c.contractor}, published with its bills and vouchers.`}
        </p>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 18 }}>
          <span className="mono" style={{ fontSize: 11, color: "var(--muted)" }}>
            {c.description ? "" : ""}
            {c.status === "behind" ? (
              <span className="amber">{c.behindDays} DAYS BEHIND · DUE {c.dueDate}</span>
            ) : (
              <>{c.status.toUpperCase()} · DUE {c.dueDate}</>
            )}
          </span>
        </div>
        <div className="bar"><i style={{ width: `${c.disbursedPct}%` }} /></div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
          <span className="mono" style={{ fontSize: 11, color: "var(--muted)" }}>{c.disbursedPct}% paid</span>
          <span className="mono" style={{ fontSize: 11, color: "var(--muted)" }}>Approved {formatRs(c.approvedRs)}</span>
        </div>
      </div>

      <div className="detail-grid">
        <div>
          <img className="hero-photo" src={photoSrc(c.photo)} alt={c.title} style={{ height: 500 }} />
          <p className="hint" style={{ marginTop: 10 }}>
            Site photo · taken {c.verifiedDate ?? c.dueDate} · {palikaShort(palika)} Ward {c.ward}
            {c.formerVdc ? `, near ${c.formerVdc}` : ""}
          </p>

          <p className="panel-heading" style={{ marginTop: 32 }}>Site photos</p>
          <div className="gallery-row">
            {gallery.map((g) => (
              <img key={g} src={photoSrc(g)} alt="Site photo" />
            ))}
          </div>
          <p className="hint">4 site photos · verified {c.verifiedDate ?? "2082-01-08"}</p>

        </div>

        <div>
          <h3 className="panel-heading">Contract facts</h3>
          {facts.map(([k, v, mono]) => (
            <div className="fact-row" key={k}>
              <span className="k">{k}</span>
              <span className={`val${mono ? " mono" : ""}`}>{v}</span>
            </div>
          ))}

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 36 }}>
            <h3 className="panel-heading" style={{ marginTop: 0 }}>Documents</h3>
            <Link to="/documents" className="text-link" style={{ fontSize: 13, textDecoration: "underline", textUnderlineOffset: 3 }}>
              All documents →
            </Link>
          </div>
          <div className="doc-row"><span>Agreement and rate analysis · PDF · 14 pp</span><span className="dl">↓</span></div>
          <div className="doc-row"><span>Measurement book MB-114 · PDF · 22 pp</span><span className="dl">↓</span></div>
          <div className="doc-row">
            <span className="muted">{c.status === "completed" ? "Completion report · PDF" : "Completion report · Not due yet"}</span>
            <span className="dl">{c.status === "completed" ? "↓" : ""}</span>
          </div>
          <div style={{ marginTop: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Link to={`/contracts/${c.id}/updates`} className="btn-soft btn-sm">Updates log →</Link>
            <Link to={`/compare?a=${c.id}`} className="btn-soft btn-sm">Compare →</Link>
          </div>
        </div>
      </div>

      </div>
      <section className="band band-white tight-top">
        <div className="container">
          <h2 className="display" style={{ fontSize: 28, marginTop: 48 }}>Payments on this contract</h2>
          <div className="table-wrap" style={{ marginTop: 20 }}>
            <table className="data data-fixed" style={{ minWidth: 660 }}>
              <colgroup>
                <col style={{ width: "8%" }} /><col style={{ width: "20%" }} /><col style={{ width: "20%" }} />
                <col style={{ width: "17%" }} /><col style={{ width: "15%" }} /><col style={{ width: "20%" }} />
              </colgroup>
              <thead>
                <tr><th>Bill</th><th>Period</th><th>Amount</th><th>Voucher</th><th>Paid</th><th>Status</th></tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={`${p.bill}-${p.period}`}>
                    <td className="mono-cell">{p.bill}</td>
                    <td className="mono-cell">{p.period}</td>
                    <td className="mono-cell">{p.amountLabel ?? formatRs(p.amountRs)}</td>
                    <td className="mono-cell">{p.voucher ?? "—"}</td>
                    <td className="mono-cell">{p.paidDate ?? "—"}</td>
                    <td>
                      {p.status === "PAID" ? (
                        <span className="status">Paid</span>
                      ) : (
                        <span className="status status-behind">Being measured</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="hint" style={{ marginTop: 12 }}>
            Paid to date {formatRs(paidRs)} of {formatRs(c.approvedRs)} approved.
          </p>
        </div>
      </section>


      <section className="band band-moss">
        <div className="container">
        <h2 className="display" style={{ fontSize: 28 }}>How this contract has moved.</h2>
        <p className="muted" style={{ margin: "10px 0 0", fontSize: 15 }}>Five steps, each one dated and carrying the name of who did it.</p>
        <div className="timeline-grid numbered five">
          {timeline.map((s) => (
            <div className="process-step" key={s.n}>
              <div className="node">{s.n}</div>
              <div className="body">
                <span className="t">{s.title}</span>
                <p className="d">{s.date}</p>
                <span className={`who who-${s.role}`}>{s.actor}</span>
              </div>
            </div>
          ))}
        </div>
        </div>
      </section>

      <section className="band band-brick">
        <div className="container">
        <div className="ask-grid">
        <div className="ask-left">
          <p className="eyebrow">Ward office</p>
          <h2 className="display" style={{ fontSize: 28 }}>Ask about this contract.</h2>
          <p>Anyone can ask about a contract. The question and the reply are published together.</p>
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
            <div className="hint">
              {sent ? "Thank you — in the live system this publishes together with the ward's reply, within 3 working days." : "Replies within 3 working days."}
            </div>
          </form>
        </div>
        <div />
        <div className="office-panel">
          <h3>{palika.name} Ward {c.ward} Office</h3>
          {(isWard7
            ? [
                ["Address", WARD7_OFFICE.address],
                ["Hours", WARD7_OFFICE.hours],
                ["Phone", WARD7_OFFICE.phone],
                ["Public hearing", WARD7_OFFICE.hearing],
              ]
            : [
                ["Province", `${province.name} Province`],
                ["District", palika.district],
                ["Local level", palika.name],
                ["Ward", `Ward ${c.ward}`],
              ]
          ).map(([k, v]) => (
            <div className="office-row" key={k}>
              <span className="k">{k}</span>
              <span className="val">{v}</span>
            </div>
          ))}
          <div className="office-secretary">
            {isWard7 ? `Ward Secretary · ${WARD7_OFFICE.secretary}` : `Ward office details are listed in the Ward Explorer.`}
            <div style={{ marginTop: 10 }}>
              <Link to="/explorer" className="muted" style={{ textDecoration: "underline", textUnderlineOffset: 4, fontSize: 13 }}>
                For another palika, start in the Ward Explorer →
              </Link>
            </div>
          </div>
        </div>
        </div>
        </div>
      </section>

      <section className="band band-white">
        <div className="container">
        <p className="eyebrow">Related contracts</p>
        <div className="related-grid">
          {related.map((r) => {
            const rp = palikaById(r.palikaId)!;
            const rprov = provinceById(rp.provinceId)!;
            return (
              <Link to={`/contracts/${r.id}`} className="related-item" key={r.id}>
                <img src={photoSrc(r.photo)} alt={r.title} />
                <div className="work-cap" style={{ marginTop: 0 }}>
                  <span className="t" style={{ fontSize: 15 }}>{r.title} · {palikaShort(rp)} · Ward {r.ward} · {rprov.name}</span>
                  <span className="m" style={{ fontSize: 12 }}>
                    {r.code} · {formatRs(r.approvedRs)} approved · {r.disbursedPct}% paid
                  </span>
                  {r.status === "behind" && <span style={{ fontSize: 11, color: "var(--amber)" }}>{r.behindDays} days behind schedule</span>}
                </div>
              </Link>
            );
          })}
        </div>
        </div>
      </section>
    </main>
  );
}
