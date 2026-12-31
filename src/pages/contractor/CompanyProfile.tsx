import { type FormEvent, useState } from "react";
import { COMPANY_DOCUMENTS, CONTRACTOR, myContracts } from "../../data/contractor";
import { statusLabel } from "../../lib/format";

export default function CompanyProfile() {
  const mine = myContracts();
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(CONTRACTOR.emailHint);
  const [saved, setSaved] = useState(false);

  function onSave(e: FormEvent) {
    e.preventDefault();
    setSaved(true);
  }

  return (
    <>
      <p className="eyebrow">Contractor workspace · Company Profile</p>
      <h1 className="display" style={{ fontSize: 40, marginTop: 10 }}>Your company, on record.</h1>
      <p className="muted" style={{ margin: "12px 0 0", fontSize: 15, maxWidth: 640 }}>
        Registration and compliance facts the palika holds for {CONTRACTOR.legalName}. Citizens see the company name
        and PAN on every contract.
      </p>

      <div className="detail-grid" style={{ marginTop: 36 }}>
        <div>
          <h2 className="display" style={{ fontSize: 28 }}>Company facts.</h2>
          <div style={{ marginTop: 16 }}>
            {[
              ["Trading name", CONTRACTOR.legalName],
              ["PAN", CONTRACTOR.pan],
              ["Sectors in the register", [...new Set(mine.map((c) => c.sector))].join(" · ")],
              ["Contracts in the register", `${mine.length} (${mine.filter((c) => c.status !== "completed").length} active)`],
              ["Ward engineer", [...new Set(mine.map((c) => c.engineer ?? "—"))].join(" · ")],
              ["Payment account", "On file with Accounts Section · verified at agreement signing"],
              ["Signed-in user", `${CONTRACTOR.userName} · ${CONTRACTOR.userRole} (you)`],
            ].map(([k, v]) => (
              <div className="fact-row" key={k}>
                <span className="k">{k}</span>
                <span className="val">{v}</span>
              </div>
            ))}
          </div>

          <h2 className="display" style={{ fontSize: 24, marginTop: 40 }}>Compliance documents.</h2>
          <div style={{ marginTop: 8 }}>
            {COMPANY_DOCUMENTS.map((d) => (
              <div className="doc-row" key={d.title}>
                <span>
                  {d.title}
                  <span className="muted" style={{ display: "block", fontSize: 12, marginTop: 2 }}>{d.meta}</span>
                </span>
                <span className={`status${d.status === "RENEWAL DUE" ? " status-behind" : ""}`}>
                  {statusLabel(d.status)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <form className="panel act" onSubmit={onSave}>
          <p className="panel-heading">Site contact</p>
          <h2 className="display" style={{ fontSize: 24 }}>How the ward reaches you</h2>

          <label className="lab" htmlFor="profile-phone">Site phone</label>
          <input
            id="profile-phone"
            className="input"
            placeholder="+977 1-XXXXXXX"
            value={phone}
            onChange={(e) => { setPhone(e.target.value); setSaved(false); }}
          />

          <label className="lab" htmlFor="profile-email">Company email</label>
          <input
            id="profile-email"
            className="input"
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setSaved(false); }}
          />

          <button className="btn-black" type="submit" style={{ width: "100%", height: 48, marginTop: 20 }}>
            Save site contact
          </button>
          {saved ? (
            <p className="hint" role="status" style={{ color: "var(--green)", marginTop: 12 }}>
              Saved (demo). The ward office uses this number for joint measurement calls.
            </p>
          ) : (
            <p className="hint">Legal name, PAN and payment account cannot be changed here — the palika updates those at agreement signing.</p>
          )}
        </form>
      </div>
    </>
  );
}
