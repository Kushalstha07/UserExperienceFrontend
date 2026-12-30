import { Link } from "react-router-dom";

/**
 * The CivicTrack seal: a civic stamp with a serif C and a signature in its
 * mouth — "on record, and signed". Drawn inline so it stays crisp and needs
 * no request; the same geometry is in public/logo.svg and public/favicon.svg.
 */
export function LogoMark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <circle cx="16" cy="16" r="16" fill="var(--brick)" />
      <path d="M21.4 9.57A8.4 8.4 0 1 0 21.4 22.43" fill="none" stroke="#faf6ee" strokeWidth="3" strokeLinecap="round" />
      <path d="M13.4 16q1.6-2.8 3.2 0t3.2 0" fill="none" stroke="#faf6ee" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** The mark with the wordmark, as a link home. `tone` is the surface it sits on. */
export function LogoLockup({ to = "/", size = 28, tone = "light" }: { to?: string; size?: number; tone?: "light" | "dark" }) {
  return (
    <Link to={to} className={`lockup lockup-${tone}`} aria-label="CivicTrack — home">
      <LogoMark size={size} />
      <span className="wm">CivicTrack</span>
    </Link>
  );
}
