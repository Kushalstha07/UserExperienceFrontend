import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CONTRACTS } from "../../data/contracts";
import { palikaById, palikaShort } from "../../data/palikas";
import { provinceById } from "../../data/provinces";
import { useStaff } from "../../staff-context";
import { formatCount, formatRs } from "../../lib/format";
import type { Contract } from "../../data/types";

const SECTORS = ["Road", "Water", "Education", "Health", "Drainage", "Lighting", "Heritage", "Irrigation"];
const PAGE_SIZE = 6;

function nextAction(c: Contract): { label: string; href: string; amber?: boolean; note?: string } {
  if (c.status === "behind") return { label: "Add progress note →", href: "/dashboard", amber: true, note: "41 days behind" };
  if (c.status === "completed") return { label: "View record →", href: `/contracts/${c.id}` };
  if (c.code === "SBM/2079/W7-014") return { label: "Review bill RB-4 →", href: "/staff/bills" };
  if (c.disbursedPct >= 90) return { label: "Publish completion →", href: "/staff/documents" };
  return { label: "Enter measurement →", href: "/staff/measurements" };
}

export default function StaffContracts() {
  const { scope, isDefaultScope } = useStaff();
  const palika = palikaById(scope.palikaId)!;
  const province = provinceById(scope.provinceId)!;
  const [q, setQ] = useState("");
  const [sector, setSector] = useState("");
  const [status, setStatus] = useState("");
  const [wardFilter, setWardFilter] = useState("");
  const [page, setPage] = useState(1);

  const base = useMemo(() => {
    let rows = CONTRACTS.filter((c) => c.palikaId === scope.palikaId);
    if (scope.palikaId === "suryabinayak") {
      const priority = ["sbm-2079-w7-014", "sbm-2080-w3-221", "sbm-2080-w11-007", "sbm-2080-w7-102", "sbm-2081-w5-119", "sbm-2079-w2-063"];
      rows = [...rows].sort((a, b) => {
        const ai = priority.indexOf(a.id);
        const bi = priority.indexOf(b.id);
        if (ai !== -1 && bi !== -1) return ai - bi;
        if (ai !== -1) return -1;
        if (bi !== -1) return 1;
        return 0;
      });
    }
    return rows;
  }, [scope.palikaId]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return base.filter((c) => {
      if (sector && c.sector !== sector) return false;
      if (status && c.status !== status) return false;
      if (wardFilter && c.ward !== Number(wardFilter)) return false;
      if (needle && !`${c.code} ${c.title} ${c.contractor}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [base, q, sector, status, wardFilter]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const behindInPalika = CONTRACTS.filter((c) => c.palikaId === scope.palikaId && c.status === "behind").length;

  return (
    <>
      <p className="eyebrow">Staff workspace · Contracts</p>
      <h1 className="display" style={{ fontSize: 40, marginTop: 10 }}>Contracts you work on.</h1>
      <p className="muted" style={{ margin: "12px 0 0", fontSize: 15, maxWidth: 640 }}>
        {palika.name} works, ordered by what needs you next. Switch the ward in the sidebar to work elsewhere.
      </p>

      <div className="summary-strip">
        <span>
          {isDefaultScope ? "13 open contracts in Ward 7" : `${formatCount(CONTRACTS.filter((c) => c.palikaId === scope.palikaId && c.ward === scope.ward && c.status !== "completed").length)} open in Ward ${scope.ward}`}
        </span>
        <span>·</span>
        <span>{formatCount(palika.openContracts)} published in {palikaShort(palika)}</span>
        <span>·</span>
        <span className="amber">{isDefaultScope ? "1 behind schedule" : `${behindInPalika} behind schedule`}</span>
      </div>

      <form onSubmit={(e) => e.preventDefault()} style={{ marginTop: 24 }}>
        <div className="filters-row">
          <input
            className="input"
            style={{ flex: "2 1 280px" }}
            placeholder="Search by contract ID or works"
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            aria-label="Search by contract ID or works"
          />
          <select className="select" style={{ flex: "1 1 150px" }} value={sector} onChange={(e) => { setSector(e.target.value); setPage(1); }} aria-label="Filter by sector">
            <option value="">All sectors</option>
            {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="select" style={{ flex: "1 1 150px" }} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter by status">
            <option value="">All statuses</option>
            <option value="ongoing">Ongoing</option>
            <option value="behind">Behind schedule</option>
            <option value="completed">Completed</option>
          </select>
          <select className="select" style={{ flex: "1 1 130px" }} value={wardFilter} onChange={(e) => { setWardFilter(e.target.value); setPage(1); }} aria-label="Filter by ward">
            <option value="">All wards</option>
            {Array.from({ length: palika.wards }, (_, i) => i + 1).map((w) => (
              <option key={w} value={w}>Ward {w}</option>
            ))}
          </select>
        </div>
      </form>

      <div className="table-wrap" style={{ marginTop: 28 }}>
        <table className="data data-fixed">
          <colgroup>
            <col style={{ width: "14%" }} /><col style={{ width: "19%" }} /><col style={{ width: "7%" }} /><col style={{ width: "12%" }} />
            <col style={{ width: "12%" }} /><col style={{ width: "9%" }} /><col style={{ width: "8%" }} /><col style={{ width: "19%" }} />
          </colgroup>
          <thead>
            <tr><th>Contract</th><th>Works</th><th>Ward</th><th>Contractor</th><th>Approved</th><th>Disbursed</th><th>Due</th><th style={{ textAlign: "right" }}>Next action</th></tr>
          </thead>
          <tbody>
            {rows.map((c) => {
              const a = nextAction(c);
              return (
                <tr key={c.id}>
                  <td className="mono-cell">{c.code}</td>
                  <td>
                    <div className="t" style={{ fontWeight: 500, fontSize: 14 }}>{c.title}</div>
                    <div className="s" style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--muted)", textTransform: "uppercase", marginTop: 3 }}>
                      {province.name} · {c.sector}
                    </div>
                  </td>
                  <td>Ward {c.ward}</td>
                  <td>{c.contractor}</td>
                  <td className="mono-cell">{formatRs(c.approvedRs)}</td>
                  <td>
                    <div className="mini-bar"><i style={{ width: `${c.disbursedPct}%`, background: c.status === "behind" ? "var(--amber)" : undefined }} /></div>
                    <span className="pct-label">{c.disbursedPct}%</span>
                  </td>
                  <td className="mono-cell">{c.dueDate}</td>
                  <td style={{ textAlign: "right" }}>
                    {a.amber && <div className="status status-behind" style={{ marginBottom: 4 }}>{c.behindDays} days behind</div>}
                    <Link
                      to={a.href}
                      className="text-link"
                      style={{ fontSize: 13, color: a.amber ? "var(--amber)" : "var(--green)", whiteSpace: "nowrap" }}
                    >
                      {a.label}
                    </Link>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr><td colSpan={8} className="muted" style={{ padding: "28px 0" }}>No contracts match these filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="table-foot">
        <span>
          Showing {filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of {formatCount(filtered.length)} contracts · {formatCount(palika.openContracts)} published in {palikaShort(palika)}
        </span>
        <span style={{ display: "flex", gap: 24, alignItems: "center" }}>
          <span className="pager">
            <button type="button" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>←</button>
            {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
              <button type="button" key={n} className={n === safePage ? "current" : ""} onClick={() => setPage(n)}>{n}</button>
            ))}
            <button type="button" disabled={safePage >= pageCount} onClick={() => setPage(safePage + 1)}>→</button>
          </span>
          <Link to="/projects" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 4 }}>
            Open public register →
          </Link>
        </span>
      </div>
    </>
  );
}
