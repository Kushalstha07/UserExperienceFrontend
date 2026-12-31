import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MEASUREMENT_BILLS, TODAY, type BillQueueItem, type MeasurementBill } from "../../data/staff";
import { useStaff } from "../../staff-context";
import { formatRs, statusLabel } from "../../lib/format";

type WaitingBill = MeasurementBill & { live: BillQueueItem };

export default function StaffMeasurements() {
  const { isDefaultScope, measurements, addMeasurement, billsQueue } = useStaff();

  // Only bills that are still waiting in the workspace are listed, each with its
  // live claimed / measured state. A bill that has been verified leaves the queue
  // and disappears from here.
  const waiting = useMemo(
    () =>
      MEASUREMENT_BILLS.map((b) => ({ ...b, live: billsQueue.find((q) => q.bill === b.bill && q.code === b.code) })).filter(
        (b): b is WaitingBill => !!b.live
      ),
    [billsQueue]
  );
  const unmeasured = waiting.filter((b) => b.live.measuredRs === null);
  const measuredCount = waiting.length - unmeasured.length;

  const [selectedId, setSelectedId] = useState("");
  const [qtys, setQtys] = useState<Record<string, number[]>>(() =>
    Object.fromEntries(MEASUREMENT_BILLS.map((b) => [b.bill, b.items.map((i) => i.qty)]))
  );
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState<string | null>(null);
  const [savedBills, setSavedBills] = useState<Set<string>>(new Set());

  const bill = waiting.find((b) => b.bill === selectedId) ?? waiting[0];
  const amounts = bill ? bill.items.map((item, i) => item.rateRs * (qtys[bill.bill]?.[i] ?? item.qty)) : [];
  const total = amounts.reduce((a, b) => a + b, 0);
  const variance = bill ? total - bill.live.claimedRs : 0;

  const recent = useMemo(() => measurements.slice(0, 6), [measurements]);

  async function save(status: "ENTERED" | "DRAFT") {
    if (!bill) return;
    // Saved on the server first; the bill only becomes verifiable once it is.
    const ok = await addMeasurement(
      {
        date: TODAY,
        code: bill.code,
        bill: bill.bill,
        amountRs: total,
        enteredBy: "S. Maharjan",
        status,
      },
      bill.items.map((it, i) => ({ name: it.name, unit: it.unit, qty: qtys[bill.bill]?.[i] ?? it.qty, rateRs: it.rateRs }))
    );
    if (!ok) return;
    if (status === "ENTERED") setSavedBills((s) => new Set(s).add(bill.bill));
    setSaved(
      status === "ENTERED"
        ? `Measurement saved for bill ${bill.bill} — it is ready to verify in Bills & payments. It does not publish until it is verified.`
        : `Draft saved for bill ${bill.bill}.`
    );
  }

  return (
    <>
      <p className="eyebrow">Staff workspace · Measurements</p>
      <h1 className="display" style={{ fontSize: 40, marginTop: 10 }}>Measurements to enter.</h1>
      <p className="muted" style={{ margin: "12px 0 0", fontSize: 15, maxWidth: 640 }}>
        Measure the work on site, enter quantities, and the bill can be raised. Nothing publishes until it is verified.
      </p>

      {!isDefaultScope && (
        <div className="staff-scope-note">
          Demo workspace dataset: Suryabinayak, Ward 7. Switch the sidebar scope back to Suryabinayak · Ward 7 to work the curated queue.
        </div>
      )}

      <div className="summary-strip">
        <span>{unmeasured.length} bill{unmeasured.length === 1 ? "" : "s"} awaiting measurement</span>
        <span>·</span>
        <span>{measuredCount} measured — ready to verify</span>
        <span>·</span>
        <span>Last entry {measurements[0]?.date ?? "—"}</span>
      </div>

      <div className="detail-grid" style={{ marginTop: 40 }}>
        <div>
          <h2 className="display" style={{ fontSize: 28 }}>Waiting to be measured.</h2>
          <div style={{ marginTop: 12 }}>
            {waiting.map((b) => (
              <button
                key={b.bill}
                type="button"
                onClick={() => { setSelectedId(b.bill); setSaved(null); }}
                className={`queue-row${bill && b.bill === bill.bill ? " selected" : ""}`}
                style={{ width: "100%", textAlign: "left", background: "none", border: 0, borderBottom: "1px solid var(--line)", cursor: "pointer", fontFamily: "var(--sans)" }}
              >
                <span className="q-code">{b.bill} · {b.code}</span>
                <span className="q-title" style={{ display: "block" }}>{b.contractTitle}</span>
                <span className="q-detail" style={{ display: "block" }}>
                  Claimed {formatRs(b.live.claimedRs)} ·{" "}
                  {b.live.measuredRs === null
                    ? "waiting to be measured"
                    : `measured ${formatRs(b.live.measuredRs)} — ready to verify`}
                  {" · "}{b.dueLabel}
                  {savedBills.has(b.bill) ? " · measurement saved" : ""}
                </span>
              </button>
            ))}
            {waiting.length === 0 && (
              <p className="muted" style={{ padding: "20px 0" }}>
                Nothing is waiting to be measured — every bill in the queue already has a measurement.
              </p>
            )}
          </div>
        </div>

        {bill ? (
          <div className="panel act">
            <p className="panel-heading">New measurement</p>
            <h2 className="display" style={{ fontSize: 24 }}>Bill {bill.bill} · {bill.contractTitle}</h2>

            <div className="table-wrap" style={{ marginTop: 20 }}>
              <table className="data compact">
                <thead>
                  <tr><th>Item</th><th>Qty</th><th>Amount</th></tr>
                </thead>
                <tbody>
                  {bill.items.map((item, i) => (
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
                          value={qtys[bill.bill]?.[i] ?? item.qty}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            setQtys((prev) => ({ ...prev, [bill.bill]: (prev[bill.bill] ?? []).map((q, j) => (j === i ? (Number.isFinite(v) ? v : 0) : q)) }));
                            setSaved(null);
                          }}
                          aria-label={`Quantity for ${item.name}`}
                        />
                      </td>
                      <td className="mono-cell">{formatRs(amounts[i])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ textAlign: "right", marginTop: 14 }}>
              <span className="mono" style={{ fontSize: 13, fontWeight: 500 }}>MEASUREMENT TOTAL&nbsp;&nbsp;<span style={{ whiteSpace: "nowrap" }}>{formatRs(total)}</span></span>
              <div className="hint" style={variance !== 0 ? { color: "var(--amber)" } : undefined}>
                {variance === 0
                  ? "Matches contractor claim · variance Rs 0"
                  : `Variance vs claim: ${formatRs(Math.abs(variance))} ${variance > 0 ? "over" : "under"}`}
              </div>
            </div>

            <label className="lab" htmlFor="meas-note">Site note</label>
            <textarea
              id="meas-note"
              className="input plain"
              rows={2}
              placeholder="Site note — weather, workforce, anything unusual…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <p className="hint" style={{ marginTop: 10 }}>Site photos · 4 attached ↓</p>

            <div style={{ display: "flex", gap: 16, alignItems: "center", marginTop: 16, flexWrap: "wrap" }}>
              <button type="button" className="btn-black" style={{ width: 170 }} onClick={() => save("ENTERED")}>
                Save measurement
              </button>
              <button type="button" onClick={() => save("DRAFT")} className="btn-ghost">
                Save draft
              </button>
            </div>
            {saved ? (
              <p className="hint" role="status" style={{ color: "var(--green)", marginTop: 12 }}>{saved}</p>
            ) : (
              <p className="hint">Saving completes the measurement behind bill {bill.bill}. It stays in the workspace until verified — it does not publish yet.</p>
            )}
          </div>
        ) : (
          <div className="panel">
            <p className="panel-heading">New measurement</p>
            <p className="muted">No bill is waiting for a measurement right now.</p>
            <p style={{ marginTop: 12 }}>
              <Link to="/staff/bills" className="text-link" style={{ fontSize: 14, color: "var(--green)", textDecoration: "underline", textUnderlineOffset: 4 }}>
                Go to Bills &amp; payments →
              </Link>
            </p>
          </div>
        )}
      </div>

      <section style={{ marginTop: 64 }}>
        <h2 className="display" style={{ fontSize: 28 }}>Recent measurements.</h2>
        <div className="table-wrap" style={{ marginTop: 20 }}>
          <table className="data data-fixed">
            <colgroup>
              <col style={{ width: "12%" }} /><col style={{ width: "20%" }} /><col style={{ width: "9%" }} />
              <col style={{ width: "18%" }} /><col style={{ width: "21%" }} /><col style={{ width: "20%" }} />
            </colgroup>
            <thead>
              <tr><th>Date</th><th>Contract</th><th>Bill</th><th>Amount</th><th>Entered by</th><th>Status</th></tr>
            </thead>
            <tbody>
              {recent.map((m, i) => (
                <tr key={i}>
                  <td className="mono-cell">{m.date}</td>
                  <td className="mono-cell">{m.code}</td>
                  <td className="mono-cell">{m.bill}</td>
                  <td className="mono-cell">{formatRs(m.amountRs)}</td>
                  <td>{m.enteredBy}</td>
                  <td>
                    <span className={`status${m.status === "DRAFT" ? " status-neutral" : ""}`}>{statusLabel(m.status)}</span>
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
