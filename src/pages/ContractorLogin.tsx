import { type FormEvent, useState } from "react";
import { LogoLockup } from "../components/Logo";
import { Link, useNavigate } from "react-router-dom";
import { CONTRACTOR } from "../data/contractor";
import { apiLogin, setToken } from "../lib/api";

export default function ContractorLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setNotice("");
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!emailOk || password.length < 6) {
      setError("Incorrect email or password. Try again, or contact your palika accounts section.");
      return;
    }
    setError("");
    const result = await apiLogin(email.trim(), password);
    if (result.ok) {
      if (result.user.role !== "CONTRACTOR") {
        setError("This sign-in is for contractor firms. Palika staff should use Staff Login.");
        return;
      }
      setToken(result.token);
    } else if (result.reason === "invalid") {
      setError("Incorrect email or password. Try again, or contact your palika accounts section.");
      return;
    }
    // Offline (backend down): demo session fallback so the prototype still works.
    try {
      sessionStorage.setItem("ct-contractor", "1");
    } catch {
      /* demo gate also passes via ?contractordemo=1 */
    }
    navigate("/contractor");
  }

  return (
    <main>
      <div className="login-wrap">
        <div style={{ marginBottom: 22 }}>
          <LogoLockup tone="dark" size={26} />
        </div>
        <p className="eyebrow">Contractor login · Registered firms only</p>
        <h1 className="display" style={{ fontSize: 36, marginTop: 10 }}>Sign in to your contracts.</h1>
        <p className="muted" style={{ margin: "14px 0 0", fontSize: 15 }}>
          For firms awarded public works. Use the company email registered at agreement signing — you will only see
          contracts awarded to {CONTRACTOR.shortName}.
        </p>
        <p className="mono" style={{ fontSize: 11, color: "var(--muted)", marginTop: 10 }}>
          CONTRACTORS · SUBMIT PROGRESS · CLAIM BILLS · TRACK PAYMENTS
        </p>

        <form className="login-panel role-contractor-panel" onSubmit={onSubmit} noValidate>
          <label className="lab" htmlFor="contractor-email">Company email</label>
          <input
            id="contractor-email"
            className="input"
            type="email"
            placeholder={CONTRACTOR.emailHint}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
          />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 20 }}>
            <label className="lab" htmlFor="contractor-password" style={{ marginBottom: 0 }}>Password</label>
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              style={{ background: "none", border: 0, cursor: "pointer", fontSize: 12, color: "var(--muted)", padding: 0 }}
            >
              {show ? "Hide" : "Show"}
            </button>
          </div>
          <input
            id="contractor-password"
            className="input"
            type={show ? "text" : "password"}
            placeholder="••••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            style={{ marginTop: 8 }}
          />

          <div className="login-row">
            <label>
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              Remember this device
            </label>
            <button
              type="button"
              className="text-link"
              style={{ background: "none", border: 0, cursor: "pointer", fontSize: 13, padding: 0 }}
              onClick={() => { setError(""); setNotice("Password reset is handled by your palika accounts section in this demo."); }}
            >
              Forgot password?
            </button>
          </div>

          <button className="btn-ochre" type="submit" style={{ width: "100%", height: 48 }}>Sign in</button>
          <div className="login-note">Submissions are logged with company, device and time.</div>

          {error && (
            <div className="login-error" role="alert">{error}</div>
          )}
          {notice && (
            <div className="notice result-line" role="status" style={{ marginTop: 16 }}>{notice}</div>
          )}
        </form>

        <p className="muted" style={{ fontSize: 13, marginTop: 20, textAlign: "center" }}>
          Palika staff?{" "}
          <Link to="/login" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
            Staff Login →
          </Link>
        </p>
      </div>
    </main>
  );
}
