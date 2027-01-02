import { Link } from "react-router-dom";
import { SURYABINAYAK_WARDS, WARD7_OFFICE } from "../data/wards";
import { DOCUMENTS, PUBLISHED_LOG } from "../data/staff";

const AGENDA = [
  {
    code: "SBM/2080/W3-221",
    title: "Ward 3 water main — 41 days behind schedule",
    detail: "Explanation from the ward engineer before the next bill is measured. Pipe laying resumed 2082-02-08.",
    href: "/contracts/sbm-2080-w3-221",
  },
  {
    code: "SBM/2079/W7-014",
    title: "Ward 7 road — completion date and footpath works",
    detail: "Contract due 2082-03-15. Footpath quantities are measured under bill RB-4.",
    href: "/contracts/sbm-2079-w7-014",
  },
  {
    code: "SBM/2080/W11-007",
    title: "Ward 11 school block — opening before the new term",
    detail: "Completion report published 2082-02-13. Opening date to be confirmed at the hearing.",
    href: "/contracts/sbm-2080-w11-007",
  },
];

export default function Hearings() {
  const minutes = DOCUMENTS.filter((d) => d.kind === "Hearing minutes");
  const notices = PUBLISHED_LOG.filter((p) => ["NOTE", "CORRECTION"].includes(p.type)).slice(0, 3);

  return (
    <main>
      <div className="container" style={{ paddingBottom: 48 }}>
      <div className="page-head">
        <p className="eyebrow">Public hearings &amp; notices · In person, on the record</p>
        <h1 className="display" style={{ fontSize: 40, marginTop: 8 }}>Hearings &amp; notices.</h1>
        <p className="muted" style={{ margin: "12px 0 0", fontSize: 15, maxWidth: 640 }}>
          Every ward holds a public hearing with its secretary. Agendas, decisions and minutes from the ward
          office — in the room and here.
        </p>
      </div>

      <div className="summary-strip">
        <span>Next Ward 7 hearing · {WARD7_OFFICE.hearing}</span>
        <span>·</span>
        <span>{WARD7_OFFICE.address}</span>
        <span>·</span>
        <span>Secretary {WARD7_OFFICE.secretary}</span>
      </div>

      <div className="detail-grid" style={{ marginTop: 40 }}>
        <div>
          <p className="eyebrow">Ward 7 · Next hearing agenda</p>
          <h2 className="display" style={{ fontSize: 28, marginTop: 8 }}>What is on the table.</h2>
          <div style={{ marginTop: 8 }}>
            {AGENDA.map((a) => (
              <div className="queue-row" key={a.code}>
                <div className="q-top">
                  <span className="q-code">{a.code}</span>
                </div>
                <div className="q-title">{a.title}</div>
                <div className="q-detail">{a.detail}</div>
                <div style={{ marginTop: 6 }}>
                  <Link to={a.href} className="text-link" style={{ fontSize: 13, color: "var(--green)", textDecoration: "underline", textUnderlineOffset: 3 }}>
                    Open the contract record →
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <p className="hint" style={{ marginTop: 16, lineHeight: 1.8 }}>
            Anyone can attend and speak. Questions from the floor are also published here with the ward&rsquo;s reply —{" "}
            <Link to="/ask" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
              ask without attending →
            </Link>
          </p>
        </div>

        <div className="office-panel" style={{ borderLeft: 0, paddingLeft: 0 }}>
          <h3>Suryabinayak Ward 7 Office</h3>
          {[
            ["Address", WARD7_OFFICE.address],
            ["Hours", WARD7_OFFICE.hours],
            ["Phone", WARD7_OFFICE.phone],
            ["Public hearing", WARD7_OFFICE.hearing],
            ["Ward secretary", WARD7_OFFICE.secretary],
            ["Open contracts", `${WARD7_OFFICE.openContracts} · ${WARD7_OFFICE.allocatedLabel}`],
          ].map(([k, v]) => (
            <div className="office-row" key={k}>
              <span className="k">{k}</span>
              <span className="val">{v}</span>
            </div>
          ))}
          <div className="office-secretary">
            Hearing minutes publish the week after each hearing.
            <div style={{ marginTop: 10 }}>
              {minutes.map((m) => (
                <div key={m.id} className="doc-row" style={{ borderTop: 0, paddingTop: 0 }}>
                  <span>{m.title}<span className="muted" style={{ display: "block", fontSize: 12 }}>{m.meta} · {m.addedDate} · {m.visibility}</span></span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      </div>

      <section className="band band-white">
        <div className="container">
        <p className="eyebrow">Suryabinayak Municipality</p>
        <h2 className="display" style={{ fontSize: 28, marginTop: 8 }}>Hearing days, ward by ward.</h2>
        <div className="table-wrap" style={{ marginTop: 20 }}>
          <table className="data data-fixed">
            <colgroup>
              <col style={{ width: "10%" }} /><col style={{ width: "26%" }} /><col style={{ width: "22%" }} /><col style={{ width: "24%" }} /><col style={{ width: "18%" }} />
            </colgroup>
            <thead>
              <tr><th>Ward</th><th>Area</th><th>Secretary</th><th>Hearing</th><th style={{ textAlign: "right" }}>Open contracts</th></tr>
            </thead>
            <tbody>
              {SURYABINAYAK_WARDS.map((w) => (
                <tr key={w.ward} style={w.ward === 7 ? { background: "rgba(228,220,203,0.5)" } : undefined}>
                  <td className="mono-cell">Ward {w.ward}</td>
                  <td>{w.area}</td>
                  <td>{w.secretary}</td>
                  <td className="mono-cell">{w.hearing}</td>
                  <td className="mono-cell" style={{ textAlign: "right" }}>{w.openContracts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      </section>

      <section className="band band-moss">
        <div className="container">
        <p className="eyebrow">Recent notices</p>
        <h2 className="display" style={{ fontSize: 28, marginTop: 8 }}>From the ward office.</h2>
        <div style={{ marginTop: 8 }}>
          {notices.map((n, i) => (
            <div className="queue-row" key={i}>
              <div className="q-top">
                <span className="q-code">{n.date} · {n.code} · {n.type}</span>
              </div>
              <div className="q-title" style={{ fontSize: 14 }}>{n.update}</div>
              <div className="q-detail">Published by {n.by}</div>
            </div>
          ))}
        </div>
      </div>
      </section>
      <div className="container" style={{ paddingTop: 32 }}>

      <p className="hint" style={{ marginTop: 32 }}>
        For another palika, find its ward offices and hearing days in the{" "}
        <Link to="/explorer" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
          Ward Explorer →
        </Link>
      </p>
      </div>
    </main>
  );
}
