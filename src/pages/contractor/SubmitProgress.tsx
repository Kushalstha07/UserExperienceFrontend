import { type FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CONTRACTOR, SUBMISSIONS, myContracts } from "../../data/contractor";
import { formatRs, statusLabel } from "../../lib/format";
import { fetchContractorContracts, fetchContractorDashboard, postContractorProgress } from "../../lib/api";
import type { Contract } from "../../data/types";

const STEPS = [
  { n: "01", title: "You submit progress", desc: "Work completed, quantities and dated site photos for the week." },
  { n: "02", title: "Engineer verifies on site", desc: "S. Maharjan measures the work and enters it in the measurement book." },
  { n: "03", title: "Record publishes", desc: "Verified progress appears on the public contract page the next morning. Entries are never edited." },
];

export default function SubmitProgress() {
  const [apiContracts, setApiContracts] = useState<Contract[] | null>(null);
  const [apiSubmissions, setApiSubmissions] = useState<{ date: string; code: string; update: string; amountLabel?: string; status: string }[] | null>(null);
  const active = (apiContracts ?? myContracts()).filter((c) => c.status !== "completed");
  const [contractId, setContractId] = useState("");
  const [work, setWork] = useState("");
  const [qty, setQty] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetchContractorContracts().then((rows) => {
      if (!cancelled && rows) {
        setApiContracts(rows);
        setContractId((prev) => prev || rows.find((c) => c.status !== "completed")?.id || rows[0]?.id || "");
      }
    });
    fetchContractorDashboard().then((rows) => {
      if (!cancelled && rows) setApiSubmissions(rows.recentSubmissions);
    });
    return () => { cancelled = true; };
  }, []);

  const effectiveContractId = contractId || active[0]?.id || "";
  const submissions = apiSubmissions ?? SUBMISSIONS;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!work.trim()) {
      setError("Say what was completed this week before submitting. A line is enough — quantities can follow in the bill.");
      setSent(false);
      return;
    }
    setError("");
    const ok = await postContractorProgress({
      contractId: effectiveContractId,
      work: work.trim(),
      quantity: qty.trim() || undefined,
    });
    if (ok) {
      const fresh = await fetchContractorDashboard();
      if (fresh) setApiSubmissions(fresh.recentSubmissions);
    }
    setSent(true);
  }

  return (
    <>
      <p className="eyebrow">Contractor workspace · Submit Progress</p>
      <h1 className="display" style={{ fontSize: 40, marginTop: 10 }}>Submit site progress.</h1>
      <p className="muted" style={{ margin: "12px 0 0", fontSize: 15, maxWidth: 640 }}>
        Report the work completed this week. The ward engineer verifies it on site before anything becomes public.
      </p>

      <div className="detail-grid" style={{ marginTop: 36 }}>
        <form className="panel act" onSubmit={onSubmit} noValidate>
          <p className="panel-heading">Progress submission</p>
          <h2 className="display" style={{ fontSize: 24 }}>This week on site</h2>

          <label className="lab" htmlFor="prog-contract">Contract</label>
          <select id="prog-contract" className="select" value={effectiveContractId} onChange={(e) => setContractId(e.target.value)}>
            {active.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.title}
              </option>
            ))}
          </select>

          <label className="lab" htmlFor="prog-work">Work completed</label>
          <textarea
            id="prog-work"
            className="input plain"
            rows={4}
            placeholder="e.g. Asphalt wearing course laid, chainage 0+400 to 0+650. Drainage pipes completed on the south side…"
            value={work}
            onChange={(e) => { setWork(e.target.value); setSent(false); }}
          />

          <label className="lab" htmlFor="prog-qty">Quantity completed (optional)</label>
          <input
            id="prog-qty"
            className="input"
            placeholder="e.g. 250 m² asphalt"
            value={qty}
            onChange={(e) => { setQty(e.target.value); setSent(false); }}
          />
          <p className="hint" style={{ marginTop: 10 }}>Site photos · attach dated photos for each work item ↓</p>

          {error && <div className="login-error" role="alert">{error}</div>}

          <button className="btn-black" type="submit" style={{ width: "100%", height: 48, marginTop: 20 }}>
            Submit for verification
          </button>
          {sent ? (
            <p className="hint" role="status" style={{ color: "var(--green)", marginTop: 12 }}>
              Submitted — S. Maharjan has it now. Verified progress publishes on the{" "}
              <Link to={`/contracts/${effectiveContractId}`} className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
                public contract page
              </Link>{" "}
              the next morning.
            </p>
          ) : (
            <p className="hint">Drafts are not shared. Submitted entries are logged with your company name and time.</p>
          )}
        </form>

        <div>
          <h2 className="display" style={{ fontSize: 28 }}>How verification works.</h2>
          <div style={{ marginTop: 20 }}>
            {STEPS.map((s) => (
              <div className="queue-row" key={s.n}>
                <div className="q-top">
                  <span className="q-code">STEP {s.n}</span>
                </div>
                <div className="q-title">{s.title}</div>
                <div className="q-detail">{s.desc}</div>
              </div>
            ))}
          </div>
          <p className="hint" style={{ marginTop: 16, lineHeight: 1.8 }}>
            Payments follow verified measurement — a progress submission on its own never raises a bill. Use{" "}
            <Link to="/contractor/bills" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
              Submit Bill
            </Link>{" "}
            to claim a measured amount.
          </p>
        </div>
      </div>

      <section style={{ marginTop: 64 }}>
        <h2 className="display" style={{ fontSize: 28 }}>Recent submissions.</h2>
        <div className="table-wrap" style={{ marginTop: 20 }}>
          <table className="data data-fixed">
            <colgroup>
              <col style={{ width: "12%" }} /><col style={{ width: "18%" }} /><col style={{ width: "25%" }} /><col style={{ width: "28%" }} /><col style={{ width: "17%" }} />
            </colgroup>
            <thead>
              <tr><th>Date</th><th>Contract</th><th>Submission</th><th>Amount</th><th style={{ textAlign: "right" }}>Status</th></tr>
            </thead>
            <tbody>
              {submissions.map((s, i) => (
                <tr key={s.date + s.update + i}>
                  <td className="mono-cell">{s.date}</td>
                  <td className="mono-cell">{s.code}</td>
                  <td>{s.update}</td>
                  <td className="mono-cell">{s.amountLabel && s.amountLabel.startsWith("Rs") ? formatRs(Number(s.amountLabel.replace(/[^0-9]/g, ""))) : s.amountLabel ?? "Note"}</td>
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
        <p className="hint" style={{ marginTop: 12 }}>
          Submitted by {CONTRACTOR.userName}, {CONTRACTOR.legalName}. Verified submissions match the published log on the public pages.
        </p>
      </section>
    </>
  );
}
