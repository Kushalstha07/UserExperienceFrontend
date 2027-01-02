import { type FormEvent, useState } from "react";
import { LogoLockup } from "../components/Logo";
import { Link, useNavigate } from "react-router-dom";
import { apiLogin, setToken } from "../lib/api";

export default function StaffLogin() {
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
      setError("Incorrect email or password. Try again, or reset your password.");
      return;
    }
    setError("");
    const result = await apiLogin(email.trim(), password);
    if (result.ok) {
      setToken(result.token);
    } else if (result.reason === "invalid") {
      setError("Incorrect email or password. Try again, or reset your password.");
      return;
    }
    // Offline (backend down): demo session fallback so the prototype still works.
    try {
      sessionStorage.setItem("ct-staff", "1");
    } catch {
      /* session storage unavailable — demo gate still passes via ?staffdemo=1 */
    }
    navigate("/dashboard");
  }

  return (
    <main>
      <div className="login-wrap">
        <div style={{ marginBottom: 22 }}>
          <LogoLockup tone="dark" size={26} />
        </div>
        <p className="eyebrow">Staff login · For every local level</p>
        <h1 className="display" style={{ fontSize: 36, marginTop: 10 }}>Sign in to publish.</h1>
        <p className="muted" style={{ margin: "14px 0 0", fontSize: 15 }}>
          For ward, municipality, province and federal staff. Use the email issued by your local level.
        </p>
        <p className="mono" style={{ fontSize: 11, color: "var(--muted)", marginTop: 10 }}>
          WARD · MUNICIPALITY · PROVINCE · FEDERAL
        </p>

        <form className="login-panel role-staff-panel" onSubmit={onSubmit} noValidate>
          <label className="lab" htmlFor="login-email">Email</label>
          <input
            id="login-email"
            className="input"
            type="email"
            placeholder="name@palika.gov.np"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
          />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 20 }}>
            <label className="lab" htmlFor="login-password" style={{ marginBottom: 0 }}>Password</label>
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              style={{ background: "none", border: 0, cursor: "pointer", fontSize: 12, color: "var(--muted)", padding: 0 }}
            >
              {show ? "Hide" : "Show"}
            </button>
          </div>
          <input
            id="login-password"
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
              onClick={() => { setError(""); setNotice("Password reset is handled by your palika admin in this demo."); }}
            >
              Forgot password?
            </button>
          </div>

          <button className="btn-olive" type="submit" style={{ width: "100%", height: 48 }}>Sign in</button>
          <div className="login-note">Sign-ins are logged with device and time.</div>

          {error && (
            <div className="login-error" role="alert">{error}</div>
          )}
          {notice && (
            <div className="notice result-line" role="status" style={{ marginTop: 16 }}>{notice}</div>
          )}
        </form>

        <p className="muted" style={{ fontSize: 13, marginTop: 20, textAlign: "center" }}>
          No account yet? Your{" "}
          <Link to="/explorer" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
            ward secretary
          </Link>{" "}
          can request one for your palika.
        </p>
      </div>
    </main>
  );
}
