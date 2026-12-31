import { useEffect, useMemo } from "react";
import { Link, Navigate, NavLink, Outlet, useNavigate, useSearchParams } from "react-router-dom";
import { CONTRACTOR } from "../data/contractor";
import { clearToken } from "../lib/api";
import ApiNotice from "./ApiNotice";
import { LogoLockup } from "./Logo";

const NAV = [
  { to: "/contractor", label: "Dashboard" },
  { to: "/contractor/contracts", label: "My Contracts" },
  { to: "/contractor/progress", label: "Submit Progress" },
  { to: "/contractor/bills", label: "Submit Bill" },
  { to: "/contractor/payments", label: "Payments & Vouchers" },
  { to: "/contractor/queries", label: "Engineer Queries" },
  { to: "/contractor/profile", label: "Company Profile" },
];

export default function ContractorLayout() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  // Demo gate: Contractor Login sets the session flag. ?contractordemo=1
  // also grants it (handy for direct links/screenshots).
  const allowed = useMemo(() => {
    try {
      if (params.get("contractordemo") === "1") sessionStorage.setItem("ct-contractor", "1");
      return sessionStorage.getItem("ct-contractor") === "1";
    } catch {
      return true;
    }
  }, [params]);

  // The API client ends an expired session; send the contractor back to sign-in.
  useEffect(() => {
    const onExpired = () => navigate("/contractor-login", { replace: true });
    window.addEventListener("ct-session-expired", onExpired);
    return () => window.removeEventListener("ct-session-expired", onExpired);
  }, [navigate]);

  function signOut() {
    clearToken();
    try {
      sessionStorage.removeItem("ct-contractor");
    } catch {
      /* ignore */
    }
    navigate("/");
  }

  if (!allowed) return <Navigate to="/contractor-login" replace />;

  return (
    <>
      <ApiNotice />
      <header className="site-header">
        <div className="header-inner">
          <LogoLockup />
          <nav className="main-nav" aria-label="Public">
            <Link to="/">Projects</Link>
            <Link to="/budget">Budget Map</Link>
            <Link to="/explorer">Ward Explorer</Link>
          </nav>
          <div className="staff-header-user">
            <span className="role-chip role-contractor">Contractor</span>
            <span className="mono">{CONTRACTOR.userName}</span>
            <span className="header-divider" />
            <button type="button" className="header-signout" onClick={signOut}>Sign out</button>
          </div>
        </div>
      </header>

      <div className="staff-shell accent-contractor">
        <aside className="staff-sidebar">
          <p className="eyebrow">Contractor workspace</p>
          <p style={{ fontFamily: "var(--serif)", fontSize: 22, letterSpacing: "-0.015em", lineHeight: 1.15, margin: "12px 0 0" }}>{CONTRACTOR.shortName}</p>
          <p className="mono" style={{ fontSize: 11, color: "var(--muted)", marginTop: 6 }}>
            PAN {CONTRACTOR.pan}
          </p>
          <p className="hint" style={{ marginTop: 14, lineHeight: 1.7 }}>
            You only see contracts awarded to your company. Submissions go to the ward engineer for verification —
            nothing publishes until it is verified.
          </p>

          <nav className="staff-nav" aria-label="Contractor workspace">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === "/contractor"}
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                {n.label}
              </NavLink>
            ))}
          </nav>

          <div className="staff-user">
            <span className="avatar-tile">{CONTRACTOR.userInitials}</span>
            <span>
              <span className="staff-user-name">{CONTRACTOR.userName}</span>
              <span className="staff-user-role">{CONTRACTOR.userRole} · {CONTRACTOR.shortName}</span>
            </span>
          </div>
          <button type="button" className="staff-signout" onClick={signOut}>Sign out</button>
        </aside>

        <div className="staff-main">
          <Outlet />
        </div>
      </div>
    </>
  );
}
