import { Link } from "react-router-dom";
import { PALIKAS, palikaById } from "../data/palikas";
import { provinceById } from "../data/provinces";
import { SURYABINAYAK_BREAKDOWN, SURYABINAYAK_TOTAL, palikaSectors } from "../data/pages";
import { formatCount, formatRs } from "../lib/format";

function tileClass(pct: number) {
  return pct >= 85 ? "tile-deep" : pct >= 60 ? "tile-mid" : "tile-pale";
}

export default function PalikaBudget() {
  const palika = palikaById("suryabinayak")!;
  const province = provinceById(palika.provinceId)!;
  const sectors = palikaSectors("suryabinayak");
  const spent = Math.round(SURYABINAYAK_BREAKDOWN.reduce((s, w) => s + (w.allocatedRs * w.spentPct) / 100, 0));
  const pct = Math.round((spent / SURYABINAYAK_TOTAL.allocatedRs) * 100);
  const behind = SURYABINAYAK_BREAKDOWN.filter((w) => w.spentPct < 60).length;

  // Schematic ward tiles: three rows roughly following the palika shape.
  const rows: number[][] = [[1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11]];

  return (
    <main>
      <div className="container" style={{ paddingBottom: 48 }}>
      <div className="page-head">
        <p className="eyebrow">Budget detail · {province.name} · {palika.district} · {palika.name}</p>
        <h1 className="display" style={{ fontSize: 40, marginTop: 8 }}>Suryabinayak budget.</h1>
        <p className="muted" style={{ margin: "12px 0 0", fontSize: 15, maxWidth: 680 }}>
          One local level, ward by ward. Allocation and spending for the {palika.name} demo subset — the same
          figures behind the Ward 7 totals on the landing page.
        </p>
        <div className="summary-strip">
          <span>{formatRs(SURYABINAYAK_TOTAL.allocatedRs)} allocated in this demo subset</span>
          <span>·</span>
          <span>{pct}% spent</span>
          <span>·</span>
          <span>{formatCount(SURYABINAYAK_TOTAL.contracts)} contracts</span>
          <span>·</span>
          <span className="amber">{behind} ward{behind === 1 ? "" : "s"} under 60% spent</span>
        </div>
      </div>

      <div className="budget-grid" style={{ marginTop: 24 }}>
        <div>
          {SURYABINAYAK_BREAKDOWN.map((w, i) => (
            <Link key={w.ward} to={`/projects?palika=suryabinayak&ward=${w.ward}`} className="prov-row" style={{ textDecoration: "none" }}>
              <span className="num">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className="name">Ward {w.ward} — {w.area}</span>
                <span className="alloc">{formatRs(w.allocatedRs)} allocated</span>
                <span style={{ clear: "both", display: "block" }} />
                <span className="bar" style={{ display: "block" }}><i style={{ width: `${w.spentPct}%` }} /></span>
                <span className="spent" style={{ display: "block", marginTop: 6 }}>
                  {w.spentPct}% spent · {formatCount(w.contracts)} contracts
                </span>
              </span>
            </Link>
          ))}
        </div>

        <div>
          <div className="tiles">
            {rows.map((row, ri) => (
              <div className="tile-row" key={ri}>
                {row.map((wardNo) => {
                  const w = SURYABINAYAK_BREAKDOWN.find((x) => x.ward === wardNo)!;
                  return (
                    <Link
                      key={w.ward}
                      to={`/projects?palika=suryabinayak&ward=${w.ward}`}
                      className={`tile ${tileClass(w.spentPct)}`}
                      style={{ flexGrow: 1, flexBasis: 0, textDecoration: "none" }}
                    >
                      <span className="pname" style={{ fontSize: 17 }}>Ward {w.ward}</span>
                      <span className="ppct">{w.spentPct}%</span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>
          <p className="hint" style={{ marginTop: 12 }}>
            Schematic ward map — each tile is a ward, coloured by share of its allocation spent. Not to scale.
            Tiles open the ward&rsquo;s contracts in the register.
          </p>
          <div className="legend">
            <span><span className="sw tile-pale" />Under 60%</span>
            <span><span className="sw tile-mid" />60–84%</span>
            <span><span className="sw tile-deep" />85%+</span>
          </div>
          <p className="muted" style={{ fontSize: 14, marginTop: 20, maxWidth: 460 }}>
            Ward 7 carries the largest allocation ({formatRs(SURYABINAYAK_BREAKDOWN.find((w) => w.ward === 7)!.allocatedRs)}),
            including the road rehabilitation contract. Ward 3 is the only ward under 60% spent — its water main is
            the palika&rsquo;s one behind-schedule contract.
          </p>
        </div>
      </div>

      </div>

      <section className="band band-white">
        <div className="container">
        <h2 className="display" style={{ fontSize: 28 }}>Allocation by sector.</h2>
        <div className="table-wrap" style={{ marginTop: 24 }}>
          <table className="data data-fixed">
            <colgroup>
              <col style={{ width: "20%" }} /><col style={{ width: "12%" }} /><col style={{ width: "20%" }} /><col style={{ width: "20%" }} /><col style={{ width: "28%" }} />
            </colgroup>
            <thead>
              <tr><th>Sector</th><th>Contracts</th><th>Allocated</th><th>Spent</th><th>% spent</th></tr>
            </thead>
            <tbody>
              {sectors.map((s) => {
                const p = Math.round((s.spentRs / s.allocatedRs) * 100);
                return (
                  <tr key={s.sector}>
                    <td style={{ fontWeight: 500 }}>{s.sector}</td>
                    <td className="mono-cell">{s.contracts}</td>
                    <td className="mono-cell">{formatRs(s.allocatedRs)}</td>
                    <td className="mono-cell">{formatRs(s.spentRs)}</td>
                    <td>
                      <div className="mini-bar" style={{ width: 140 }}><i style={{ width: `${p}%` }} /></div>
                      <span className="pct-label">{p}%</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="hint" style={{ marginTop: 12 }}>
          Sector figures are computed from the contracts published for {palika.name} in this demo dataset.
          National totals live on the{" "}
          <Link to="/budget" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
            Budget Map →
          </Link>
        </p>
      </div>
      </section>

      <section className="band band-moss">
        <div className="container">
        <p className="eyebrow">Other local levels</p>
        <h2 className="display" style={{ fontSize: 24, marginTop: 8 }}>Compare spending across palikas.</h2>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
          {PALIKAS.filter((p) => p.id !== "suryabinayak").slice(0, 8).map((p) => (
            <Link
              key={p.id}
              to={`/projects?palika=${p.id}`}
              className="mono"
              style={{ fontSize: 11, border: "1px solid var(--line)", background: "var(--surface)", padding: "7px 12px", borderRadius: 2 }}
            >
              {p.name} · {formatCount(p.openContracts)} open
            </Link>
          ))}
        </div>
      </div>
      </section>
    </main>
  );
}
