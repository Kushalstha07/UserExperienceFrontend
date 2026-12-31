import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CONTRACTOR, myContracts } from "../../data/contractor";
import { palikaById } from "../../data/palikas";
import { provinceById } from "../../data/provinces";
import { formatRs, photoSrc } from "../../lib/format";
import type { Contract } from "../../data/types";
import { fetchContractorContracts } from "../../lib/api";

function nextAction(c: Contract): { label: string; href: string; amber?: boolean; note?: string } {
  if (c.status === "completed") return { label: "View payments →", href: "/contractor/payments" };
  if (c.code === "SBM/2079/W7-014") return { label: "Submit progress →", href: "/contractor/progress", note: "Bill RB-4 is with the engineer" };
  return { label: "View contract →", href: `/contracts/${c.id}` };
}

export default function MyContracts() {
  const [apiContracts, setApiContracts] = useState<Contract[] | null>(null);
  const mine = apiContracts ?? myContracts();
  const active = mine.filter((c) => c.status !== "completed").length;

  useEffect(() => {
    let cancelled = false;
    fetchContractorContracts().then((rows) => {
      if (!cancelled && rows) setApiContracts(rows);
    });
    return () => { cancelled = true; };
  }, []);

  return (
    <>
      <p className="eyebrow">Contractor workspace · My Contracts</p>
      <h1 className="display" style={{ fontSize: 40, marginTop: 10 }}>Contracts awarded to you.</h1>
      <p className="muted" style={{ margin: "12px 0 0", fontSize: 15, maxWidth: 640 }}>
        Only {CONTRACTOR.shortName} contracts are shown here. Amounts and progress match the public register —
        the same record citizens see.
      </p>

      <div className="summary-strip">
        <span>{mine.length} contracts in the register</span>
        <span>·</span>
        <span>{active} active</span>
        <span>·</span>
        <span>{mine.length - active} completed</span>
        <span>·</span>
        <span className="amber">1 bill awaiting verification</span>
      </div>

      <div className="table-wrap" style={{ marginTop: 28 }}>
        <table className="data data-fixed">
          <colgroup>
            <col style={{ width: "22%" }} /><col style={{ width: "15%" }} /><col style={{ width: "13%" }} />
            <col style={{ width: "14%" }} /><col style={{ width: "12%" }} /><col style={{ width: "10%" }} /><col style={{ width: "14%" }} />
          </colgroup>
          <thead>
            <tr><th>Contract</th><th>Local level</th><th>Approved</th><th>Paid</th><th>Due</th><th>Status</th><th style={{ textAlign: "right" }}>Next action</th></tr>
          </thead>
          <tbody>
            {mine.map((c) => {
              const palika = palikaById(c.palikaId)!;
              const province = provinceById(palika.provinceId)!;
              const a = nextAction(c);
              return (
                <tr key={c.id}>
                  <td>
                    <div className="cell-work">
                      <img src={photoSrc(c.photo)} alt="" />
                      <span>
                        <span className="t">{c.title}</span>
                        <span className="s" style={{ display: "block" }}>{c.code}</span>
                      </span>
                    </div>
                  </td>
                  <td>
                    {palika.name}
                    <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                      {province.name} · Ward {c.ward}
                      {c.formerVdc ? ` · Former VDC ${c.formerVdc}` : ""}
                    </div>
                  </td>
                  <td className="mono-cell">{formatRs(c.approvedRs)}</td>
                  <td>
                    <div className="mini-bar"><i style={{ width: `${c.disbursedPct}%` }} /></div>
                    <span className="pct-label">{c.disbursedPct}%</span>
                  </td>
                  <td className="mono-cell">{c.dueDate}</td>
                  <td>
                    <span className={`status${c.status === "completed" ? "" : " status-neutral"}`}>
                      {c.status === "completed" ? "COMPLETED" : "ONGOING"}
                    </span>
                    {a.note && <div className="hint" style={{ marginTop: 4 }}>{a.note}</div>}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <Link
                      to={a.href}
                      className="text-link"
                      style={{ fontSize: 13, color: "var(--green)", whiteSpace: "nowrap" }}
                    >
                      {a.label}
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="table-foot">
        <span>Showing all {mine.length} contracts awarded to {CONTRACTOR.shortName} · PAN {CONTRACTOR.pan}</span>
        <Link to="/projects" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 4 }}>
          See yourself in the public register →
        </Link>
      </div>

      <section style={{ marginTop: 56 }}>
        <h2 className="display" style={{ fontSize: 28 }}>Agreement facts.</h2>
        <div style={{ marginTop: 16, maxWidth: 720 }}>
          {mine.map((c) => (
            <div key={c.id}>
              <div className="fact-row">
                <span className="k">{c.code} · agreement</span>
                <span className="val mono">{c.agreementDate ?? "—"}</span>
              </div>
              <div className="fact-row">
                <span className="k">{c.code} · engineer</span>
                <span className="val">{c.engineer ?? "—"}</span>
              </div>
              <div className="fact-row">
                <span className="k">{c.code} · last verified</span>
                <span className="val mono">{c.verifiedDate ?? "—"}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
