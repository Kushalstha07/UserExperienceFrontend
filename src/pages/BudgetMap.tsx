import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PROVINCES, PROVINCE_ORDER_WEST_EAST, NATIONAL } from "../data/provinces";
import { formatCount, formatRs } from "../lib/format";
import { fetchBudget } from "../lib/api";
import type { Province } from "../data/types";

function pct(p: Province) {
  return Math.round((p.spentRs / p.allocatedRs) * 100);
}

function tileClass(p: Province) {
  const v = pct(p);
  return v >= 85 ? "tile-deep" : v >= 60 ? "tile-mid" : "tile-pale";
}

export default function BudgetMap() {
  const navigate = useNavigate();
  const [provinces, setProvinces] = useState<Province[]>(PROVINCES);
  useEffect(() => {
    let cancelled = false;
    fetchBudget().then((rows) => {
      if (!cancelled && rows) setProvinces(rows);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  const byId = (id: string) => provinces.find((p) => p.id === id) ?? PROVINCES.find((p) => p.id === id)!;
  const westEast = PROVINCE_ORDER_WEST_EAST.map((id) => byId(id));
  const topRow = ["sudurpashchim", "karnali", "gandaki", "bagmati", "koshi"].map((id) => byId(id));
  const topGrow: Record<string, number> = { sudurpashchim: 6, karnali: 3, gandaki: 4, bagmati: 4, koshi: 4 };
  const bottomRow = ["lumbini", "madhesh"].map((id) => byId(id));
  const bottomGrow: Record<string, number> = { lumbini: 8, madhesh: 13 };

  function openProvince(id: string) {
    navigate(`/projects?province=${id}`);
  }

  return (
    <main>
      <div className="container" style={{ paddingBottom: 48 }}>
      <div className="page-head">
        <p className="eyebrow">Budget map · FY 2081/82 · All 753 local levels</p>
        <h1 className="display" style={{ fontSize: 40, marginTop: 8 }}>Where the money goes, from Mechi to Mahakali.</h1>
        <p className="muted" style={{ margin: "12px 0 0", fontSize: 15 }}>
          Capital allocation and spending in every province, district and local level, updated after each sign-off.
        </p>
        <div className="summary-strip">
          <span>{formatCount(NATIONAL.contracts)} contracts</span>
          <span>·</span>
          <span>{formatRs(NATIONAL.allocatedRs)} allocated</span>
          <span>·</span>
          <span>{formatRs(NATIONAL.spentRs)} spent ({Math.round((NATIONAL.spentRs / NATIONAL.allocatedRs) * 100)}%)</span>
          <span>·</span>
          <span className="amber">214 behind schedule</span>
        </div>
      </div>

      <div className="budget-grid">
        <div>
          {westEast.map((p, i) => (
            <div className="prov-row" key={p.id} onClick={() => openProvince(p.id)} style={{ cursor: "pointer" }} title={`Open ${p.name} contracts`}>
              <span className="num">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <span className="name">{p.name} Province</span>
                <span className="alloc">{formatRs(p.allocatedRs)} allocated</span>
                <div style={{ clear: "both" }} />
                <div className="bar"><i style={{ width: `${pct(p)}%` }} /></div>
                <div className="spent">{formatRs(p.spentRs)} spent · {pct(p)}% · {formatCount(p.contracts)} contracts</div>
              </div>
            </div>
          ))}
        </div>

        <div>
          <div className="tiles">
            <div className="tile-row">
              {topRow.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`tile ${tileClass(p)}`}
                  style={{ flexGrow: topGrow[p.id], flexBasis: 0 }}
                  onClick={() => openProvince(p.id)}
                >
                  <span className="pname">{p.name}</span>
                  <span className="ppct">{pct(p)}%</span>
                </button>
              ))}
            </div>
            <div className="tile-row">
              {bottomRow.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`tile ${tileClass(p)}`}
                  style={{ flexGrow: bottomGrow[p.id], flexBasis: 0 }}
                  onClick={() => openProvince(p.id)}
                >
                  <span className="pname">{p.name}</span>
                  <span className="ppct">{pct(p)}%</span>
                </button>
              ))}
            </div>
          </div>
          <p className="hint" style={{ marginTop: 12 }}>
            Schematic map — each tile is a province, coloured by share of its budget spent. Not to scale. Open a province to see its contracts.
          </p>
          <p style={{ marginTop: 14 }}>
            <Link to="/budget/suryabinayak" className="text-link" style={{ fontSize: 13, textDecoration: "underline", textUnderlineOffset: 4 }}>
              Drill down: Suryabinayak budget by ward →
            </Link>
          </p>
          <div className="legend">
            <span><span className="sw tile-pale" />Under 60%</span>
            <span><span className="sw tile-mid" />60–84%</span>
            <span><span className="sw tile-deep" />85%+</span>
          </div>
        </div>
      </div>

      </div>

      <section className="band band-white">
        <div className="container">
        <h2 className="display" style={{ fontSize: 28 }}>Allocation by province.</h2>
        <div className="table-wrap" style={{ marginTop: 28 }}>
          <table className="data data-fixed">
            <colgroup>
              <col style={{ width: "11%" }} /><col style={{ width: "17%" }} /><col style={{ width: "17%" }} />
              <col style={{ width: "8%" }} /><col style={{ width: "10%" }} /><col style={{ width: "37%" }} />
            </colgroup>
            <thead>
              <tr><th>Province</th><th>Allocation</th><th>Spent</th><th>% spent</th><th>Contracts</th><th>Largest published work</th></tr>
            </thead>
            <tbody>
              {provinces.map((p) => (
                <tr key={p.id} className="clickable" onClick={() => openProvince(p.id)}>
                  <td style={{ fontWeight: 500 }}>{p.name}</td>
                  <td className="mono-cell">{formatRs(p.allocatedRs)}</td>
                  <td className="mono-cell">{formatRs(p.spentRs)}</td>
                  <td className="mono-cell">{pct(p)}%</td>
                  <td className="mono-cell">{formatCount(p.contracts)}</td>
                  <td className="muted" style={{ fontSize: 13 }}>
                    {p.largestWork.title} · {p.largestWork.palika} · {formatRs(p.largestWork.amountRs)}
                  </td>
                </tr>
              ))}
              <tr>
                <td className="mono-cell" style={{ fontWeight: 500 }}>TOTAL</td>
                <td className="mono-cell" style={{ fontWeight: 500 }}>{formatRs(NATIONAL.allocatedRs)}</td>
                <td className="mono-cell" style={{ fontWeight: 500 }}>{formatRs(NATIONAL.spentRs)}</td>
                <td className="mono-cell" style={{ fontWeight: 500 }}>{Math.round((NATIONAL.spentRs / NATIONAL.allocatedRs) * 100)}%</td>
                <td className="mono-cell" style={{ fontWeight: 500 }}>{formatCount(NATIONAL.contracts)}</td>
                <td />
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      </section>
    </main>
  );
}
