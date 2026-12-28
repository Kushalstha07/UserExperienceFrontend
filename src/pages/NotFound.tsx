import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="container" style={{ paddingTop: 80, paddingBottom: 120 }}>
      <p className="eyebrow">Page not found</p>
      <h1 className="display" style={{ fontSize: 40, marginTop: 12 }}>This page is not on the record.</h1>
      <p className="muted" style={{ marginTop: 16, maxWidth: 520 }}>
        The page you opened does not exist, or may have moved. Go back to the register, or start from the home page.
      </p>
      <div style={{ display: "flex", gap: 24, marginTop: 28, flexWrap: "wrap" }}>
        <Link to="/" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 4 }}>← Home</Link>
        <Link to="/projects" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 4 }}>Projects register →</Link>
      </div>
    </main>
  );
}
