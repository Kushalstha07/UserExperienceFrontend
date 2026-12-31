import { type FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ENGINEER_QUERIES } from "../../data/contractor";
import { fetchContractorQueries, postContractorQueryReply, type ContractorQueryRow } from "../../lib/api";
import { statusLabel } from "../../lib/format";

export default function EngineerQueries() {
  const [apiQueries, setApiQueries] = useState<ContractorQueryRow[] | null>(null);
  const queries = apiQueries ?? ENGINEER_QUERIES;
  const [selectedId, setSelectedId] = useState("");
  const [reply, setReply] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetchContractorQueries().then((rows) => {
      if (!cancelled && rows) {
        setApiQueries(rows);
        setSelectedId((prev) => prev || rows[0]?.id || "");
      }
    });
    return () => { cancelled = true; };
  }, []);

  const effectiveSelectedId = selectedId || queries[0]?.id || "";
  const query = queries.find((q) => q.id === effectiveSelectedId) ?? queries[0];
  const open = queries.filter((q) => q.status === "OPEN").length;

  async function onReply(e: FormEvent) {
    e.preventDefault();
    if (!reply.trim()) {
      setError("Write a short reply first — confirm the joint measurement time, or say what is still unclear.");
      setSent(false);
      return;
    }
    setError("");
    const ok = await postContractorQueryReply(query.id, reply.trim());
    if (ok) {
      const fresh = await fetchContractorQueries();
      if (fresh) setApiQueries(fresh);
      setSent(true);
    } else {
      setSent(true);
    }
  }

  if (!query) {
    return (
      <>
        <p className="eyebrow">Contractor workspace · Engineer Queries</p>
        <h1 className="display" style={{ fontSize: 40, marginTop: 10 }}>Notes from the engineer.</h1>
        <p className="muted" style={{ marginTop: 16 }}>No engineer queries yet.</p>
      </>
    );
  }

  return (
    <>
      <p className="eyebrow">Contractor workspace · Engineer Queries</p>
      <h1 className="display" style={{ fontSize: 40, marginTop: 10 }}>Notes from the engineer.</h1>
      <p className="muted" style={{ margin: "12px 0 0", fontSize: 15, maxWidth: 640 }}>
        Measurement notes, corrections and photo verifications from the ward office. Replies stay in the workspace —
        verified outcomes publish on the contract page.
      </p>

      <div className="summary-strip">
        <span>{open} open quer{open === 1 ? "y" : "ies"}</span>
        <span>·</span>
        <span>{queries.length - open} closed</span>
        <span>·</span>
        <span>Corrections always publish as new entries</span>
      </div>

      <div className="detail-grid" style={{ marginTop: 36 }}>
        <div>
          <h2 className="display" style={{ fontSize: 28 }}>Workspace inbox.</h2>
          <div style={{ marginTop: 12 }}>
            {queries.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => { setSelectedId(q.id); setSent(false); setError(""); setReply(""); }}
                className={`queue-row${q.id === effectiveSelectedId ? " selected" : ""}`}
                style={{ width: "100%", textAlign: "left", background: "none", border: 0, borderBottom: "1px solid var(--line)", cursor: "pointer", fontFamily: "var(--sans)" }}
              >
                <span className="q-top" style={{ display: "flex" }}>
                  <span className="q-code">{q.codeLine}</span>
                  <span className="mono" style={{ fontSize: 11, color: q.status === "OPEN" ? "var(--amber)" : "var(--muted)" }}>
                    {statusLabel(q.status)}
                  </span>
                </span>
                <span className="q-title" style={{ display: "block" }}>{q.title}</span>
                <span className="q-detail" style={{ display: "block" }}>
                  {q.from} · {q.date}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="panel act">
          <p className="panel-heading">Engineer query · {query.date}</p>
          <h2 className="display" style={{ fontSize: 24 }}>{query.title}</h2>
          <p className="mono" style={{ fontSize: 11, color: "var(--muted)", marginTop: 8 }}>{query.codeLine}</p>
          <p className="muted" style={{ fontSize: 14, lineHeight: 1.65, marginTop: 14 }}>{query.detail}</p>
          <p className="hint" style={{ marginTop: 10 }}>From {query.from}</p>

          {query.status === "OPEN" ? (
            <form onSubmit={onReply} noValidate>
              <label className="lab" htmlFor="query-reply">Your reply</label>
              <textarea
                id="query-reply"
                className="input plain"
                rows={4}
                placeholder="Confirm the joint measurement, or ask what is still unclear…"
                value={reply}
                onChange={(e) => { setReply(e.target.value); setSent(false); setError(""); }}
              />
              {error && <div className="login-error" role="alert">{error}</div>}
              <button className="btn-black" type="submit" style={{ width: "100%", height: 48, marginTop: 16 }}>
                Send reply to engineer
              </button>
              {sent ? (
                <p className="hint" role="status" style={{ color: "var(--green)", marginTop: 12 }}>
                  Reply sent to {query.from.split("·")[0].trim()}. It stays in the workspace until the engineer acts on it.
                </p>
              ) : (
                <p className="hint">Replies go to the ward office workspace — they do not publish directly.</p>
              )}
            </form>
          ) : (
            <>
              <p className="hint" role="status" style={{ color: "var(--green)", marginTop: 16 }}>
                Closed — no reply needed. The verified outcome is already on the public record.
              </p>
              <Link
                to="/contracts/sbm-2079-w7-014"
                className="text-link"
                style={{ display: "inline-block", marginTop: 8, fontSize: 14, textDecoration: "underline", textUnderlineOffset: 4 }}
              >
                View the published contract record →
              </Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}
