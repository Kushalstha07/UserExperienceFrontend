import { NavLink } from "react-router-dom";
import { LogoLockup } from "./Logo";

export default function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <LogoLockup />
        <nav className="main-nav" aria-label="Primary">
          <NavLink
            to="/"
            className={({ isActive }) =>
              isActive || window.location.pathname.startsWith("/projects") || window.location.pathname.startsWith("/contracts")
                ? "active"
                : ""
            }
            end
          >
            Projects
          </NavLink>
          <NavLink to="/budget" className={({ isActive }) => (isActive ? "active" : "")}>
            Budget Map
          </NavLink>
          <NavLink to="/explorer" className={({ isActive }) => (isActive ? "active" : "")}>
            Ward Explorer
          </NavLink>
        </nav>
        <div className="header-actions">
          <NavLink to="/contractor-login" className="door door-contractor">
            Contractor Login
          </NavLink>
          <NavLink to="/login" className="door door-staff">
            Staff Login
          </NavLink>
        </div>
      </div>
    </header>
  );
}
