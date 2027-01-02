import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CONTRACTS, paymentsFor } from "../data/contracts";
import { palikaById } from "../data/palikas";
import { provinceById } from "../data/provinces";
import { fetchContract } from "../lib/api";
import { formatRs, photoSrc } from "../lib/format";
import type { Contract } from "../data/types";

function paidOf(c: Contract) {
  return (c.payments ?? paymentsFor(c)).filter((p) => p.status === "PAID").reduce((s, p) => s + p.amountRs, 0);
}

function ContractCard({ c, label }: { c: Contract; label: string }) {
  const palika = palikaById(c.palikaId)!;
  const province = provinceById(palika.provinceId)!;
  return (
    <div>
      <p className="eyebrow">{label}</p>
      <img className="work-photo" src={photoSrc(c.photo)} alt={c.title} style={{ aspectRatio: "16 / 9", height: "auto", marginTop: 12 }} />
      <p className="display" style={{ fontSize: 22, marginTop: 14 }}>{c.title}</p>
      <p className="mono" style={{ fontSize: 11, color: "var(--muted)", marginTop: 4 }}>
        {c.code} · {province.name} · {palika.name} · Ward {c.ward}
      </p>
      <div style={{ marginTop: 16 }}>
        <div className="bar"><i style={{ width: `${c.disbursedPct}%`, background: c.status === "behind" ? "var(--amber)" : undefined }} /></div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
          <span className="mono" style={{ fontSize: 11, color: "var(--muted)" }}>{c.disbursedPct}% paid</span>
          <span className="mono" style={{ fontSize: 11, color: "var(--muted)" }}>Approved {formatRs(c.approvedRs)}</span>
        </div>
      </div>
      <div style={{ marginTop: 8 }}>
        {[
          ["Contractor", c.contractor],
          ["Ward engineer", c.engineer ?? "—"],
          ["Due", c.dueDate],
          ["Status", c.status === "behind" ? `${c.behindDays} days behind` : c.status.toUpperCase()],
        ].map(([k, v]) => (
          <div className="fact-row" key={k}>
            <span className="k">{k}</span>
            <span className="val" style={k === "Status" && c.status === "behind" ? { color: "var(--amber)" } : undefined}>{v}</span>
          </div>
        ))}
      </div>
      <Link to={`/contracts/${c.id}`} className="btn-soft btn-sm" style={{ marginTop: 14 }}>
        Open full record →
      </Link>
    </div>
  );
}

export default function CompareContracts() {
  const [params] = useSearchParams();
  const curated = useMemo(() => CONTRACTS.slice(0, 12), []);
  const [aId, setAId] = useState(params.get("a") ?? "sbm-2079-w7-014");
  const [bId, setBId] = useState(params.get("b") ?? "sbm-2080-w3-221");
  const [live, setLive] = useState<Record<string, Contract>>({});

  // Pull each selected contract's live record so "Paid so far" and the
  // percentage reflect bills the office has actually paid.
  useEffect(() => {
    let cancelled = false;
    for (const id of [aId, bId]) {
      fetchContract(id).then((row) => {
        if (!cancelled && row) setLive((prev) => ({ ...prev, [id]: row }));
      });
    }
    return () => {
      cancelled = true;
    };
  }, [aId, bId]);

  const a = live[aId] ?? CONTRACTS.find((c) => c.id === aId) ?? curated[0];
  const b = live[bId] ?? CONTRACTS.find((c) => c.id === bId) ?? curated[1];
  const same = a.id === b.id;

  const rows: [string, string, string][] = [
    ["Approved amount", formatRs(a.approvedRs), formatRs(b.approvedRs)],
    ["Paid so far", formatRs(paidOf(a)), formatRs(paidOf(b))],
    ["Percent paid", `${a.disbursedPct}%`, `${b.disbursedPct}%`],
    ["Contractor", a.contractor, b.contractor],
    ["Ward engineer", a.engineer ?? "—", b.engineer ?? "—"],
    ["Agreement date", a.agreementDate ?? "—", b.agreementDate ?? "—"],
    ["Due date", a.dueDate, b.dueDate],
    ["Last verified", a.verifiedDate ?? "—", b.verifiedDate ?? "—"],
    ["Status", a.status === "behind" ? `${a.behindDays} days behind` : a.status.toUpperCase(), b.status === "behind" ? `${b.behindDays} days behind` : b.status.toUpperCase()],
  ];

  return (
    <main>
      <div className="container" style={{ paddingBottom: 48 }}>
      <div className="page-head">
        <p className="eyebrow">Compare contracts</p>
        <h1 className="display" style={{ fontSize: 40, marginTop: 8 }}>Side by side.</h1>
        <p className="muted" style={{ margin: "12px 0 0", fontSize: 15, maxWidth: 640 }}>
          Pick any two published contracts. Amounts, dates and people sit in the same rows, so the difference
          reads without a spreadsheet.
        </p>
      </div>

      <form onSubmit={(e) => e.preventDefault()} style={{ marginTop: 32 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div>
            <label className="mono" style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--muted)" }} htmlFor="cmp-a">First contract</label>
            <select id="cmp-a" className="select" value={aId} onChange={(e) => setAId(e.target.value)} style={{ marginTop: 8 }}>
              {curated.map((c) => (
                <option key={c.id} value={c.id}>{c.code} — {c.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mono" style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--muted)" }} htmlFor="cmp-b">Second contract</label>
            <select id="cmp-b" className="select" value={bId} onChange={(e) => setBId(e.target.value)} style={{ marginTop: 8 }}>
              {curated.map((c) => (
                <option key={c.id} value={c.id}>{c.code} — {c.title}</option>
              ))}
            </select>
          </div>
        </div>
      </form>
      </div>

      {same ? (
        <div className="container">
        <div className="notice result-line" role="status" style={{ marginTop: 32 }}>
          <span className="mono" style={{ color: "var(--amber)" }}>SAME CONTRACT&nbsp;&nbsp;</span>
          You picked the same contract twice. Choose a different second contract to compare.
        </div>
        </div>
      ) : (
        <>
          <div className="container" style={{ marginTop: 40 }}>
          <div className="detail-grid">
            <ContractCard c={a} label="First contract" />
            <ContractCard c={b} label="Second contract" />
          </div>
          </div>

          <section className="band band-white">
            <div className="container">
            <h2 className="display" style={{ fontSize: 28 }}>Row by row.</h2>
            <div className="table-wrap" style={{ marginTop: 20 }}>
              <table className="data data-fixed">
                <colgroup>
                  <col style={{ width: "24%" }} /><col style={{ width: "38%" }} /><col style={{ width: "38%" }} />
                </colgroup>
                <thead>
                  <tr><th></th><th>{a.code} · {a.title}</th><th>{b.code} · {b.title}</th></tr>
                </thead>
                <tbody>
                  {rows.map(([label, va, vb]) => (
                    <tr key={label}>
                      <td className="muted" style={{ fontWeight: 500 }}>{label}</td>
                      <td className="mono-cell">{va}</td>
                      <td className="mono-cell" style={label === "Status" && b.status === "behind" ? { color: "var(--amber)" } : undefined}>
                        {vb}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          </section>

          <section className="band band-moss">
            <div className="container">
            <div className="detail-grid">
            <div>
              <p className="eyebrow">Reading the comparison</p>
              <h2 className="display" style={{ fontSize: 28, marginTop: 8 }}>What this means.</h2>
              <p className="muted" style={{ fontSize: 15, lineHeight: 1.7, marginTop: 14 }}>
                {b.status === "behind"
                  ? `${b.title} is ${b.behindDays} days behind its due date with ${b.disbursedPct}% paid against ${formatRs(b.approvedRs)} approved. Its explanation belongs at the next Ward ${b.ward} public hearing.`
                  : `${b.title} sits at ${b.disbursedPct}% paid against ${formatRs(b.approvedRs)} approved, due ${b.dueDate}.`}
                {" "}
                {a.title} is at {a.disbursedPct}% paid against {formatRs(a.approvedRs)} — the larger contract of the two.
              </p>
            </div>
            <div>
              <h3 className="panel-heading">Continue</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <Link to={`/contracts/${a.id}`} className="text-link" style={{ fontSize: 14, textDecoration: "underline", textUnderlineOffset: 4 }}>
                  Open {a.code} record →
                </Link>
                <Link to={`/contracts/${b.id}`} className="text-link" style={{ fontSize: 14, textDecoration: "underline", textUnderlineOffset: 4 }}>
                  Open {b.code} record →
                </Link>
                <Link to={`/projects?sector=${a.sector}`} className="text-link" style={{ fontSize: 14, textDecoration: "underline", textUnderlineOffset: 4 }}>
                  Browse similar {a.sector} contracts →
                </Link>
                <Link to="/projects" className="text-link" style={{ fontSize: 14, textDecoration: "underline", textUnderlineOffset: 4 }}>
                  Back to the full register →
                </Link>
              </div>
            </div>
          </div>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
