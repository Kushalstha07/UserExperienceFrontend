import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useStaff } from "../../staff-context";
import { TODAY } from "../../data/staff";

export default function StaffPublished() {
  const { published, scope } = useStaff();
  const [period, setPeriod] = useState("month");
  const [typeFilter, setTypeFilter] = useState("");
  const [contractFilter, setContractFilter] = useState("");

  const types = useMemo(() => [...new Set(published.map((p) => p.type))], [published]);
  const codes = useMemo(() => [...new Set(published.map((p) => p.code))], [published]);

  const filtered = useMemo(() => {
    return published.filter((p) => {
      if (period === "week" && p.date < "2082-02-08") return false;
      if (period === "month" && p.date < "2082-01-15") return false;
      if (typeFilter && p.type !== typeFilter) return false;
      if (contractFilter && p.code !== contractFilter) return false;
      return true;
    });
  }, [published, period, typeFilter, contractFilter]);

  const thisWeek = published.filter((p) => p.date >= "2082-01-15").length;

  return (
    <>
      <p className="eyebrow">Staff workspace · Published updates</p>
      <h1 className="display" style={{ fontSize: 40, marginTop: 10 }}>The public record.</h1>
      <p className="muted" style={{ margin: "12px 0 0", fontSize: 15, maxWidth: 640 }}>
        Everything published from this workspace, in the order citizens saw it. Entries are never edited — corrections are new dated entries.
      </p>

      <div className="summary-strip">
        <span>{thisWeek} published this month</span>
        <span>·</span>
        <span>{published.filter((p) => p.type === "MEASUREMENT").length} measurements</span>
        <span>·</span>
        <span>{published.filter((p) => p.type === "BILL PAID").length} bills paid</span>
        <span>·</span>
        <span>{published.filter((p) => p.type === "REPLY").length} replies</span>
      </div>

      <form onSubmit={(e) => e.preventDefault()} style={{ marginTop: 24 }}>
        <div className="filters-row">
          <select className="select" style={{ flex: "0 1 180px" }} value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Filter by period">
            <option value="month">This month</option>
            <option value="week">This week</option>
            <option value="all">All entries</option>
          </select>
          <select className="select" style={{ flex: "0 1 180px" }} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} aria-label="Filter by type">
            <option value="">All types</option>
            {types.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <select className="select" style={{ flex: "0 1 220px" }} value={contractFilter} onChange={(e) => setContractFilter(e.target.value)} aria-label="Filter by contract">
            <option value="">All contracts</option>
            {codes.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <span className="mono muted" style={{ fontSize: 11, marginLeft: "auto", alignSelf: "center" }}>Newest first</span>
        </div>
      </form>

      <div className="table-wrap" style={{ marginTop: 28 }}>
        <table className="data data-fixed">
          <colgroup>
            <col style={{ width: "10%" }} /><col style={{ width: "16%" }} /><col style={{ width: "34%" }} />
            <col style={{ width: "13%" }} /><col style={{ width: "17%" }} /><col style={{ width: "10%" }} />
          </colgroup>
          <thead>
            <tr><th>Date</th><th>Contract</th><th>Update</th><th>Type</th><th>Published by</th><th /></tr>
          </thead>
          <tbody>
            {filtered.map((p, i) => (
              <tr key={i} className="clickable">
                <td className="mono-cell">{p.date}</td>
                <td className="mono-cell">{p.code}</td>
                <td style={{ fontSize: 14 }}>{p.update}</td>
                <td><span className={`status${p.type === "CORRECTION" ? " status-behind" : " status-neutral"}`}>{p.type}</span></td>
                <td className="muted">{p.by}</td>
                <td style={{ textAlign: "right" }}>
                  <Link to="/projects" className="muted" style={{ textDecoration: "underline", textUnderlineOffset: 3, fontSize: 13 }}>
                    View →
                  </Link>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="muted" style={{ padding: "28px 0" }}>No published entries match these filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="panel" style={{ marginTop: 40, display: "flex", justifyContent: "space-between", gap: 24, flexWrap: "wrap", alignItems: "flex-end" }}>
        <div style={{ maxWidth: 560 }}>
          <p className="panel-heading">How corrections work</p>
          <p style={{ fontSize: 15, lineHeight: 1.6, margin: 0 }}>
            On 2082-02-06 the RB-3 asphalt quantity was corrected from 1,920 m² to 1,850 m². The original entry stays
            in the record above it — citizens can always see what was published first, and what changed.
          </p>
        </div>
        <Link to={`/contracts/sbm-2079-w7-014`} className="text-link" style={{ fontSize: 13, color: "var(--green)", textDecoration: "underline", textUnderlineOffset: 4, whiteSpace: "nowrap" }}>
          View correction chain →
        </Link>
      </div>

      <p className="hint" style={{ marginTop: 16 }}>
        Scope: {scope.district} District · Ward {scope.ward} workspace — audit trail as of {TODAY}.
      </p>
    </>
  );
}
