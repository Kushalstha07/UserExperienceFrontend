import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PUBLIC_DOCUMENTS, downloadContractsCsv, downloadProvinceBudgetCsv, downloadWardOfficesCsv } from "../data/pages";
import { DOCUMENTS } from "../data/staff";
import { fetchPublicDocuments, type PublicDocument } from "../lib/api";

const CATEGORIES = ["All documents", "Agreements", "Measurement books", "Bills and vouchers", "Site photos", "Hearing minutes"] as const;

function categoryOf(kind: string) {
  if (kind === "Agreement" || kind === "Rate analysis") return "Agreements";
  if (kind === "Measurement book") return "Measurement books";
  if (kind === "Site photos") return "Site photos";
  if (kind === "Hearing minutes") return "Hearing minutes";
  if (kind === "Bills") return "Bills and vouchers";
  return "Agreements";
}

export default function Documents() {
  const [cat, setCat] = useState<string>("All documents");
  const [q, setQ] = useState("");
  const [apiDocs, setApiDocs] = useState<PublicDocument[] | null>(null);

  // The ward office decides what is public. When the API is reachable its
  // visibility is the truth; the bundled library is the offline fallback.
  useEffect(() => {
    let cancelled = false;
    fetchPublicDocuments().then((rows) => {
      if (!cancelled && rows) setApiDocs(rows);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const all = useMemo(() => {
    if (apiDocs) {
      const staffOwned = new Set(DOCUMENTS.map((d) => d.title));
      const fromApi = apiDocs.map((d) => ({
        title: d.title,
        code: d.code,
        contractLabel: d.contractLabel,
        kind: d.kind,
        meta: d.meta,
        published: d.addedDate,
        pages: d.pages,
        category: categoryOf(d.kind),
        source: "Public register",
      }));
      const registerOnly = PUBLIC_DOCUMENTS.filter((p) => !staffOwned.has(p.title)).map((d) => ({
        ...d,
        category: categoryOf(d.kind),
        source: "Public register",
      }));
      return [...fromApi, ...registerOnly];
    }
    const pub = PUBLIC_DOCUMENTS.map((d) => ({ ...d, category: categoryOf(d.kind), source: "Public register" }));
    const staffOnly = DOCUMENTS.filter((d) => !PUBLIC_DOCUMENTS.some((p) => p.title === d.title)).map((d) => ({
      title: d.title,
      code: d.code,
      contractLabel: d.contractLabel,
      kind: d.kind,
      meta: d.meta,
      published: d.addedDate,
      pages: d.pages,
      category: categoryOf(d.kind),
      source: d.visibility === "PUBLIC" ? "Public register" : "Ward office draft",
    }));
    return [...pub, ...staffOnly.filter((d) => d.source === "Public register")];
  }, [apiDocs]);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of all) m.set(d.category, (m.get(d.category) ?? 0) + 1);
    return m;
  }, [all]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return all.filter((d) => {
      if (cat !== "All documents" && d.category !== cat) return false;
      if (needle && !`${d.title} ${d.code} ${d.contractLabel} ${d.kind}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [all, cat, q]);

  return (
    <main>
      <div className="container" style={{ paddingBottom: 40 }}>
      <div className="page-head">
        <p className="eyebrow">Documents &amp; open data</p>
        <h1 className="display" style={{ fontSize: 40, marginTop: 8 }}>Every document, downloadable.</h1>
        <p className="muted" style={{ margin: "12px 0 0", fontSize: 15, maxWidth: 640 }}>
          Agreements, measurement books, bills, hearing minutes and site photos behind the numbers. Public
          records are published under CC BY 4.0 — reuse them freely, with attribution.
        </p>
        <div className="summary-strip">
          <span>Public records under CC BY 4.0</span>
          <span>·</span>
          <span>Last published 2082-02-14</span>
          <span>·</span>
          <span>{all.length} documents in this demo library</span>
        </div>
      </div>

      </div>

      <section className="band band-white tight-top">
        <div className="container">
        <div>
          <div className="search-combo" style={{ maxWidth: 520 }}>
            <input
              className="input"
              placeholder="Search documents by title or contract ID"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search documents"
            />
            <button className="btn-black" type="submit">Search</button>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 20 }} role="group" aria-label="Document categories">
            {CATEGORIES.map((c) => {
              const active = cat === c;
              const count = c === "All documents" ? all.length : counts.get(c) ?? 0;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCat(c)}
                  className="mono"
                  style={{
                    fontSize: 11,
                    padding: "8px 14px",
                    borderRadius: 2,
                    border: "1px solid var(--line)",
                    background: active ? "var(--ink)" : "var(--surface)",
                    color: active ? "#fff" : "var(--ink)",
                    cursor: "pointer",
                  }}
                >
                  {c} · {count}
                </button>
              );
            })}
          </div>

          <div className="table-wrap" style={{ marginTop: 24 }}>
            <table className="data data-fixed">
              <colgroup>
                <col style={{ width: "42%" }} /><col style={{ width: "20%" }} /><col style={{ width: "22%" }} /><col style={{ width: "16%" }} />
              </colgroup>
              <thead>
                <tr><th>Document</th><th>Contract</th><th>Published</th><th style={{ textAlign: "right" }}>Access</th></tr>
              </thead>
              <tbody>
                {filtered.map((d) => (
                  <tr key={d.title + d.code}>
                    <td>
                      <div style={{ fontWeight: 500, fontSize: 14 }}>{d.title}</div>
                      <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{d.meta} · {d.contractLabel}</div>
                    </td>
                    <td className="mono-cell">{d.code}</td>
                    <td className="mono-cell">{d.published}</td>
                    <td style={{ textAlign: "right" }}>
                      <span className="status">PUBLIC</span>{" "}
                      <span className="muted">↓</span>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={4} className="muted" style={{ padding: "28px 0" }}>No documents match this search.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="hint" style={{ marginTop: 12 }}>
            Showing {filtered.length} of {all.length} public documents. Draft ward-office documents are not listed here.
          </p>
        </div>
        </div>
      </section>

      <section className="band band-moss">
        <div className="container">
        <div className="detail-grid">
        <div>
          <div className="panel">
            <p className="panel-heading">Open data</p>
            <h2 className="display" style={{ fontSize: 24 }}>Download the full register</h2>
            <p className="muted" style={{ fontSize: 14, lineHeight: 1.65, marginTop: 12 }}>
              Machine-readable copies of the same public record. CSV mirrors the register filters — researchers,
              journalists and civic groups can reuse it under CC BY 4.0.
            </p>
            <div style={{ marginTop: 16 }}>
              {[
                { label: "FY 2081/82 contracts CSV", file: "civictrack-contracts.csv", size: "Demo dataset", action: downloadContractsCsv },
                { label: "Budget by province CSV", file: "civictrack-budget-by-province.csv", size: "7 rows", action: downloadProvinceBudgetCsv },
                { label: "Ward offices CSV", file: "civictrack-ward-offices.csv", size: "Demo palikas", action: downloadWardOfficesCsv },
              ].map((r) => (
                <div className="doc-row" key={r.label}>
                  <span>
                    {r.label}
                    <span className="muted" style={{ display: "block", fontSize: 12, marginTop: 2 }}>{r.file} · {r.size}</span>
                  </span>
                  <button type="button" onClick={r.action} className="btn-soft btn-sm">
                    Download
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div>


          <h3 className="panel-heading" style={{ marginTop: 36 }}>How documents become public</h3>
          {[
            ["Agreement", "Office of the CAO publishes the signed agreement and rate analysis."],
            ["Measurement book", "Ward engineer enters verified quantities; contractor claims follow."],
            ["Bills & vouchers", "Accounts publishes each paid bill with its voucher number."],
            ["Hearing minutes", "Ward secretary publishes minutes the week after each hearing."],
          ].map(([k, v]) => (
            <div className="fact-row" key={k}>
              <span className="k" style={{ flexShrink: 0 }}>{k}</span>
              <span className="val" style={{ maxWidth: 320, minWidth: 0 }}>{v}</span>
            </div>
          ))}
          <p className="hint" style={{ marginTop: 16 }}>
            Need a document that is not listed?{" "}
            <Link to="/ask" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
              Ask the ward office →
            </Link>
          </p>
        </div>
        </div>
        </div>
      </section>
    </main>
  );
}
