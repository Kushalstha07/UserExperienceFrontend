import { type FormEvent, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CONTRACTS } from "../../data/contracts";
import { palikaById, palikaShort } from "../../data/palikas";
import { provinceById } from "../../data/provinces";
import { SURYABINAYAK_WARDS } from "../../data/wards";
import { DASHBOARD_QUEUE, TODAY, type QueueItem, type StaffDocument } from "../../data/staff";
import { useStaff } from "../../staff-context";
import { formatCount, formatRs } from "../../lib/format";

const TYPE_MAP: Record<string, string> = {
  "Measurement entered": "MEASUREMENT",
  "Bill paid": "BILL PAID",
  "Progress note": "NOTE",
  "Site photos verified": "PHOTO",
  "Completion report": "DOCUMENT",
};

// The curated Ward 7 queue mixes live items (bills, questions — generated from
// workspace state) with a few standing notes. Only the standing notes are kept.
function keepCurated(item: QueueItem, documents: StaffDocument[]): boolean {
  if (item.id === "q-w3-note") return true;
  if (item.id === "q-w11-comp") return documents.some((d) => d.id === "doc-4" && d.visibility === "DRAFT");
  return false;
}

export default function DashboardPage() {
  const { scope, isDefaultScope, published, addPublished, billsQueue, questions, documents } = useStaff();
  const palika = palikaById(scope.palikaId)!;
  const province = provinceById(scope.provinceId)!;
  const [contractId, setContractId] = useState("sbm-2079-w7-014");
  const [type, setType] = useState("Measurement entered");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);

  const scopeContracts = useMemo(
    () => CONTRACTS.filter((c) => c.palikaId === scope.palikaId && c.ward === scope.ward),
    [scope]
  );
  const palikaContracts = useMemo(
    () => CONTRACTS.filter((c) => c.palikaId === scope.palikaId),
    [scope.palikaId]
  );

  // For the Ward 7 workspace the KPIs and queue come from the live workspace —
  // bills, questions and documents as the API knows them — so they move with
  // every verification, measurement and reply. "Open contracts" is the ward
  // profile figure, the same number citizens see on the public Ward 7 page.
  const wardProfile = SURYABINAYAK_WARDS.find((w) => w.ward === scope.ward);
  const awaitingMeasurement = billsQueue.filter((b) => b.measuredRs === null);
  const toVerify = billsQueue.filter((b) => b.measuredRs !== null);
  const openQuestions = questions.filter((q) => q.status === "OPEN");
  const wardQuestions = openQuestions.filter((q) => q.ward === scope.ward);

  const kpis = isDefaultScope
    ? [
        { label: "Open contracts in Ward 7", value: String(wardProfile?.openContracts ?? scopeContracts.filter((c) => c.status !== "completed").length) },
        { label: "Awaiting measurement", value: String(awaitingMeasurement.length) },
        { label: "Payments to verify", value: String(toVerify.length) },
        { label: "Questions unanswered", value: String(wardQuestions.length), amber: true },
      ]
    : [
        { label: `Open contracts in Ward ${scope.ward}`, value: formatCount(scopeContracts.filter((c) => c.status !== "completed").length) },
        { label: "Awaiting measurement", value: formatCount(scopeContracts.filter((c) => c.status === "ongoing").length) },
        { label: "Payments to verify", value: formatCount(scopeContracts.filter((c) => c.status === "behind").length) },
        { label: "Published in palika", value: formatCount(palika.openContracts), amber: false },
      ];

  const queue: QueueItem[] = isDefaultScope
    ? [
        ...toVerify.map((b) => ({
          id: `verify-${b.bill}`,
          codeLine: `${b.code} · BILL ${b.bill}`,
          title: `Bill ${b.bill} is measured — verify and send to Accounts`,
          detail: `Claimed ${formatRs(b.claimedRs)} · measured ${formatRs(b.measuredRs ?? 0)}`,
          dueLabel: "Today",
          dueKind: "today" as const,
          actionLabel: "Verify →",
          href: "/staff/bills",
        })),
        ...awaitingMeasurement.map((b) => ({
          id: `measure-${b.bill}`,
          codeLine: `${b.code} · BILL ${b.bill}`,
          title: `Measurement for bill ${b.bill}`,
          detail: `${formatRs(b.claimedRs)} claimed · submitted by contractor`,
          dueLabel: "Today",
          dueKind: "today" as const,
          actionLabel: "Enter measurement →",
          href: "/staff/measurements",
        })),
        ...[...openQuestions]
          .sort((a, b) => (a.ward === scope.ward ? -1 : 1) - (b.ward === scope.ward ? -1 : 1))
          .map((q) => ({
            id: `q-${q.id}`,
            codeLine: `${q.id} · CITIZEN QUESTION`,
            title: `\u201C${q.question}\u201D`,
            detail: `Asked by ${q.askedBy} · ${q.dueLabel}`,
            dueLabel: q.askedDate,
            dueKind: (q.dueKind === "done" ? "date" : q.dueKind) as QueueItem["dueKind"],
            actionLabel: "Draft reply →",
            href: "/staff/questions",
          })),
        ...DASHBOARD_QUEUE.filter((item) => keepCurated(item, documents)),
      ]
    : [...scopeContracts]
        .sort((a, b) => (a.status === "behind" ? -1 : 1) - (b.status === "behind" ? -1 : 1))
        .slice(0, 4)
        .map((c) => ({
          id: c.id,
          codeLine: `${c.code} · ${c.sector.toUpperCase()}`,
          title: c.title,
          detail: `${c.contractor} · due ${c.dueDate}`,
          dueLabel: c.status === "behind" ? `${c.behindDays} days behind` : c.dueDate,
          dueKind: c.status === "behind" ? "overdue" : "date",
          actionLabel: "Open in Contracts →",
          href: "/staff/contracts",
        }));

  async function onPublish(e: FormEvent) {
    e.preventDefault();
    const contract = CONTRACTS.find((c) => c.id === contractId) ?? palikaContracts[0];
    if (!contract) return;
    const firstLine = note.trim().split("\n")[0];
    // Saved on the server first; the public updates log shows it straight away.
    const ok = await addPublished({
      code: contract.code,
      update: `${type}${firstLine ? ` — ${firstLine.slice(0, 70)}` : ""}`,
      type: TYPE_MAP[type] ?? "NOTE",
      by: "S. Maharjan",
    });
    if (ok) setSent(true);
  }

  return (
    <>
      <p className="eyebrow">
        Staff workspace · {palika.name} · Ward {scope.ward}
      </p>
      <h1 className="display" style={{ marginTop: 10 }}>Good morning, S. Maharjan.</h1>
      <p className="muted" style={{ margin: "12px 0 0", fontSize: 15 }}>
        {TODAY} · {province.name} Province. {queue.length} item{queue.length === 1 ? "" : "s"} need your sign-off today.
      </p>

      {!isDefaultScope && (
        <div className="staff-scope-note">
          Showing the computed queue for {palika.name}, Ward {scope.ward} from the demo dataset. The curated sign-off
          items are for Suryabinayak, Ward 7.
        </div>
      )}

      <div className="kpi-strip">
        {kpis.map((k) => (
          <div className={`kpi${k.amber ? " attention" : ""}`} key={k.label}>
            <div className="k-label">{k.label}</div>
            <div className="k-num" style={k.amber ? { color: "var(--amber)" } : undefined}>{k.value}</div>
          </div>
        ))}
      </div>

      <div className="detail-grid" style={{ marginTop: 40 }}>
        <div>
          <h2 className="display" style={{ fontSize: 28 }}>Needs your sign-off.</h2>
          <div style={{ marginTop: 12 }}>
            {queue.map((item) => (
              <div className="queue-row" key={item.id}>
                <div className="q-top">
                  <span className="q-code">{item.codeLine}</span>
                  <span
                    className="mono"
                    style={{ fontSize: 11, color: item.dueKind === "date" ? "var(--muted)" : "var(--amber)" }}
                  >
                    {item.dueKind === "today" ? "Today" : item.dueKind === "overdue" ? item.dueLabel.toUpperCase() : item.dueLabel}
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
                    {item.actionLabel}
                  </Link>
                </div>
              </div>
            ))}
            {queue.length === 0 && <p className="muted" style={{ padding: "20px 0" }}>Nothing needs sign-off in this ward right now.</p>}
          </div>
        </div>

        <form className="panel act" onSubmit={onPublish}>
          <p className="panel-heading">New update</p>
          <h2 className="display" style={{ fontSize: 24 }}>Publish a register update</h2>

          <label className="lab" htmlFor="pub-contract">Contract</label>
          <select id="pub-contract" className="select" value={contractId} onChange={(e) => setContractId(e.target.value)}>
            {palikaContracts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} · {palikaShort(palika)} Ward {c.ward} — {c.title}
              </option>
            ))}
          </select>

          <label className="lab" htmlFor="pub-type">Update type</label>
          <select id="pub-type" className="select" value={type} onChange={(e) => setType(e.target.value)}>
            {Object.keys(TYPE_MAP).map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <label className="lab" htmlFor="pub-note">Site note</label>
          <textarea
            id="pub-note"
            className="input plain"
            rows={3}
            placeholder="What changed on site? Quantities, photos, next step…"
            value={note}
            onChange={(e) => { setNote(e.target.value); setSent(false); }}
          />
          <p className="hint" style={{ marginTop: 10 }}>Site photos · 4 attached ↓</p>

          <button className="btn-black" type="submit" style={{ width: "100%", height: 48, marginTop: 16 }}>
            Publish update
          </button>
          {sent ? (
            <p className="hint" role="status" style={{ color: "var(--green)" }}>
              Published — it is now on the public updates log for this contract.{" "}
              <Link to="/staff/published" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>View in Published Updates →</Link>
            </p>
          ) : (
            <p className="hint">Appears on the public updates log right away. Published entries are never edited.</p>
          )}
        </form>
      </div>

      <section style={{ marginTop: 64 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12 }}>
          <h2 className="display" style={{ fontSize: 28 }}>Published this week.</h2>
          <Link to="/staff/published" className="text-link" style={{ fontSize: 13, textDecoration: "underline", textUnderlineOffset: 4 }}>
            All published updates →
          </Link>
        </div>
        <div className="table-wrap" style={{ marginTop: 20 }}>
          <table className="data data-fixed">
            <colgroup>
              <col style={{ width: "11%" }} /><col style={{ width: "18%" }} /><col style={{ width: "47%" }} /><col style={{ width: "24%" }} />
            </colgroup>
            <thead>
              <tr><th>Date</th><th>Contract</th><th>Update</th><th>Published by</th></tr>
            </thead>
            <tbody>
              {published.slice(0, 5).map((p, i) => (
                <tr key={i}>
                  <td className="mono-cell">{p.date}</td>
                  <td className="mono-cell">{p.code}</td>
                  <td>{p.update}</td>
                  <td className="muted">{p.by}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
