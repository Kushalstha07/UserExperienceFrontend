import { type FormEvent, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CONTRACTS } from "../data/contracts";
import { PALIKAS, palikaById, palikaShort } from "../data/palikas";
import { PROVINCES, provinceById, NATIONAL } from "../data/provinces";
import { formatCount, formatRs, photoSrc } from "../lib/format";
import type { Contract } from "../data/types";
import StatTile from "../components/StatTile";
import { fetchContracts } from "../lib/api";

const PAGE_SIZE = 8;
const SECTORS = ["Road", "Water", "Education", "Health", "Drainage", "Lighting", "Heritage", "Irrigation"];

function downloadCsv(rows: Contract[]) {
  const head = "Contract,Works,Local level,Ward,Province,District,Contractor,Approved (Rs),Paid %,Due,Status";
  const lines = rows.map((c) => {
    const p = palikaById(c.palikaId)!;
    const prov = provinceById(p.provinceId)!;
    const cells = [c.code, c.title, p.name, c.ward, prov.name, p.district, c.contractor, c.approvedRs, c.disbursedPct, c.dueDate, c.status];
    return cells.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(",");
  });
  const blob = new Blob([[head, ...lines].join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "civictrack-contracts.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export default function Register() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [province, setProvince] = useState(params.get("province") ?? "");
  const [district, setDistrict] = useState(params.get("district") ?? "");
  const [palikaId, setPalikaId] = useState(params.get("palika") ?? "");
  const [ward, setWard] = useState(params.get("ward") ?? "");
  const [sector, setSector] = useState(params.get("sector") ?? "");
  const [status, setStatus] = useState(params.get("status") ?? "");
  const [page, setPage] = useState(1);
  const [contracts, setContracts] = useState<Contract[]>(CONTRACTS);

  // Prefer the backend dataset when the API is reachable; bundled data is the offline fallback.
  useEffect(() => {
    let cancelled = false;
    fetchContracts().then((rows) => {
      if (!cancelled && rows) setContracts(rows);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep the URL shareable in sync with the filters.
  useEffect(() => {
    const next: Record<string, string> = {};
    if (q.trim()) next.q = q.trim();
    if (province) next.province = province;
    if (district) next.district = district;
    if (palikaId) next.palika = palikaId;
    if (ward) next.ward = ward;
    if (sector) next.sector = sector;
    if (status) next.status = status;
    setParams(next, { replace: true });
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, province, district, palikaId, ward, sector, status]);

  const districts = useMemo(() => {
    const set = new Set<string>();
    for (const p of PALIKAS) {
      if (!province || p.provinceId === province) set.add(p.district);
    }
    return [...set].sort();
  }, [province]);

  const palikas = useMemo(() => {
    return PALIKAS.filter(
      (p) => (!province || p.provinceId === province) && (!district || p.district === district)
    );
  }, [province, district]);

  const selectedPalika = palikaId ? palikaById(palikaId) : undefined;
  const wardOptions = useMemo(() => {
    if (selectedPalika) return Array.from({ length: selectedPalika.wards }, (_, i) => i + 1);
    const set = new Set<number>();
    for (const c of contracts) set.add(c.ward);
    return [...set].sort((a, b) => a - b);
  }, [selectedPalika, contracts]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return contracts.filter((c) => {
      const p = palikaById(c.palikaId)!;
      if (province && p.provinceId !== province) return false;
      if (district && p.district !== district) return false;
      if (palikaId && c.palikaId !== palikaId) return false;
      if (ward && c.ward !== Number(ward)) return false;
      if (sector && c.sector !== sector) return false;
      if (status && c.status !== status) return false;
      if (needle) {
        // Place names count too: a former VDC / tole and the ward number are searchable.
        const hay = `${c.code} ${c.title} ${c.contractor} ${p.name} ${p.district} ${provinceById(p.provinceId)?.name ?? ""} ${c.formerVdc ?? ""} ward ${c.ward}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [contracts, q, province, district, palikaId, ward, sector, status]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function clearAll() {
    setQ(""); setProvince(""); setDistrict(""); setPalikaId(""); setWard(""); setSector(""); setStatus("");
  }

  function onOpenContract(c: Contract) {
    navigate(`/contracts/${c.id}`);
  }

  return (
    <main>
      <div className="container">
      <div className="page-head">
        <p className="eyebrow">Projects register · FY 2081/82 · All of Nepal</p>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 24, flexWrap: "wrap", marginTop: 8 }}>
          <h1 className="display" style={{ fontSize: 40 }}>All 12,480 contracts, in one place.</h1>
          <p className="muted" style={{ margin: 0, fontSize: 15 }}>Updated the morning after each engineering sign-off.</p>
        </div>
      </div>

      <div className="proof-grid cols-3" style={{ marginTop: 28 }}>
        <StatTile n="12,480" l="Contracts on record" />
        <StatTile n={`Rs ${(NATIONAL.allocatedRs / 1e9).toFixed(1)} arba`} l="Approved across Nepal" tone="moss" />
        <StatTile n={NATIONAL.behindSchedule} l="Behind schedule" tone="ochre" />
      </div>

      <form
        onSubmit={(e: FormEvent) => e.preventDefault()}
        style={{ marginTop: 28, display: "flex", flexDirection: "column", gap: 12 }}
      >
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
          <div style={{ flex: 1 }}>
            <div className="search-combo">
              <input
                className="input"
                placeholder="Search by contract ID, works or contractor"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Search by contract ID, works or contractor"
              />
              <button className="btn-black" type="submit">Search</button>
            </div>
            <div className="hint">e.g. SBM/2079/W7-014</div>
          </div>
          <button
            type="button"
            onClick={() => downloadCsv(filtered)}
            className="btn-soft btn-sm"
            style={{ marginTop: 4 }}
          >
            Download CSV ↓
          </button>
        </div>

        <div className="filters-row">
          <select className="select" value={province} onChange={(e) => { setProvince(e.target.value); setDistrict(""); setPalikaId(""); setWard(""); }} aria-label="Filter by province">
            <option value="">All provinces</option>
            {PROVINCES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select className="select" value={district} onChange={(e) => { setDistrict(e.target.value); setPalikaId(""); setWard(""); }} aria-label="Filter by district">
            <option value="">All districts</option>
            {districts.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select className="select" value={palikaId} onChange={(e) => { setPalikaId(e.target.value); setWard(""); }} aria-label="Filter by local level">
            <option value="">All local levels</option>
            {palikas.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select className="select" value={ward} onChange={(e) => setWard(e.target.value)} aria-label="Filter by ward">
            <option value="">All wards</option>
            {wardOptions.map((w) => <option key={w} value={w}>Ward {w}</option>)}
          </select>
          <select className="select" value={sector} onChange={(e) => setSector(e.target.value)} aria-label="Filter by sector">
            <option value="">All sectors</option>
            {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="">All statuses</option>
            <option value="ongoing">Ongoing</option>
            <option value="behind">Behind schedule</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </form>
      </div>

      <section className="band band-white tight-top">
        <div className="container">
      <div className="table-wrap">
        <table className="data data-fixed">
          <colgroup>
            <col style={{ width: "12%" }} /><col style={{ width: "25%" }} /><col style={{ width: "14%" }} /><col style={{ width: "14%" }} />
            <col style={{ width: "12%" }} /><col style={{ width: "8%" }} /><col style={{ width: "8%" }} /><col style={{ width: "11%" }} />
          </colgroup>
          <thead>
            <tr>
              <th>Contract</th><th>Works</th><th>Local level</th><th>Contractor</th>
              <th>Approved</th><th>Paid</th><th>Due</th><th style={{ textAlign: "right" }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => {
              const p = palikaById(c.palikaId)!;
              const prov = provinceById(p.provinceId)!;
              return (
                <tr key={c.id} className="clickable" onClick={() => onOpenContract(c)}>
                  <td className="mono-cell">{c.code}</td>
                  <td>
                    <div className="cell-work">
                      <img src={photoSrc(c.photo)} alt="" />
                      <div>
                        <div className="t">{c.title}</div>
                        <div className="s">{c.formerVdc ? `${prov.name} · Former VDC ${c.formerVdc}` : `${prov.name} · ${p.district} District`}</div>
                      </div>
                    </div>
                  </td>
                  <td>{palikaShort(p)} · W{c.ward}</td>
                  <td>{c.contractor}</td>
                  <td className="mono-cell">{formatRs(c.approvedRs)}</td>
                  <td>
                    <div className="mini-bar"><i style={{ width: `${c.disbursedPct}%` }} /></div>
                    <span className="pct-label">{c.disbursedPct}%</span>
                  </td>
                  <td className="mono-cell">{c.dueDate}</td>
                  <td style={{ textAlign: "right" }}>
                    {c.status === "behind" ? (
                      <span className="status status-behind">{c.behindDays} days behind</span>
                    ) : c.status === "completed" ? (
                      <span className="status">{c.status}</span>
                    ) : (
                      <span className="status status-neutral">{c.status}</span>
                    )}{" "}
                    <span className="muted">→</span>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={8} style={{ padding: "32px 0" }}>
                  <span className="muted">No contracts match these filters.</span>{" "}
                  <button type="button" onClick={clearAll} className="btn-ghost btn-sm">
                    Clear all filters
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="table-foot">
        <span>
          Showing {filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of {formatCount(filtered.length)} contracts in this demo dataset · {formatCount(NATIONAL.contracts)} published nationally
        </span>
        <span className="pager">
          <button type="button" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>←</button>
          {Array.from({ length: pageCount }, (_, i) => i + 1).slice(0, 5).map((n) => (
            <button type="button" key={n} className={n === safePage ? "current" : ""} onClick={() => setPage(n)}>{n}</button>
          ))}
          {pageCount > 5 && <span>…</span>}
          <button type="button" disabled={safePage >= pageCount} onClick={() => setPage(safePage + 1)}>→</button>
        </span>
      </div>
        </div>
      </section>
    </main>
  );
}
