import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CONTRACTS, paymentsFor } from "../../data/contracts";
import { FLAGSHIP_ID, WARD2_ID, flagshipPayments } from "../../data/contractor";
import { formatRs, statusLabel } from "../../lib/format";
import { fetchContractorPayments } from "../../lib/api";
import type { Payment } from "../../data/types";

export default function ContractorPayments() {
  const flagshipLocal = CONTRACTS.find((c) => c.id === FLAGSHIP_ID)!;
  const ward2Local = CONTRACTS.find((c) => c.id === WARD2_ID)!;
  const [apiContracts, setApiContracts] = useState<any[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchContractorPayments().then((rows) => {
      if (!cancelled && rows) setApiContracts(rows.contracts);
    });
    return () => { cancelled = true; };
  }, []);

  const flagshipApi = apiContracts?.find((c) => c.id === FLAGSHIP_ID);
  const ward2Api = apiContracts?.find((c) => c.id === WARD2_ID);

  const flagship = flagshipApi ?? flagshipLocal;
  const ward2 = ward2Api ?? ward2Local;
  const flagshipPays: Payment[] = flagshipApi ? flagshipApi.payments : flagshipPayments();
  const flagshipPaidTotal = flagshipApi
    ? flagshipApi.paidTotalRs
    : flagshipPays.filter((p) => p.status === "PAID").reduce((s, p) => s + p.amountRs, 0);
  const rb4 = flagshipPays.find((p) => p.bill === "RB-4") ?? flagshipPayments().find((p) => p.bill === "RB-4")!;
  const ward2Payments: Payment[] = ward2Api ? ward2Api.payments : paymentsFor(ward2Local);
  const ward2PaidTotal = ward2Api
    ? ward2Api.paidTotalRs
    : ward2Payments.filter((p) => p.status === "PAID").reduce((s, p) => s + p.amountRs, 0);

  return (
    <>
      <p className="eyebrow">Contractor workspace · Payments &amp; Vouchers</p>
      <h1 className="display" style={{ fontSize: 40, marginTop: 10 }}>Payments &amp; vouchers.</h1>
      <p className="muted" style={{ margin: "12px 0 0", fontSize: 15, maxWidth: 640 }}>
        Every paid bill, with its voucher number — the same amounts published on the public contract pages.
      </p>

      <div className="summary-strip">
        <span>Ward 7 road paid {formatRs(flagshipPaidTotal)}</span>
        <span>·</span>
        <span>Ward 2 road paid {formatRs(ward2PaidTotal)}</span>
        <span>·</span>
        <span className="amber">RB-4 awaiting measurement</span>
      </div>

      <section style={{ marginTop: 40 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12 }}>
          <h2 className="display" style={{ fontSize: 28 }}>SBM/2079/W7-014 — Ward 7 road rehabilitation.</h2>
          <Link to={`/contracts/${flagship.id}`} className="text-link" style={{ fontSize: 13, textDecoration: "underline", textUnderlineOffset: 4 }}>
            Public record →
          </Link>
        </div>
        <p className="muted" style={{ margin: "10px 0 0", fontSize: 14 }}>
          Approved {formatRs(flagship.approvedRs)} · paid {flagship.disbursedPct}% · due {flagship.dueDate}
        </p>
        <div className="table-wrap" style={{ marginTop: 20 }}>
          <table className="data data-fixed">
            <colgroup>
              <col style={{ width: "10%" }} /><col style={{ width: "16%" }} /><col style={{ width: "18%" }} /><col style={{ width: "26%" }} /><col style={{ width: "14%" }} /><col style={{ width: "16%" }} />
            </colgroup>
            <thead>
              <tr><th>Bill</th><th>Period</th><th>Amount</th><th>Voucher</th><th>Paid date</th><th style={{ textAlign: "right" }}>Status</th></tr>
            </thead>
            <tbody>
              {flagshipPays.map((p) => (
                <tr key={p.bill + p.period}>
                  <td className="mono-cell">{p.bill}</td>
                  <td className="mono-cell">{p.period}</td>
                  <td className="mono-cell">{p.amountLabel ?? formatRs(p.amountRs)}</td>
                  <td className="mono-cell">{p.voucher ?? "—"}</td>
                  <td className="mono-cell">{p.paidDate ?? "—"}</td>
                  <td style={{ textAlign: "right" }}>
                    <span className={`status${p.status === "PAID" ? "" : " status-behind"}`}>
                      {statusLabel(p.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="hint" style={{ marginTop: 12, lineHeight: 1.7 }}>
          RB-4 at the claimed {formatRs(rb4.amountRs)}: accounts deducts 5% retention ({formatRs(Math.round(rb4.amountRs * 0.05))}),
          so the net payable is {formatRs(Math.round(rb4.amountRs * 0.95))} if the engineer verifies the claim in full.
        </p>
      </section>

      <section style={{ marginTop: 56 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12 }}>
          <h2 className="display" style={{ fontSize: 28 }}>SBM/2079/W2-063 — Ward 2 gravel road upgrading.</h2>
          <Link to={`/contracts/${ward2.id}`} className="text-link" style={{ fontSize: 13, textDecoration: "underline", textUnderlineOffset: 4 }}>
            Public record →
          </Link>
        </div>
        <p className="muted" style={{ margin: "10px 0 0", fontSize: 14 }}>
          Approved {formatRs(ward2.approvedRs)} · completed {ward2.verifiedDate} · retention released at completion applies.
        </p>
        <div className="table-wrap" style={{ marginTop: 20 }}>
          <table className="data data-fixed">
            <colgroup>
              <col style={{ width: "10%" }} /><col style={{ width: "16%" }} /><col style={{ width: "18%" }} /><col style={{ width: "26%" }} /><col style={{ width: "14%" }} /><col style={{ width: "16%" }} />
            </colgroup>
            <thead>
              <tr><th>Bill</th><th>Period</th><th>Amount</th><th>Voucher</th><th>Paid date</th><th style={{ textAlign: "right" }}>Status</th></tr>
            </thead>
            <tbody>
              {ward2Payments.map((p) => (
                <tr key={p.bill + p.period}>
                  <td className="mono-cell">{p.bill}</td>
                  <td className="mono-cell">{p.period}</td>
                  <td className="mono-cell">{p.amountLabel ?? formatRs(p.amountRs)}</td>
                  <td className="mono-cell">{p.voucher ?? "—"}</td>
                  <td className="mono-cell">{p.paidDate ?? "—"}</td>
                  <td style={{ textAlign: "right" }}>
                    <span className={`status${p.status === "PAID" ? "" : " status-behind"}`}>
                      {statusLabel(p.status)}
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
