import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { LogoMark } from "./Logo";
import { keepTabInside } from "../lib/dialog";

const THINGS = [
  ["Find your ward or street", "Search, or open the Ward Explorer to see what is being built near you."],
  ["Open a record", "See what was approved, what has been paid so far, and who signed it off."],
  ["Ask your ward office", "Send a question about any contract. The reply is published for everyone."],
];

/**
 * First visit: what this site is, the three things you can do, and a choice of
 * how to start. Never shown twice (see lib/first-visit.ts).
 */
export default function Welcome({ onSkip, onTour }: { onSkip: () => void; onTour: () => void }) {
  const card = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden"; // hold the page still behind the card
    heading.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (!card.current) return;
      if (e.key === "Escape") {
        e.preventDefault();
        onSkip();
      } else if (e.key === "Tab") {
        keepTabInside(card.current, e);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [onSkip]);

  return (
    <div
      className="overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onSkip();
      }}
    >
      <div className="welcome-card" role="dialog" aria-modal="true" aria-labelledby="welcome-title" ref={card}>
        <div className="welcome-head">
          <LogoMark size={30} />
          <span className="eyebrow">Welcome · First time here?</span>
        </div>
        <h2 id="welcome-title" className="display" ref={heading} tabIndex={-1}>
          Three things you can do here.
        </h2>
        <p className="welcome-sub">
          CivicTrack publishes public works — roads, drains, tap stands — from local levels across Nepal. No account needed.
        </p>
        <ol className="welcome-steps">
          {THINGS.map(([title, detail], i) => (
            <li key={title}>
              <span className="node" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <div className="t">{title}</div>
                <div className="d">{detail}</div>
              </div>
            </li>
          ))}
        </ol>
        <div className="welcome-actions">
          <button type="button" className="btn-black" onClick={onTour}>
            Show me around →
          </button>
          <button type="button" className="btn-ghost" onClick={onSkip}>
            I&rsquo;ll explore on my own
          </button>
        </div>
        <p className="welcome-foot">
          Ward staff and contractors: <Link to="/login">staff sign-in</Link> · <Link to="/contractor-login">contractor sign-in</Link>
        </p>
      </div>
    </div>
  );
}
