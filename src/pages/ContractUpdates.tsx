import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { contractById } from "../data/contracts";
import { palikaById } from "../data/palikas";
import { provinceById } from "../data/provinces";
import { QUESTIONS, PUBLISHED_LOG, type PublishedEntry } from "../data/staff";
import { fetchContract, fetchPublicUpdates, type PublicAnswer } from "../lib/api";
import { formatRs } from "../lib/format";
import type { Contract } from "../data/types";

const TYPE_LABEL: Record<string, string> = {
  MEASUREMENT: "Measurement",
  PHOTO: "Photo",
  "BILL PAID": "Bill paid",
  CORRECTION: "Correction",
  REPLY: "Reply",
  NOTE: "Note",
  DOCUMENT: "Document",
};

export default function ContractUpdates() {
  const { id } = useParams();
  const [type, setType] = useState("");
  const [apiContract, setApiContract] = useState<Contract | null>(null);
  const [apiLog, setApiLog] = useState<PublishedEntry[] | null>(null);
  const [apiAnswers, setApiAnswers] = useState<PublicAnswer[] | null>(null);

  // Read the live record: payments/percentage and whatever the ward office has
  // published since (bill paid, reply, correction). Bundled data is the offline fallback.
  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    const code = contractById(id)?.code;
    fetchContract(id).then((row) => {
      if (!cancelled && row) setApiContract(row);
    });
    fetchPublicUpdates(code).then((r) => {
      if (!cancelled && r) {
        setApiLog(r.log);
        setApiAnswers(r.answered);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const c = apiContract ?? (id ? contractById(id) : undefined);

  const entries = useMemo<PublishedEntry[]>(() => {
    if (!c) return [];
    const fromLog = apiLog ?? PUBLISHED_LOG.filter((p) => p.code === c.code);
    const apiQa = (apiAnswers ?? []).filter((a) => a.contractCode === c.code);
    const fromQuestions: PublishedEntry[] = apiAnswers
      ? apiQa.map((a) => ({
          date: a.answeredInfo?.match(/(\d{4}-\d{2}-\d{2})/)?.[1] ?? a.askedDate,
          code: a.contractCode,
          update: `Reply published (${a.id})`,
          type: "REPLY",
          by: a.answeredInfo?.split("·")[1]?.trim() ?? "Ward office",
        }))
      : QUESTIONS.filter((q) => q.contractCode === c.code && q.status === "ANSWERED").map((q) => ({
          date: q.answeredInfo?.match(/(\d{4}-\d{2}-\d{2})/)?.[1] ?? q.askedDate,
          code: q.contractCode,
          update: `Reply published (${q.id})`,
          type: "REPLY",
          by: q.answeredInfo?.split("·")[1]?.trim() ?? "Ward office",
        }));
    // The backend writes its own REPLY entries; never show the same reply twice.
    const merged = [...fromLog, ...fromQuestions.filter((q) => !fromLog.some((l) => l.update === q.update))];
    return merged.sort((x, y) => (x.date < y.date ? 1 : -1));
  }, [c, apiLog, apiAnswers]);

  const filtered = type ? entries.filter((e) => e.type === type) : entries;
  const types = [...new Set(entries.map((e) => e.type))];

  if (!c) {
    return (
      <main className="container" style={{ paddingTop: 64, paddingBottom: 96 }}>
        <p className="eyebrow">Not found</p>
        <h1 className="display" style={{ marginTop: 12 }}>No update log for this contract.</h1>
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

  return (
    <main>
      <div className="container" style={{ paddingBottom: 48 }}>
      <div className="page-head">
        <p className="crumbs">
          <Link to="/projects">Projects</Link> · <Link to={`/contracts/${c.id}`}>{c.code}</Link> · Updates log
        </p>
        <p className="eyebrow" style={{ marginTop: 20 }}>Contract {c.code} · {province.name} · {palika.name}, Ward {c.ward}</p>
        <h1 className="display" style={{ fontSize: 40, marginTop: 8 }}>Updates for {c.title.toLowerCase()}.</h1>
        <p className="muted" style={{ margin: "12px 0 0", fontSize: 15, maxWidth: 640 }}>
          Every published entry for this contract, in date order. Entries are never edited — corrections publish
          as new entries and the original stays below.
        </p>
        <div className="summary-strip">
          <span>Contract {c.code}</span>
          <span>·</span>
          <span>Approved {formatRs(c.approvedRs)}</span>
          <span>·</span>
          <span>{c.disbursedPct}% paid</span>
          <span>·</span>
          <span>Due {c.dueDate}</span>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 28 }} role="group" aria-label="Filter by update type">
        <button
          type="button"
          onClick={() => setType("")}
          className="mono"
          style={{
            fontSize: 11,
            padding: "8px 14px",
            borderRadius: 2,
            border: "1px solid var(--line)",
            background: type === "" ? "var(--ink)" : "var(--surface)",
            color: type === "" ? "#fff" : "var(--ink)",
            cursor: "pointer",
          }}
        >
          All
        </button>
        {types.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className="mono"
            style={{
              fontSize: 11,
              padding: "8px 14px",
              borderRadius: 2,
              border: "1px solid var(--line)",
              background: type === t ? "var(--ink)" : "var(--surface)",
              color: type === t ? "#fff" : "var(--ink)",
              cursor: "pointer",
            }}
          >
            {TYPE_LABEL[t] ?? t}
          </button>
        ))}
      </div>

      </div>

      <section className="band band-white">
        <div className="container">
        <h2 className="display" style={{ fontSize: 28 }}>Published entries.</h2>
        <p className="hint" style={{ marginTop: 8 }}>
          {filtered.length} of {entries.length} entries{type ? ` · showing ${TYPE_LABEL[type] ?? type}` : ""}
        </p>
        <div style={{ marginTop: 16 }}>
          {filtered.map((e, i) => (
            <div key={e.date + e.type + i} className="queue-row" style={e.type === "CORRECTION" ? { borderLeftColor: "var(--amber)" } : undefined}>
              <div className="q-top">
                <span className="q-code">
                  {e.date} · <span style={e.type === "CORRECTION" ? { color: "var(--amber)" } : undefined}>{e.type}</span>
                </span>
                <span className="mono" style={{ fontSize: 11, color: "var(--muted)" }}>{e.by}</span>
              </div>
              <div className="q-title" style={{ fontSize: 15 }}>{e.update}</div>
              {e.type === "CORRECTION" && (
                <div className="q-detail" style={{ color: "var(--amber)" }}>Correction — the original entry stays on the record below.</div>
              )}
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="muted" style={{ padding: "28px 0" }}>
              No {type ? (TYPE_LABEL[type] ?? type).toLowerCase() : ""} entries published for this contract yet.{" "}
              <button type="button" onClick={() => setType("")} className="text-link" style={{ background: "none", border: 0, cursor: "pointer", fontSize: 14, padding: 0 }}>
                Show all updates
              </button>
            </p>
          )}
        </div>
      </div>
      </section>

      <section className="band band-moss">
        <div className="container">
        <div className="detail-grid">
        <div className="panel">
          <p className="panel-heading">Ledger policy</p>
          <h2 className="display" style={{ fontSize: 24 }}>Corrections never edit earlier entries.</h2>
          <p className="muted" style={{ fontSize: 14, lineHeight: 1.65, marginTop: 12 }}>
            When a quantity or amount is wrong, the ward office publishes a correction as a new entry. The original
            stays visible, so anyone can see what was claimed, what was corrected, and when.
          </p>
          <div style={{ marginTop: 14 }}>
            <Link to={`/contracts/${c.id}`} className="text-link" style={{ fontSize: 14, color: "var(--green)", textDecoration: "underline", textUnderlineOffset: 4 }}>
              Back to contract record →
            </Link>
          </div>
        </div>
        <div>
          <h3 className="panel-heading">Why this log exists</h3>
          {[
            ["Dates, not edits", "Each entry carries the day it published. Nothing appears back-dated."],
            ["Who published it", "Engineer, secretary, accounts — named on every row."],
            ["Corrections stay visible", "The amber correction row points back to the entry it fixes."],
          ].map(([k, v]) => (
            <div className="fact-row" key={k}>
              <span className="k">{k}</span>
              <span className="val" style={{ maxWidth: 340 }}>{v}</span>
            </div>
          ))}
        </div>
      </div>
        </div>
      </section>
    </main>
  );
}
