import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { keepTabInside } from "../lib/dialog";

export type TourStep = { target?: string; title: string; body: string; note?: "below" | "above" };

type Spot = { top: number; left: number };
type Hole = { top: number; left: number; width: number; height: number };

const NOTE_WIDTH = 420;
const AIR = 6; // breathing room between the lit element and the dimming

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi));

/**
 * Where the note goes so that it never covers the thing it describes:
 * under the lit element, or above it when the step asks; beside an element too
 * tall to clear; along the bottom of a phone screen.
 */
function placeNote(target: HTMLElement | null, note: HTMLElement | null, prefer: "below" | "above" = "below"): Spot {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const narrow = vw < 640;
  const h = note?.offsetHeight ?? 190;
  if (!target) {
    return narrow ? { top: Math.round(vh * 0.28), left: 12 } : { top: Math.round(vh * 0.34), left: Math.round((vw - NOTE_WIDTH) / 2) };
  }
  const r = target.getBoundingClientRect();
  if (narrow) {
    const header = document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 0;
    const clear = vh - h - 28; // the note owns the foot of the screen
    if (r.height > clear - header - AIR * 2) {
      // too tall for the space: keep where it starts in view, under the header
      if (r.top < header + AIR) window.scrollBy(0, r.top - header - AIR - 8);
    } else if (r.bottom > clear) {
      window.scrollBy(0, r.bottom - clear);
    }
    return { top: vh - h - 12, left: 12 };
  }
  const left = Math.round(clamp(r.left, 16, vw - NOTE_WIDTH - 16));
  const fitsBelow = r.bottom + 14 + h <= vh - 16;
  const fitsAbove = r.top - 14 - h >= 16;
  if (prefer === "above" && fitsAbove) return { top: Math.round(r.top - 14 - h), left };
  if (fitsBelow) return { top: Math.round(r.bottom + 14), left };
  if (fitsAbove) return { top: Math.round(r.top - 14 - h), left };
  // too tall to clear: stand beside it, level with its middle
  const mid = Math.round(clamp(r.top + r.height / 2 - h / 2, 16, vh - h - 16));
  if (r.left - 14 - NOTE_WIDTH >= 16) return { top: mid, left: Math.round(r.left - 14 - NOTE_WIDTH) };
  if (r.right + 14 + NOTE_WIDTH <= vw - 16) return { top: mid, left: Math.round(r.right + 14) };
  // nothing else fits: rest at the foot of the screen
  return { top: vh - h - 16, left };
}

/** The window cut in the dimming: the element plus a little air. */
function cutHole(target: HTMLElement | null): Hole | null {
  if (!target) return null;
  const r = target.getBoundingClientRect();
  return {
    top: Math.round(r.top - AIR),
    left: Math.round(r.left - AIR),
    width: Math.round(r.width + AIR * 2),
    height: Math.round(r.height + AIR * 2),
  };
}

/**
 * A short, hand-built spotlight tour: one real element on the page is lit at a
 * time, with a paper note beside it. No library, and nothing is trapped — a
 * click anywhere outside, Esc, or Skip ends it.
 *
 * The dimming is four rectangles around the element, so the lit area is the
 * page exactly as it is (transparent elements included) and the element itself
 * is never moved, re-stacked or otherwise touched.
 */
export default function Tour({ steps, onDone }: { steps: TourStep[]; onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const [spot, setSpot] = useState<Spot>({ top: -9999, left: -9999 }); // placed before the first paint
  const [hole, setHole] = useState<Hole | null>(null);
  const note = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const finish = useRef(onDone);

  // keep the newest callback without making the lighting effect depend on it
  useEffect(() => {
    finish.current = onDone;
  });

  const step = steps[index];
  const last = index === steps.length - 1;

  // bring the current target into view, place the note, and listen for ways out
  useLayoutEffect(() => {
    const el = step.target ? document.querySelector<HTMLElement>(step.target) : null;
    if (el) {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const behavior = still ? "auto" : "smooth";
      if (window.innerWidth < 640) {
        // phones: the note takes the foot of the screen, so start the element just under the header
        const header = document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 0;
        const top = el.getBoundingClientRect().top;
        window.scrollTo({ top: window.scrollY + top - header - AIR - 12, behavior });
      } else {
        el.scrollIntoView({ block: "center", behavior });
      }
    }
    const place = () => {
      setSpot(placeNote(el, note.current, step.note));
      setHole(cutHole(el));
    };
    place();
    title.current?.focus();
    const settle = window.setTimeout(place, 500); // once a smooth scroll has come to rest
    const onMove = () => window.requestAnimationFrame(place);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        finish.current();
      } else if (e.key === "Tab" && note.current) {
        keepTabInside(note.current, e);
      }
    };
    const onPress = (e: MouseEvent) => {
      const t = e.target as Node;
      if (note.current?.contains(t) || el?.contains(t)) return; // the lit element stays usable
      finish.current(); // they reached for the page itself: let them
    };
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, true);
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPress);

    return () => {
      window.clearTimeout(settle);
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove, true);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPress);
    };
  }, [step]);

  // the dimming around the hole: four plain rectangles (above, below, left, right)
  const right = hole ? hole.left + hole.width : 0;
  const bottom = hole ? hole.top + hole.height : 0;

  return (
    <>
      {hole ? (
        <>
          <div className="tour-dim" style={{ left: 0, top: 0, width: "100vw", height: hole.top }} />
          <div className="tour-dim" style={{ left: 0, top: bottom, width: "100vw", height: `calc(100vh - ${bottom}px)` }} />
          <div className="tour-dim" style={{ left: 0, top: hole.top, width: hole.left, height: hole.height }} />
          <div className="tour-dim" style={{ left: right, top: hole.top, width: `calc(100vw - ${right}px)`, height: hole.height }} />
        </>
      ) : (
        <div className="tour-dim" style={{ left: 0, top: 0, width: "100vw", height: "100vh" }} />
      )}
      {hole && <div className="tour-ring" style={hole} aria-hidden="true" />}
      <div className="tour-tip" key={index} role="dialog" aria-modal="true" aria-labelledby="tour-title" ref={note} style={spot}>
        <div className="tour-meta">
          <span>
            {index + 1} / {steps.length}
          </span>
          <button type="button" className="tour-skip" onClick={onDone}>
            Skip
          </button>
        </div>
        <h3 id="tour-title" className="display" ref={title} tabIndex={-1}>
          {step.title}
        </h3>
        <p>{step.body}</p>
        <div className="tour-actions">
          {index > 0 && (
            <button type="button" className="btn-ghost btn-sm" onClick={() => setIndex(index - 1)}>
              Back
            </button>
          )}
          {last ? (
            <Link to="/explorer" className="btn-black btn-sm" onClick={onDone}>
              Find your ward →
            </Link>
          ) : (
            <button type="button" className="btn-black btn-sm" onClick={() => setIndex(index + 1)}>
              Next
            </button>
          )}
        </div>
      </div>
    </>
  );
}
