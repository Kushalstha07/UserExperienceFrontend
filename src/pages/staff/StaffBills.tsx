import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useStaff } from "../../staff-context";
import { formatCount, formatRs } from "../../lib/format";

export default function StaffBills() {
  const { isDefaultScope, billsQueue, paidBills, verifyBill } = useStaff();
  const [selectedBill, setSelectedBill] = useState(billsQueue[0]?.bill ?? "");
  const [voucher, setVoucher] = useState(billsQueue[0]?.voucher ?? "");
  // Confirmation must be given deliberately — it is never pre-ticked.
  const [confirmed, setConfirmed] = useState(false);
  const [notice, setNotice] = useState("");

  const bill = billsQueue.find((b) => b.bill === selectedBill) ?? billsQueue[0];

  useEffect(() => {
    if (bill) {
      setVoucher(bill.voucher);
      setConfirmed(false);
    }
  }, [selectedBill]); // eslint-disable-line react-hooks/exhaustive-deps

  const variance = bill && bill.measuredRs !== null ? bill.measuredRs - bill.claimedRs : null;
  const netPayable = bill && bill.measuredRs !== null ? bill.measuredRs - bill.retentionRs : null;

  async function onVerify() {
    if (!bill || bill.measuredRs === null || !confirmed) return;
    // The server pays the bill and updates the public record in one step; the
    // notice only appears once that has really happened.
    const label = bill.bill;
    const ok = await verifyBill(label, voucher.trim() || bill.voucher);
    if (ok) setNotice(`Bill ${label} verified and paid — it is now on the public contract page with its voucher.`);
  }

  return (
    <>
      <p className="eyebrow">Staff workspace · Bills &amp; payments</p>
      <h1 className="display" style={{ fontSize: 40, marginTop: 10 }}>Bills to verify and pay.</h1>
      <p className="muted" style={{ margin: "12px 0 0", fontSize: 15, maxWidth: 640 }}>
        Measurements become bills, and bills become vouchers. Nothing is paid until the measurement behind it is verified.
      </p>

      {!isDefaultScope && (
        <div className="staff-scope-note">
          Demo workspace dataset: Suryabinayak, Ward 7 bills. Switch the sidebar scope back to Suryabinayak · Ward 7 to work this queue.
        </div>
      )}

      <div className="summary-strip">
        <span>{billsQueue.length} awaiting verification</span>
        <span>·</span>
        <span>4 paid this month</span>
        <span>·</span>
        <span>Paid in Ward 7 · Rs 3,18,55,000</span>
        <span>·</span>
        <span>Next voucher VCH-2082-031</span>
      </div>

      <div className="detail-grid" style={{ marginTop: 40 }}>
        <div>
          <h2 className="display" style={{ fontSize: 28 }}>Awaiting verification.</h2>
          <div style={{ marginTop: 12 }}>
            {billsQueue.map((b) => (
              <button
                key={b.bill}
                type="button"
                onClick={() => { setSelectedBill(b.bill); setNotice(""); }}
                className={`queue-row${bill?.bill === b.bill ? " selected" : ""}`}
                style={{ width: "100%", textAlign: "left", background: "none", border: 0, borderBottom: "1px solid var(--line)", cursor: "pointer", fontFamily: "var(--sans)", display: "block" }}
              >
                <span style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
                  <span className="q-code">{b.bill} · {b.code}</span>
                  <span className="mono" style={{ fontSize: 12 }}>{formatRs(b.measuredRs ?? b.claimedRs)}</span>
                </span>
                <span className="q-title" style={{ display: "block", marginTop: 6 }}>{b.contractTitle}</span>
                <span className="q-detail" style={{ display: "block" }}>
                  {b.measuredRs === null ? (
                    <>Claimed {formatRs(b.claimedRs)} · measurement not entered yet</>
                  ) : (
                    <>
                      Claimed {formatRs(b.claimedRs)} · measured {formatRs(b.measuredRs)} · variance{" "}
                      {b.measuredRs - b.claimedRs === 0 ? (
                        "Rs 0"
                      ) : (
                        <span style={{ color: "var(--amber)" }}>{formatRs(Math.abs(b.measuredRs - b.claimedRs))} short</span>
                      )}
                    </>
                  )}
                </span>
                <span
                  className="text-link"
                  style={{ display: "inline-block", marginTop: 6, fontSize: 13, color: "var(--green)", textDecoration: "underline", textUnderlineOffset: 3 }}
                >
                  {b.measuredRs === null ? "View →" : "Verify →"}
                </span>
              </button>
            ))}
            {billsQueue.length === 0 && <p className="muted" style={{ padding: "20px 0" }}>No bills are awaiting verification.</p>}
          </div>
        </div>

        {bill ? (
          <div className="panel act">
            <p className="panel-heading">Bill {bill.bill} · Verification</p>
            <h2 className="display" style={{ fontSize: 24 }}>Verify bill {bill.bill}</h2>

            <div style={{ marginTop: 20 }}>
              {[
                ["Contract", bill.code, true],
                ["Claimed", formatRs(bill.claimedRs), true],
                ["Measured", bill.measuredRs !== null ? formatRs(bill.measuredRs) : "Not entered yet", true],
                ["Variance", variance === null ? "—" : formatRs(Math.abs(variance)), true],
                ["Measured by", bill.measuredRs !== null ? "S. Maharjan" : "—", true],
                ["Measured on", bill.measuredRs !== null ? "2082-02-14" : "—", true],
                ["Retention (5%)", formatRs(bill.retentionRs), true],
                ["Net payable", netPayable !== null ? formatRs(netPayable) : "—", true],
              ].map(([k, v, mono]) => (
                <div className="fact-row" key={k as string}>
                  <span className="k">{k}</span>
                  <span className={`val${mono ? " mono" : ""}`} style={k === "Variance" && variance !== null && variance < 0 ? { color: "var(--amber)" } : undefined}>
                    {v}
                  </span>
                </div>
              ))}
            </div>

            {bill.measuredRs === null ? (
              <p className="login-error" role="status">
                This bill has no measurement yet.{" "}
                <Link to="/staff/measurements" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
                  Enter the measurement first →
                </Link>
              </p>
            ) : (
              <>
                <label className="lab" htmlFor="bill-voucher">Voucher no.</label>
                <input id="bill-voucher" className="input mono" value={voucher} onChange={(e) => setVoucher(e.target.value)} />
                <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13, marginTop: 16, cursor: "pointer" }}>
                  <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
                  Measurement verified on site
                </label>
                <button
                  type="button"
                  className="btn-black"
                  style={{ width: "100%", height: 48, marginTop: 16 }}
                  disabled={!confirmed}
                  onClick={onVerify}
                >
                  Verify and send to Accounts
                </button>
                {variance !== null && variance < 0 && (
                  <p className="hint" style={{ color: "var(--amber)" }}>
                    Measured is {formatRs(Math.abs(variance))} below the claim — payment will be on the measured amount.
                  </p>
                )}
              </>
            )}
            {notice && (
              <p className="hint" role="status" style={{ color: "var(--green)", marginTop: 12 }}>{notice}</p>
            )}
            {!notice && bill.measuredRs !== null && (
              <p className="hint">Accounts pays against the voucher. The paid bill appears on the public contract page immediately — it is never edited after that.</p>
            )}
          </div>
        ) : (
          <div className="panel">
            <p className="panel-heading">Verification</p>
            <p className="muted">Select a bill from the queue.</p>
          </div>
        )}
      </div>

      <section style={{ marginTop: 64 }}>
        <h2 className="display" style={{ fontSize: 28 }}>Paid bills.</h2>
        <div className="table-wrap" style={{ marginTop: 20 }}>
          <table className="data data-fixed">
            <colgroup>
              <col style={{ width: "11%" }} /><col style={{ width: "8%" }} /><col style={{ width: "19%" }} />
              <col style={{ width: "17%" }} /><col style={{ width: "19%" }} /><col style={{ width: "26%" }} />
            </colgroup>
            <thead>
              <tr><th>Date</th><th>Bill</th><th>Contract</th><th>Amount paid</th><th>Voucher</th><th>Paid by</th></tr>
            </thead>
            <tbody>
              {paidBills.map((p, i) => (
                <tr key={i}>
                  <td className="mono-cell">{p.date}</td>
                  <td className="mono-cell">{p.bill}</td>
                  <td className="mono-cell">{p.code}</td>
                  <td className="mono-cell">{formatRs(p.amountRs)}</td>
                  <td className="mono-cell">{p.voucher}</td>
                  <td className="muted">{p.paidBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="hint" style={{ marginTop: 12 }}>{formatCount(paidBills.length)} bills paid in this demo workspace.</p>
      </section>
    </>
  );
}
