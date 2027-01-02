import { type FormEvent, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CONTRACTS } from "../data/contracts";
import { PALIKAS } from "../data/palikas";
import { SURYABINAYAK_WARDS, WARD7_OFFICE } from "../data/wards";
import { QUESTIONS } from "../data/staff";
import { fetchPublicUpdates, type PublicAnswer } from "../lib/api";

export default function AskOffice() {
  const [name, setName] = useState("");
  const [palikaId, setPalikaId] = useState("suryabinayak");
  const [ward, setWard] = useState("7");
  const [contractId, setContractId] = useState("sbm-2079-w7-014");
  const [question, setQuestion] = useState("");
  const [reference, setReference] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [answers, setAnswers] = useState<PublicAnswer[] | null>(null);

  // Show the questions the ward office has really answered (live), newest first;
  // the bundled list is the offline fallback.
  useEffect(() => {
    let cancelled = false;
    fetchPublicUpdates().then((r) => {
      if (!cancelled && r) setAnswers(r.answered);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const answered = useMemo(() => {
    const source: PublicAnswer[] =
      answers ??
      QUESTIONS.filter((q) => q.status === "ANSWERED").map((q) => ({
        id: q.id,
        contractCode: q.contractCode,
        question: q.question,
        reply: q.reply ?? "",
        askedDate: q.askedDate,
        answeredInfo: q.answeredInfo,
      }));
    return [...source].sort((x, y) => ((y.answeredInfo ?? y.askedDate) > (x.answeredInfo ?? x.askedDate) ? 1 : -1)).slice(0, 2);
  }, [answers]);
  const palika = PALIKAS.find((p) => p.id === palikaId);
  const wardOptions = palika ? Array.from({ length: palika.wards }, (_, i) => i + 1) : [1];
  const wardInfo = SURYABINAYAK_WARDS.find((w) => w.ward === Number(ward));

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!question.trim()) {
      setError("Write your question first — one or two sentences is enough. A contract ID helps if you have one.");
      setReference(null);
      return;
    }
    setError("");
    setReference("Q-2082-122");
  }

  return (
    <main className="container" style={{ paddingBottom: 96 }}>
      <div className="page-head">
        <p className="eyebrow">Citizen questions · Published with the reply</p>
        <h1 className="display" style={{ fontSize: 40, marginTop: 8 }}>Ask the ward office.</h1>
        <p className="muted" style={{ margin: "12px 0 0", fontSize: 15, maxWidth: 640 }}>
          Anyone can ask about a contract, a payment, or a ward office decision. Your name is not published —
          the question and the ward&rsquo;s reply appear together on the contract page.
        </p>
      </div>

      <div className="detail-grid" style={{ marginTop: 32 }}>
        <form className="panel act" onSubmit={onSubmit} noValidate>
          <p className="panel-heading">New question</p>
          <h2 className="display" style={{ fontSize: 24 }}>Where is it about?</h2>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label className="lab" htmlFor="ask-palika">Local level</label>
              <select
                id="ask-palika"
                className="select"
                value={palikaId}
                onChange={(e) => { setPalikaId(e.target.value); setWard("1"); setReference(null); }}
              >
                {PALIKAS.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="lab" htmlFor="ask-ward">Ward</label>
              <select id="ask-ward" className="select" value={ward} onChange={(e) => { setWard(e.target.value); setReference(null); }}>
                {wardOptions.map((w) => (
                  <option key={w} value={w}>Ward {w}</option>
                ))}
              </select>
            </div>
          </div>

          {palikaId === "suryabinayak" && wardInfo && (
            <p className="hint" style={{ marginTop: 10 }}>
              Ward {wardInfo.ward} · {wardInfo.area} · Secretary {wardInfo.secretary} · Hearing {wardInfo.hearing}
            </p>
          )}

          <label className="lab" htmlFor="ask-contract">Contract (if it is about one)</label>
          <select id="ask-contract" className="select" value={contractId} onChange={(e) => setContractId(e.target.value)}>
            <option value="">Not about a specific contract</option>
            {CONTRACTS.slice(0, 12).map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.title}
              </option>
            ))}
          </select>

          <label className="lab" htmlFor="ask-name">Your name (optional, never published)</label>
          <input
            id="ask-name"
            className="input"
            placeholder="e.g. A Ward 7 resident"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <label className="lab" htmlFor="ask-question">Your question</label>
          <textarea
            id="ask-question"
            className="input plain"
            rows={4}
            placeholder="Ask about dates, amounts, progress — plain words are fine…"
            value={question}
            onChange={(e) => { setQuestion(e.target.value); setReference(null); }}
          />

          {error && <div className="login-error" role="alert">{error}</div>}

          <button className="btn-black" type="submit" style={{ width: "100%", height: 48, marginTop: 20 }}>
            Send question to the ward office
          </button>

          {reference ? (
            <div className="notice result-line" role="status" style={{ marginTop: 18 }}>
              <span className="mono" style={{ color: "var(--green)" }}>RECEIVED&nbsp;&nbsp;</span>
              Reference {reference}
              {contractId ? " — it will publish with the reply on the contract page" : " — the ward office will publish it with the reply"}.
              Replies within 3 working days.
            </div>
          ) : (
            <p className="hint">Replies within 3 working days, published together with your question.</p>
          )}
        </form>

        <div>
          <div className="office-panel" style={{ borderLeft: 0, paddingLeft: 0 }}>
            <h3>Suryabinayak Ward 7 Office</h3>
            {[
              ["Address", WARD7_OFFICE.address],
              ["Hours", WARD7_OFFICE.hours],
              ["Phone", WARD7_OFFICE.phone],
              ["Public hearing", WARD7_OFFICE.hearing],
              ["Ward secretary", WARD7_OFFICE.secretary],
            ].map(([k, v]) => (
              <div className="office-row" key={k}>
                <span className="k">{k}</span>
                <span className="val">{v}</span>
              </div>
            ))}
          </div>

          <h2 className="display" style={{ fontSize: 24, marginTop: 40 }}>Recently answered.</h2>
          <div style={{ marginTop: 8 }}>
            {answered.map((q) => (
              <div className="queue-row" key={q.id}>
                <div className="q-top">
                  <span className="q-code">{q.id} · {q.contractCode}</span>
                  <span className="mono" style={{ fontSize: 11, color: "var(--muted)" }}>{q.answeredInfo?.replace("Answered ", "")}</span>
                </div>
                <div className="q-title" style={{ fontSize: 14 }}>“{q.question}”</div>
                <div className="q-detail">{q.reply}</div>
              </div>
            ))}
          </div>
          <Link to="/contracts/sbm-2079-w7-014" className="text-link" style={{ display: "inline-block", marginTop: 12, fontSize: 13, textDecoration: "underline", textUnderlineOffset: 4 }}>
            Read answers on the contract page →
          </Link>
        </div>
      </div>
    </main>
  );
}
