import { type FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CONTRACTS } from "../../data/contracts";
import { palikaById } from "../../data/palikas";
import { useStaff } from "../../staff-context";
import { TODAY } from "../../data/staff";
import { statusLabel } from "../../lib/format";

export default function StaffQuestions() {
  const { questions, answerQuestion } = useStaff();
  const [selectedId, setSelectedId] = useState(questions[0]?.id ?? "");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const q = questions.find((x) => x.id === selectedId) ?? questions[0];
  const openCount = questions.filter((x) => x.status === "OPEN").length;

  useEffect(() => {
    setDraft(q?.draftReply ?? "");
    setError("");
    setNotice("");
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function onPublish(e: FormEvent) {
    e.preventDefault();
    if (!q) return;
    if (!draft.trim()) {
      setError("Write a reply first — citizens see the question and your reply together.");
      return;
    }
    setError("");
    // Saved on the server first; the notice only appears once the reply really is published.
    if (await answerQuestion(q.id, draft.trim())) {
      setNotice("Reply published — the question and your reply now appear together on the public contract page.");
    }
  }

  const contract = q ? CONTRACTS.find((c) => c.code === q.contractCode) : undefined;

  return (
    <>
      <p className="eyebrow">Staff workspace · Citizen questions</p>
      <h1 className="display" style={{ fontSize: 40, marginTop: 10 }}>Questions from your ward.</h1>
      <p className="muted" style={{ margin: "12px 0 0", fontSize: 15, maxWidth: 640 }}>
        Anyone can ask about a contract. You reply once — the question and your reply publish together.
      </p>

      <div className="summary-strip">
        <span className="amber">{openCount} unanswered</span>
        <span>·</span>
        <span>Reply due today</span>
        <span>·</span>
        <span>{questions.filter((x) => x.status === "ANSWERED").length} answered this month</span>
        <span>·</span>
        <span>Replies within 3 working days</span>
      </div>

      <div className="detail-grid" style={{ marginTop: 40 }}>
        <div>
          <h2 className="display" style={{ fontSize: 28 }}>Inbox.</h2>
          <div style={{ marginTop: 12 }}>
            {questions.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`queue-row${q?.id === item.id ? " selected" : ""}`}
                style={{ width: "100%", textAlign: "left", background: "none", border: 0, borderBottom: "1px solid var(--line)", cursor: "pointer", fontFamily: "var(--sans)", display: "block" }}
              >
                <span style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
                  <span className="q-code">{item.id} · Ward {item.ward} · {statusLabel(item.status)}</span>
                  <span className="mono" style={{ fontSize: 11, color: item.status === "OPEN" && item.dueKind !== "date" ? "var(--amber)" : "var(--muted)" }}>
                    {item.askedDate}
                  </span>
                </span>
                <span className="q-title" style={{ display: "block", marginTop: 6 }}>{item.question}</span>
                <span className="q-detail" style={{ display: "block" }}>
                  {item.detail} · asked {item.askedDate} ·{" "}
                  {item.status === "OPEN" ? <span style={{ color: item.dueKind === "date" ? undefined : "var(--amber)" }}>{item.dueLabel}</span> : item.answeredInfo}
                </span>
              </button>
            ))}
          </div>
        </div>

        {q ? (
          <form className="panel act" onSubmit={onPublish}>
            <p className="panel-heading">{q.id} · Ward {q.ward} · {statusLabel(q.status)}</p>
            <h2 className="display" style={{ fontSize: 24, lineHeight: 1.25 }}>{q.question}</h2>
            <p className="mono" style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--muted)", marginTop: 10 }}>
              Asked by {q.askedBy} · {q.askedDate}
              {q.status === "OPEN" && (
                <span style={{ color: q.dueKind === "date" ? undefined : "var(--amber)" }}> · {q.dueLabel}</span>
              )}
            </p>

            <div style={{ marginTop: 14 }}>
              {contract ? (
                <Link to={`/contracts/${contract.id}`} className="text-link" style={{ fontSize: 13, color: "var(--green)", textDecoration: "underline", textUnderlineOffset: 3 }}>
                  {q.contractCode} · {q.contractTitle} →
                </Link>
              ) : (
                <span className="mono" style={{ fontSize: 12, color: "var(--muted)" }}>
                  {q.contractCode} · {q.contractTitle} · {palikaById("suryabinayak")?.name}
                </span>
              )}
            </div>

            {q.status === "ANSWERED" ? (
              <>
                <label className="lab">Published reply</label>
                <div className="notice" style={{ fontSize: 14, lineHeight: 1.6 }}>{q.reply}</div>
                <p className="hint">{q.answeredInfo}. Published replies are never edited.</p>
              </>
            ) : (
              <>
                <label className="lab" htmlFor="q-reply">Your reply</label>
                <textarea
                  id="q-reply"
                  className="input plain"
                  rows={4}
                  value={draft}
                  onChange={(e) => { setDraft(e.target.value); setError(""); setNotice(""); }}
                  placeholder="Answer plainly: what is happening, and by when…"
                />
                {error && <p className="login-error" role="alert">{error}</p>}
                <button className="btn-black" type="submit" style={{ width: "100%", height: 48, marginTop: 18 }}>
                  Publish reply
                </button>
                {notice ? (
                  <p className="hint" role="status" style={{ color: "var(--green)", marginTop: 12 }}>{notice}</p>
                ) : (
                  <p className="hint">
                    Publishing shows the question and this reply together on the public contract page, with both dates ({TODAY}). Replies are never edited after publishing.
                  </p>
                )}
              </>
            )}
          </form>
        ) : (
          <div className="panel"><p className="muted">Select a question.</p></div>
        )}
      </div>
    </>
  );
}
