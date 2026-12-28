import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-meta">
          <div>CivicTrack · Published by local levels in all 7 provinces · Last published 2082-02-14, 09:12</div>
          <div className="small">Public records are published under CC BY 4.0.</div>
          <div className="small">
            Photographs: K. Dulal (CC BY-SA 3.0), A. Jones (CC BY-SA 2.0), DFAT (CC BY 4.0), A. Shrestha (CC BY-SA 4.0), via Wikimedia Commons.
          </div>
        </div>
        <nav className="footer-links" aria-label="Footer">
          <Link to="/">Projects</Link>
          <Link to="/budget">Budget Map</Link>
          <Link to="/explorer">Ward Explorer</Link>
          <Link to="/ask">Ask the Ward Office</Link>
          <Link to="/hearings">Hearings &amp; Notices</Link>
          <Link to="/about">About</Link>
          <Link to="/documents">Documents &amp; Open Data</Link>
          <Link to="/compare">Compare Contracts</Link>
          <Link to="/help">Help</Link>
          <Link to="/contractor-login">Contractor Login</Link>
          <Link to="/login">Staff Login</Link>
        </nav>
      </div>
    </footer>
  );
}
