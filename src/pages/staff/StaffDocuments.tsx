import { useEffect, useMemo, useState } from "react";
import { useStaff } from "../../staff-context";
import { TODAY } from "../../data/staff";

const STEPS = [
  { n: "01", title: "Uploaded to the workspace", actor: "Staff" },
  { n: "02", title: "Checked against the contract", actor: "Ward Engineer" },
  { n: "03", title: "Published — appears on the contract page", actor: "CivicTrack" },
  { n: "04", title: "Never edited — corrections upload a new version", actor: "Audit trail" },
];

export default function StaffDocuments() {
  const { isDefaultScope, documents, setDocumentVisibility } = useStaff();
  const [q, setQ] = useState("");
  const [contractFilter, setContractFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [selectedId, setSelectedId] = useState(documents[0]?.id ?? "");
  const [visibility, setVisibility] = useState<"PUBLIC" | "DRAFT">("PUBLIC");
  const [notice, setNotice] = useState("");

  const codes = useMemo(() => [...new Set(documents.map((d) => d.code))], [documents]);
  const kinds = useMemo(() => [...new Set(documents.map((d) => d.kind))], [documents]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return documents.filter((d) => {
      if (contractFilter && d.code !== contractFilter) return false;
      if (typeFilter && d.kind !== typeFilter) return false;
      if (needle && !`${d.title} ${d.code} ${d.contractLabel}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [documents, q, contractFilter, typeFilter]);

  const doc = documents.find((d) => d.id === selectedId) ?? filtered[0] ?? documents[0];
  // What the button will do: publish a draft even if the radio was left alone;
  // moving a public document back to draft is always a deliberate choice.
  const next = visibility !== doc.visibility ? visibility : doc.visibility === "DRAFT" ? "PUBLIC" : visibility;

  useEffect(() => {
    if (doc) {
      setVisibility(doc.visibility);
      setNotice("");
    }
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function publish() {
    if (!doc) return;
    // "Publish document" means publish: a draft is published even if the radio
    // was left alone. Moving a document back to draft is always a deliberate choice.
    const changed = next !== doc.visibility;
    if (!(await setDocumentVisibility(doc.id, next))) return;
    setNotice(
      next === "PUBLIC"
        ? changed
          ? `Published — "${doc.title}" now appears on the public Documents page.`
          : "This document is already public."
        : "Moved back to draft in the workspace. It no longer shows publicly."
    );
  }

  const publicCount = documents.filter((d) => d.visibility === "PUBLIC").length;
  const draftCount = documents.length - publicCount;

  return (
    <>
      <p className="eyebrow">Staff workspace · Documents</p>
      <h1 className="display" style={{ fontSize: 40, marginTop: 10 }}>Documents behind the numbers.</h1>
      <p className="muted" style={{ margin: "12px 0 0", fontSize: 15, maxWidth: 640 }}>
        Agreements, rate analyses, measurement books and reports. A document is public only after you publish it.
      </p>

      {!isDefaultScope && (
        <div className="staff-scope-note">Demo workspace dataset: Suryabinayak, Ward 7 documents.</div>
      )}

      <div className="summary-strip">
        <span>{publicCount} public documents</span>
        <span>·</span>
        <span>{draftCount} in draft</span>
        <span>·</span>
        <span>Last published 2082-02-08</span>
      </div>

      <div className="detail-grid" style={{ marginTop: 36 }}>
        <div>
          <form onSubmit={(e) => e.preventDefault()} className="filters-row" style={{ marginBottom: 20 }}>
            <input
              className="input"
              style={{ flex: "2 1 220px" }}
              placeholder="Search documents"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search documents"
            />
            <select className="select" style={{ flex: "1 1 160px" }} value={contractFilter} onChange={(e) => setContractFilter(e.target.value)} aria-label="Filter by contract">
              <option value="">All contracts</option>
              {codes.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className="select" style={{ flex: "1 1 150px" }} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} aria-label="Filter by type">
              <option value="">All types</option>
              {kinds.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </form>

          <div className="table-wrap">
            <table className="data" style={{ minWidth: 560 }}>
              <thead>
                <tr><th>Document</th><th>Contract</th><th>Pages/size</th><th>Added</th><th>Visibility</th></tr>
              </thead>
              <tbody>
                {filtered.map((d) => (
                  <tr key={d.id} className={`clickable${doc?.id === d.id ? "" : ""}`} onClick={() => setSelectedId(d.id)} style={doc?.id === d.id ? { background: "rgba(228,220,203,0.45)" } : undefined}>
                    <td style={{ fontWeight: 500, fontSize: 13 }}>{d.title}</td>
                    <td className="mono-cell">{d.code}</td>
                    <td className="mono-cell">{d.meta}</td>
                    <td className="mono-cell">{d.addedDate}</td>
                    <td>
                      <span className={`status${d.visibility === "PUBLIC" ? "" : " status-neutral"}`}>
                        {d.visibility}
                      </span>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={5} className="muted" style={{ padding: "24px 0" }}>No documents match these filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {doc ? (
          <div className="panel act">
            <p className="panel-heading">Selected document</p>
            <h2 className="display" style={{ fontSize: 24 }}>{doc.title}</h2>
            <p className="mono" style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--muted)", marginTop: 6 }}>
              {doc.code} · {doc.contractLabel}
            </p>
            <div style={{ marginTop: 16 }}>
              {[
                ["File", doc.fileName, true, "wrap"],
                ["Pages", doc.pages, true],
                ["Size", doc.size, true],
                ["Added by", `${doc.addedBy} · ${doc.addedDate}`, false],
                ["Current visibility", doc.visibility === "PUBLIC" ? "Public" : "Draft", false],
              ].map(([k, v, mono, wrap]) => (
                <div className="fact-row" key={k as string}>
                  <span className="k">{k}</span>
                  <span className={`val${mono ? " mono" : ""}${wrap ? " wrap" : ""}`}>{v}</span>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 10, fontSize: 14 }}>
              <label style={{ display: "flex", gap: 10, alignItems: "center", cursor: "pointer" }}>
                <input type="radio" name="doc-vis" checked={visibility === "PUBLIC"} onChange={() => setVisibility("PUBLIC")} />
                Public — visible on the contract page
              </label>
              <label style={{ display: "flex", gap: 10, alignItems: "center", cursor: "pointer" }}>
                <input type="radio" name="doc-vis" checked={visibility === "DRAFT"} onChange={() => setVisibility("DRAFT")} />
                Draft — workspace only
              </label>
            </div>

            <button type="button" className={next === "DRAFT" ? "btn-ghost" : "btn-black"} style={{ width: "100%", height: 48, marginTop: 20 }} onClick={publish}>
              {next === "DRAFT" ? "Move back to draft" : "Publish document"}
            </button>
            {notice ? (
              <p className="hint" role="status" style={{ color: "var(--green)" }}>{notice} <span className="mono">· {TODAY}</span></p>
            ) : (
              <p className="hint">Publishing replaces the document on the public contract page. The previous version stays in the audit trail with its date.</p>
            )}
          </div>
        ) : (
          <div className="panel"><p className="muted">Select a document.</p></div>
        )}
      </div>

      <section style={{ marginTop: 64, paddingBottom: 40 }}>
        <h2 className="display" style={{ fontSize: 28 }}>How documents become public.</h2>
        <div className="rule" style={{ marginTop: 28 }} />
        <div className="process-grid">
          {STEPS.map((s) => (
            <div className="process-step" key={s.n}>
              <div className="node" />
              <div className="body">
                <span className="num">{s.n}</span>
                <span className="t">{s.title}</span>
                <span className="actor">{s.actor}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
