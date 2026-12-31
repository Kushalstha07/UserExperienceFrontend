import { type FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CONTRACTOR, SUBMISSIONS, flagshipPayments, myContracts } from "../../data/contractor";
import { TODAY } from "../../data/staff";
import { formatRs, statusLabel } from "../../lib/format";
import { fetchContractorDashboard, postContractorProgress, type ContractorDashboardData } from "../../lib/api";

export default function ContractorDashboard() {
  const mine = myContracts();
  const active = mine.filter((c) => c.status !== "completed");
  const flagship = mine.find((c) => c.id === "sbm-2079-w7-014")!;
  const paidFlagship = flagshipPayments()
    .filter((p) => p.status === "PAID")
    .reduce((s, p) => s + p.amountRs, 0);

  const [api, setApi] = useState<ContractorDashboardData | null>(null);
  const [contractId, setContractId] = useState("sbm-2079-w7-014");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetchContractorDashboard().then((rows) => {
      if (!cancelled && rows) setApi(rows);
    });
    return () => { cancelled = true; };
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!note.trim()) {
      setError("Say what was completed this week before submitting.");
      setSent(false);
      return;
    }
    setError("");
    const ok = await postContractorProgress({ contractId, work: note.trim() });
    if (ok) {
      setSent(true);
      const fresh = await fetchContractorDashboard();
      if (fresh) setApi(fresh);
    } else {
      // Offline fallback keeps the demo flow usable.
      setSent(true);
    }
  }

  const localQueue = [
    {
      codeLine: "SBM/2079/W7-014 · BILL RB-4",
      title: "Bill RB-4 is with the engineer",
      detail: "Rs 18,40,000 claimed · being measured since 2082-02-11",
      due: "2082-02-16",
      dueAmber: false,
      action: "View bill claim →",
      href: "/contractor/bills",
    },
    {
      codeLine: "SBM/2079/W7-014 · JOINT MEASUREMENT",
      title: "Confirm footpath quantity on site",
      detail: "S. Maharjan has asked for a joint measurement at the Chitapole stretch",
      due: "2082-02-16 · 10:00",
      dueAmber: true,
      action: "Reply to engineer →",
      href: "/contractor/queries",
    },
    {
      codeLine: "SBM/2079/W2-063 · COMPLETED",
      title: "Ward 2 gravel road — final bill paid",
      detail: "Contract completed 2081-11-14 · record is closed and public",
      due: "2081-11-14",
      dueAmber: false,
      action: "View payment record →",
      href: "/contractor/payments",
    },
  ];

  const queue = api
    ? api.queue.map((q) => ({ ...q, action: q.actionLabel }))
    : localQueue;
  const activeCount = api ? api.kpis.activeContracts : active.length;
  const awaitingRs = api ? api.kpis.awaitingVerificationRs : 1840000;
  const paidWard7 = api ? api.kpis.paidOnWard7Rs : paidFlagship;
  const openQueries = api ? api.kpis.openQueries : 1;
  const flagshipDue = api?.flagship?.dueDate ?? flagship.dueDate;
  const flagshipPct = api?.flagship?.disbursedPct ?? flagship.disbursedPct;
  const submissions = api ? api.recentSubmissions : SUBMISSIONS.slice(0, 4);

  return (
    <>
      <p className="eyebrow">Contractor workspace · {CONTRACTOR.legalName}</p>
      <h1 className="display" style={{ fontSize: 40, marginTop: 10 }}>Good morning, K. Shrestha.</h1>
      <p className="muted" style={{ margin: "12px 0 0", fontSize: 15 }}>
        {TODAY} · {activeCount} active contract{activeCount === 1 ? "" : "s"} · {queue.length} item{queue.length === 1 ? "" : "s"} need you today.
      </p>

      <div className="kpi-strip">
        <div className="kpi">
          <div className="k-label">Active contracts</div>
          <div className="k-num">{activeCount}</div>
        </div>
        <div className="kpi">
          <div className="k-label">Claimed, awaiting verification (Rs)</div>
          <div className="k-num" style={{ fontSize: 28, whiteSpace: "nowrap" }}>{formatRs(awaitingRs).replace("Rs ", "")}</div>
        </div>
        <div className="kpi">
          <div className="k-label">Paid on Ward 7 road (Rs)</div>
          <div className="k-num" style={{ fontSize: 28, whiteSpace: "nowrap" }}>{formatRs(paidWard7).replace("Rs ", "")}</div>
        </div>
        <div className="kpi attention">
          <div className="k-label">Open engineer queries</div>
          <div className="k-num" style={{ color: "var(--amber)" }}>{openQueries}</div>
        </div>
      </div>

      <div className="detail-grid" style={{ marginTop: 40 }}>
        <div>
          <h2 className="display" style={{ fontSize: 28 }}>Needs you today.</h2>
          <div style={{ marginTop: 12 }}>
            {queue.map((item) => (
              <div className="queue-row" key={item.title}>
                <div className="q-top">
                  <span className="q-code">{item.codeLine}</span>
                  <span className="mono" style={{ fontSize: 11, color: item.dueAmber ? "var(--amber)" : "var(--muted)" }}>
                    {item.due}
                  </span>
                </div>
                <div className="q-title">{item.title}</div>
                <div className="q-detail">{item.detail}</div>
                <div style={{ marginTop: 6 }}>
                  <Link
                    to={item.href}
                    className="text-link"
                    style={{ fontSize: 13, color: "var(--green)", textDecoration: "underline", textUnderlineOffset: 3 }}
                  >
                    {item.action}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        <form className="panel act" onSubmit={onSubmit} noValidate>
          <p className="panel-heading">New submission</p>
          <h2 className="display" style={{ fontSize: 24 }}>Submit site progress</h2>

          <label className="lab" htmlFor="dash-contract">Contract</label>
          <select id="dash-contract" className="select" value={contractId} onChange={(e) => setContractId(e.target.value)}>
            {active.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.title}
              </option>
            ))}
          </select>

          <label className="lab" htmlFor="dash-note">Work completed this week</label>
          <textarea
            id="dash-note"
            className="input plain"
            rows={4}
            placeholder="What was laid, built or completed on site? Quantities and chainage…"
            value={note}
            onChange={(e) => { setNote(e.target.value); setSent(false); setError(""); }}
          />
          <p className="hint" style={{ marginTop: 10 }}>Site photos · attach dated photos of each work item ↓</p>

          {error && <div className="login-error" role="alert">{error}</div>}

          <button className="btn-black" type="submit" style={{ width: "100%", height: 48, marginTop: 16 }}>
            Submit for verification
          </button>
          {sent ? (
            <p className="hint" role="status" style={{ color: "var(--green)", marginTop: 12 }}>
              Sent to S. Maharjan, Ward Engineer. It publishes on the public contract page only after verification.
            </p>
          ) : (
            <p className="hint">Sent to the ward engineer. Nothing publishes until it is measured and verified.</p>
          )}
          <p className="hint" style={{ marginTop: 12 }}>
            Ward 7 road is due {flagshipDue} · {flagshipPct}% paid.
          </p>
        </form>
      </div>

      <section style={{ marginTop: 56 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12 }}>
          <h2 className="display" style={{ fontSize: 28 }}>Your recent submissions.</h2>
          <Link to="/contractor/progress" className="text-link" style={{ fontSize: 13, textDecoration: "underline", textUnderlineOffset: 4 }}>
            Submit new progress →
          </Link>
        </div>
        <div className="table-wrap" style={{ marginTop: 20 }}>
          <table className="data data-fixed">
            <colgroup>
              <col style={{ width: "12%" }} /><col style={{ width: "18%" }} /><col style={{ width: "47%" }} /><col style={{ width: "23%" }} />
            </colgroup>
            <thead>
              <tr><th>Date</th><th>Contract</th><th>Submission</th><th style={{ textAlign: "right" }}>Status</th></tr>
            </thead>
            <tbody>
              {submissions.map((s, i) => (
                <tr key={s.date + s.update + i}>
                  <td className="mono-cell">{s.date}</td>
                  <td className="mono-cell">{s.code}</td>
                  <td>{s.update}</td>
                  <td style={{ textAlign: "right" }}>
                    <span className={`status${s.status === "WITH ENGINEER" ? " status-behind" : ""}`}>
                      {statusLabel(s.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
