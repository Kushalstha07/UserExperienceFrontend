import { useEffect, useMemo } from "react";
import { Link, Navigate, NavLink, Outlet, useNavigate, useSearchParams } from "react-router-dom";
import { PALIKAS, palikaById } from "../data/palikas";
import { PROVINCES, provinceById } from "../data/provinces";
import { useStaff } from "../staff-context";
import { clearToken } from "../lib/api";
import ApiNotice from "./ApiNotice";
import { LogoLockup } from "./Logo";

const NAV = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/staff/contracts", label: "Contracts" },
  { to: "/staff/measurements", label: "Measurements" },
  { to: "/staff/bills", label: "Bills & payments" },
  { to: "/staff/documents", label: "Documents" },
  { to: "/staff/questions", label: "Citizen questions" },
  { to: "/staff/published", label: "Published updates" },
];

export default function StaffLayout() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { scope, setScope } = useStaff();

  // The API client ends an expired session; take the user straight back to
  // sign-in rather than leaving a workspace that looks alive but saves nothing.
  useEffect(() => {
    const onExpired = () => navigate("/login", { replace: true });
    window.addEventListener("ct-session-expired", onExpired);
    return () => window.removeEventListener("ct-session-expired", onExpired);
  }, [navigate]);

  // Demo gate: Staff Login sets the session flag. ?staffdemo=1 also grants it
  // (handy for direct links/screenshots); the real gate arrives with the backend.
  const allowed = useMemo(() => {
    try {
      if (params.get("staffdemo") === "1") sessionStorage.setItem("ct-staff", "1");
      return sessionStorage.getItem("ct-staff") === "1";
    } catch {
      return true;
    }
  }, [params]);

  const districts = useMemo(() => {
    const s = new Set<string>();
    for (const p of PALIKAS) if (p.provinceId === scope.provinceId) s.add(p.district);
    return [...s].sort();
  }, [scope.provinceId]);

  const palikas = useMemo(
    () => PALIKAS.filter((p) => p.provinceId === scope.provinceId && p.district === scope.district),
    [scope.provinceId, scope.district]
  );

  const palika = palikaById(scope.palikaId);

  function signOut() {
    clearToken();
    navigate("/");
  }

  if (!allowed) return <Navigate to="/login" replace />;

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
            <span className="role-chip role-staff">Ward engineer</span>
            <span className="mono">S. Maharjan</span>
            <span className="header-divider" />
            <button type="button" className="header-signout" onClick={signOut}>Sign out</button>
          </div>
        </div>
      </header>

      <div className="staff-shell accent-staff">
        <aside className="staff-sidebar">
          <p className="eyebrow">Staff workspace</p>
          <div className="scope-field">
            <label htmlFor="scope-province">Province</label>
            <select
              id="scope-province"
              className="select sm"
              value={scope.provinceId}
              onChange={(e) => {
                const pid = e.target.value;
                const firstPalika = PALIKAS.find((p) => p.provinceId === pid);
                setScope({
                  provinceId: pid,
                  district: firstPalika?.district ?? "",
                  palikaId: firstPalika?.id ?? "",
                  ward: 1,
                });
              }}
            >
              {PROVINCES.map((p) => (
                <option key={p.id} value={p.id}>{p.name} Province</option>
              ))}
            </select>
          </div>
          <div className="scope-field">
            <label htmlFor="scope-district">District</label>
            <select
              id="scope-district"
              className="select sm"
              value={scope.district}
              onChange={(e) => {
                const d = e.target.value;
                const firstPalika = PALIKAS.find((p) => p.provinceId === scope.provinceId && p.district === d);
                setScope({ ...scope, district: d, palikaId: firstPalika?.id ?? scope.palikaId, ward: 1 });
              }}
            >
              {districts.map((d) => (
                <option key={d} value={d}>{d} District</option>
              ))}
            </select>
          </div>
          <div className="scope-field">
            <label htmlFor="scope-palika">Local level</label>
            <select
              id="scope-palika"
              className="select sm"
              value={scope.palikaId}
              onChange={(e) => {
                const p = palikaById(e.target.value);
                setScope({ ...scope, palikaId: e.target.value, ward: p && p.id === "suryabinayak" ? 7 : 1 });
              }}
            >
              {palikas.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="scope-field">
            <label htmlFor="scope-ward">Ward</label>
            <select
              id="scope-ward"
              className="select sm"
              value={scope.ward}
              onChange={(e) => setScope({ ...scope, ward: Number(e.target.value) })}
            >
              {Array.from({ length: palika?.wards ?? 1 }, (_, i) => i + 1).map((w) => (
                <option key={w} value={w}>Ward {w}</option>
              ))}
            </select>
          </div>

          <nav className="staff-nav" aria-label="Staff workspace">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className={({ isActive }) => (isActive ? "active" : "")}>
                {n.label}
              </NavLink>
            ))}
          </nav>

          <div className="staff-user">
            <span className="avatar-tile">SM</span>
            <span>
              <span className="staff-user-name">S. Maharjan</span>
              <span className="staff-user-role">Ward Engineer · Ward {scope.ward}</span>
            </span>
          </div>
          <button type="button" className="staff-signout" onClick={signOut}>Sign out</button>
          <p className="hint" style={{ marginTop: 8 }}>
            {provinceById(scope.provinceId)?.name} Province demo workspace.
          </p>
        </aside>

        <div className="staff-main">
          <Outlet />
        </div>
      </div>
    </>
  );
}
