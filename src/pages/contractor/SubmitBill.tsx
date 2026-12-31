import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MEASUREMENT_BILLS, TODAY } from "../../data/staff";
import { flagshipPayments } from "../../data/contractor";
import { formatRs } from "../../lib/format";
import { fetchContractorBill, postContractorBillClaim } from "../../lib/api";

export default function SubmitBill() {
  const localBill = MEASUREMENT_BILLS.find((b) => b.bill === "RB-4")!;
  const [apiBill, setApiBill] = useState<any | null>(null);
  const [apiItems, setApiItems] = useState<any[] | null>(null);
  const [apiPayments, setApiPayments] = useState<any[] | null>(null);
  const [qtys, setQtys] = useState<number[]>(localBill.items.map((i) => i.qty));
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetchContractorBill().then((rows) => {
      if (cancelled || !rows) return;
      setApiBill(rows.bill);
      setApiItems(rows.items);
      setApiPayments(rows.payments);
      if (rows.items?.length) setQtys(rows.items.map((i) => i.qty));
    });
    return () => { cancelled = true; };
  }, []);

  const bill = apiBill
    ? { ...localBill, code: apiBill.code, contractTitle: apiBill.contractTitle, claimedRs: apiBill.claimedRs }
    : localBill;
  const items = apiItems && apiItems.length ? apiItems : localBill.items;
  const amounts = items.map((item: any, i: number) => item.rateRs * (qtys[i] ?? item.qty));
  const total = amounts.reduce((a: number, b: number) => a + b, 0);
  const retention = Math.round(total * 0.05);
  const net = total - retention;
  const paid = (apiPayments ?? flagshipPayments()).filter((p: any) => p.status === "PAID");

  async function submit() {
    setError("");
    const payloadItems = items.map((item: any, i: number) => ({
      name: item.name,
      unit: item.unit,
      qty: qtys[i] ?? item.qty,
      rateRs: item.rateRs,
    }));
    const result = await postContractorBillClaim({ items: payloadItems, note: note.trim() || undefined });
    if (!result.ok) {
      if (result.reason === "rejected") {
        // The ward office refused this claim (for example, the bill is already paid) — say so and stop.
        setError(`The ward office could not accept this claim. ${result.message}`);
        return;
      }
      setError("Could not reach the ward office system. Your claim is shown as a demo submission — try again with the backend running.");
    }
    setSent(true);
  }

  return (
    <>
      <p className="eyebrow">Contractor workspace · Submit Bill</p>
      <h1 className="display" style={{ fontSize: 40, marginTop: 10 }}>Claim bill RB-4.</h1>
      <p className="muted" style={{ margin: "12px 0 0", fontSize: 15, maxWidth: 640 }}>
        Claim the measured work for {bill.code}. The ward engineer measures on site, accounts deducts 5% retention,
        and the voucher number publishes when it is paid.
      </p>

      <div className="summary-strip">
        <span>Contract {bill.code}</span>
        <span>·</span>
        <span>Claim due {TODAY}</span>
        <span>·</span>
        <span className="amber">Being measured</span>
      </div>

      <div className="detail-grid" style={{ marginTop: 36 }}>
        <div className="panel act">
          <p className="panel-heading">New bill claim</p>
          <h2 className="display" style={{ fontSize: 24 }}>Bill RB-4 · {bill.contractTitle}</h2>

          <div className="table-wrap" style={{ marginTop: 20 }}>
            <table className="data compact">
              <thead>
                <tr><th>Item</th><th>Qty claimed</th><th>Amount</th></tr>
              </thead>
              <tbody>
                {items.map((item: any, i: number) => (
                  <tr key={item.name}>
                    <td style={{ fontSize: 13 }}>
                      {item.name}
                      <span className="muted" style={{ display: "block", fontSize: 12, marginTop: 2 }}>{formatRs(item.rateRs)} / {item.unit}</span>
                    </td>
                    <td>
                      <input
                        className="input counter-input"
                        type="number"
                        min={0}
                        value={qtys[i] ?? item.qty}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          setQtys((prev) => prev.map((q, j) => (j === i ? (Number.isFinite(v) ? v : 0) : q)));
                          setSent(false);
                        }}
                        aria-label={`Quantity claimed for ${item.name}`}
                      />
                    </td>
                    <td className="mono-cell">{formatRs(amounts[i])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: 16 }}>
            <div className="fact-row">
              <span className="k">Gross claim</span>
              <span className="val mono">{formatRs(total)}</span>
            </div>
            <div className="fact-row">
              <span className="k">Retention (5%, deducted by accounts)</span>
              <span className="val mono">− {formatRs(retention)}</span>
            </div>
            <div className="fact-row">
              <span className="k">Net payable if verified in full</span>
              <span className="val mono">{formatRs(net)}</span>
            </div>
          </div>

          <label className="lab" htmlFor="claim-note">Claim note</label>
          <textarea
            id="claim-note"
            className="input plain"
            rows={2}
            placeholder="Anything the engineer should know? Weather, access, joint measurement time…"
            value={note}
            onChange={(e) => { setNote(e.target.value); setSent(false); }}
          />
          <p className="hint" style={{ marginTop: 10 }}>Measurement attachments · measurement book copies and site photos ↓</p>

          {error && <div className="login-error" role="alert">{error}</div>}
          <button type="button" className="btn-black" style={{ width: "100%", height: 48, marginTop: 16 }} onClick={submit}>
            Submit claim to engineer
          </button>
          {sent ? (
            <p className="hint" role="status" style={{ color: "var(--green)", marginTop: 12 }}>
              Claim submitted for bill RB-4 (demo). S. Maharjan measures it on site; accounts pays only the verified
              amount. Track it under{" "}
              <Link to="/contractor/payments" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
                Payments &amp; Vouchers →
              </Link>
            </p>
          ) : (
            <p className="hint">The engineer can verify less than claimed if site quantities differ. The verified amount is what publishes.</p>
          )}
        </div>

        <div>
          <h2 className="display" style={{ fontSize: 28 }}>Your bills.</h2>
          <div style={{ marginTop: 12 }}>
            <div className="queue-row selected">
              <div className="q-top">
                <span className="q-code">RB-4 · {bill.code}</span>
                <span className="mono" style={{ fontSize: 11, color: "var(--amber)" }}>THIS WEEK</span>
              </div>
              <div className="q-title">{bill.contractTitle}</div>
              <div className="q-detail">Claim {formatRs(bill.claimedRs)} · {sent ? "submitted — with the engineer" : "ready to submit"}</div>
            </div>
            {paid.map((p) => (
              <div className="queue-row" key={p.bill}>
                <div className="q-top">
                  <span className="q-code">{p.bill} · {bill.code}</span>
                  <span className="mono" style={{ fontSize: 11, color: "var(--green)" }}>PAID</span>
                </div>
                <div className="q-title">{formatRs(p.amountRs)}</div>
                <div className="q-detail">
                  {p.voucher ? `${p.voucher} · ` : ""}
                  {p.paidDate ?? p.period}
                </div>
              </div>
            ))}
          </div>
          <p className="hint" style={{ marginTop: 16, lineHeight: 1.7 }}>
            Paid bills match the public contract page. Retention amounts are released after contract completion.
          </p>
        </div>
      </div>
    </>
  );
}
