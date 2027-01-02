import { Link } from "react-router-dom";
import { FORMER_VDC_LOOKUP, SURYABINAYAK_WARDS, WARD7_OFFICE } from "../data/wards";
import { contractsInWard } from "../data/pages";
import { formatCount, formatRs, photoSrc } from "../lib/format";
import type { Contract } from "../data/types";

function statusLabel(c: Contract) {
  if (c.status === "behind") return <span className="status status-behind">{c.behindDays} days behind</span>;
  return <span className={`status${c.status === "completed" ? "" : " status-neutral"}`}>{c.status.toUpperCase()}</span>;
}

export default function WardProfile() {
  const ward7 = contractsInWard("suryabinayak", 7);
  const ward3Behind = contractsInWard("suryabinayak", 3).filter((c) => c.status === "behind");
  const formerVdcAreas = FORMER_VDC_LOOKUP.filter((f) => f.palika.includes("Suryabinayak"));

  return (
    <main>
      <div className="container" style={{ paddingBottom: 48 }}>
      <div className="page-head">
        <p className="eyebrow">Ward profile · Bagmati · Bhaktapur · Suryabinayak</p>
        <h1 className="display" style={{ fontSize: 40, marginTop: 8 }}>Ward 7 — Suryabinayak-Chitapole.</h1>
        <p className="muted" style={{ margin: "12px 0 0", fontSize: 15, maxWidth: 680 }}>
          The ward office for the Suryabinayak–Chitapole road area. Its largest current work is the road
          rehabilitation contract SBM/2079/W7-014, resurfacing 1.9 km from the ward office towards Chitapole.
        </p>
        <div className="summary-strip">
          <span>{WARD7_OFFICE.openContracts} open contracts</span>
          <span>·</span>
          <span>{WARD7_OFFICE.allocatedLabel}</span>
          <span>·</span>
          <span>{WARD7_OFFICE.spentLabel}</span>
          <span>·</span>
          <span className="amber">1 behind schedule in this palika</span>
        </div>
      </div>

      <div className="detail-grid" style={{ marginTop: 40 }}>
        <div>
          <img className="hero-photo" src={photoSrc("ward-office")} alt="Ward 7 office, Suryabinayak" style={{ height: 420 }} />
          <p className="hint" style={{ marginTop: 10 }}>Ward 7 office · Suryabinayak-7, Bhaktapur · Former VDC Chitapole</p>
        </div>

        <div>
          <div className="office-panel" style={{ borderLeft: 0, paddingLeft: 0 }}>
            <h3>Ward 7 Office</h3>
            {[
              ["Province", WARD7_OFFICE.province],
              ["District", WARD7_OFFICE.district],
              ["Local level", WARD7_OFFICE.palika],
              ["Former VDC", WARD7_OFFICE.formerVdc],
              ["Address", WARD7_OFFICE.address],
              ["Hours", WARD7_OFFICE.hours],
              ["Phone", WARD7_OFFICE.phone],
              ["Public hearing", WARD7_OFFICE.hearing],
              ["Ward secretary", WARD7_OFFICE.secretary],
              ["Open contracts", `${WARD7_OFFICE.openContracts} · ${WARD7_OFFICE.allocatedLabel}`],
              ["Spent", WARD7_OFFICE.spentLabel],
            ].map(([k, v]) => (
              <div className="office-row" key={k}>
                <span className="k">{k}</span>
                <span className="val" style={{ flexShrink: 1, minWidth: 0 }}>{v}</span>
              </div>
            ))}
          </div>

          <Link to="/ask" className="btn-black" style={{ display: "flex", width: "100%", height: 48, marginTop: 28 }}>
            Ask the ward office
          </Link>
          <div style={{ marginTop: 14 }}>
            <Link to="/projects?palika=suryabinayak&ward=7" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 4, fontSize: 14 }}>
              See all Ward 7 contracts in the register →
            </Link>
          </div>
          <p className="hint" style={{ marginTop: 16 }}>
            {formatCount(SURYABINAYAK_WARDS.reduce((s, w) => s + w.openContracts, 0))} open contracts across all 11 Suryabinayak wards.{" "}
            <Link to="/hearings" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
              Hearing days by ward →
            </Link>
          </p>
        </div>
      </div>

      </div>

      <section className="band band-white">
        <div className="container">
        <h2 className="display" style={{ fontSize: 28 }}>Open contracts in Ward 7.</h2>
        <div className="table-wrap" style={{ marginTop: 20 }}>
          <table className="data data-fixed">
            <colgroup>
              <col style={{ width: "16%" }} /><col style={{ width: "32%" }} /><col style={{ width: "18%" }} /><col style={{ width: "14%" }} /><col style={{ width: "10%" }} /><col style={{ width: "10%" }} />
            </colgroup>
            <thead>
              <tr><th>Contract</th><th>Works</th><th>Approved</th><th>Paid</th><th>Due</th><th style={{ textAlign: "right" }}>Status</th></tr>
            </thead>
            <tbody>
              {ward7.map((c) => (
                <tr key={c.id}>
                  <td className="mono-cell">{c.code}</td>
                  <td>
                    <Link to={`/contracts/${c.id}`} className="text-link" style={{ fontSize: 14, textDecoration: "underline", textUnderlineOffset: 3 }}>
                      {c.title}
                    </Link>
                    <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{c.contractor}</div>
                  </td>
                  <td className="mono-cell">{formatRs(c.approvedRs)}</td>
                  <td>
                    <div className="mini-bar"><i style={{ width: `${c.disbursedPct}%` }} /></div>
                    <span className="pct-label">{c.disbursedPct}%</span>
                  </td>
                  <td className="mono-cell">{c.dueDate}</td>
                  <td style={{ textAlign: "right" }}>{statusLabel(c)}</td>
                </tr>
              ))}
              {ward3Behind.map((c) => (
                <tr key={c.id} style={{ background: "rgba(228,220,203,0.5)" }}>
                  <td className="mono-cell">{c.code}</td>
                  <td>
                    <Link to={`/contracts/${c.id}`} className="text-link" style={{ fontSize: 14, textDecoration: "underline", textUnderlineOffset: 3 }}>
                      {c.title}
                    </Link>
                    <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>Ward 3 · {c.contractor}</div>
                  </td>
                  <td className="mono-cell">{formatRs(c.approvedRs)}</td>
                  <td>
                    <div className="mini-bar"><i style={{ width: `${c.disbursedPct}%`, background: "var(--amber)" }} /></div>
                    <span className="pct-label">{c.disbursedPct}%</span>
                  </td>
                  <td className="mono-cell">{c.dueDate}</td>
                  <td style={{ textAlign: "right" }}><span className="status status-behind">{c.behindDays} days behind</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      </section>

      <section className="band band-moss">
        <div className="container">
        <h2 className="display" style={{ fontSize: 24 }}>Former VDC areas served.</h2>
        <p className="muted" style={{ margin: "10px 0 0", fontSize: 14, maxWidth: 560 }}>
          Former VDC names stay searchable even though they were dissolved into wards in 2017. Choose an area to
          find which ward office handles it.
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
          {formerVdcAreas.map((f) => (
            <Link
              key={f.name}
              to="/explorer"
              className="mono"
              style={{ fontSize: 11, border: "1px solid var(--line)", background: "var(--surface)", padding: "7px 12px", borderRadius: 2 }}
            >
              {f.name} · {f.ward}
            </Link>
          ))}
        </div>
      </div>
      </section>
    </main>
  );
}
