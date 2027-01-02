import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Tour, { type TourStep } from "./Tour";
import Welcome from "./Welcome";
import { START_TOUR_EVENT, hasSeenWelcome, markWelcomeSeen } from "../lib/first-visit";
import { whenSplashHidden } from "../lib/splash";

/** Four things worth pointing at on the home page, then a send-off. */
const STEPS: TourStep[] = [
  {
    target: '[data-tour="search"]',
    note: "above",
    title: "Start with a search",
    body: "Type your street, ward or a contractor's name — or tap one of the examples under the box.",
  },
  {
    target: '[data-tour="record"]',
    title: "This is a real record",
    body: "Every contract shows what was approved, what has been paid so far, and who signed it off. Open one to see each bill.",
  },
  {
    target: '[data-tour="figures"]',
    title: "The national picture",
    body: "Totals across all 7 provinces, updated as local levels publish.",
  },
  {
    target: '[data-tour="ask"]',
    title: "Ask the ward office",
    body: "Anyone can ask about a contract. The question and the answer are published together.",
  },
  {
    title: "That's all you need.",
    body: "Nothing here can be broken, so explore freely. You can find this tour again on the Help page.",
  },
];

/**
 * Decides when a first-time visitor is greeted, and runs the tour on request.
 * Only the home page greets: someone arriving on a shared record link came for
 * the record, not for an introduction.
 */
export default function Onboarding() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [welcome, setWelcome] = useState(false);
  const [tour, setTour] = useState(false);
  const atHome = pathname === "/";

  // first visit: once the splash has gone, say hello
  useEffect(() => {
    if (!atHome || hasSeenWelcome()) return;
    let cancelled = false;
    let timer = 0;
    whenSplashHidden().then(() => {
      timer = window.setTimeout(() => {
        if (!cancelled) setWelcome(true);
      }, 400);
    });
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [atHome]);

  // "take the tour" from Help (or anywhere else): go home, then start
  useEffect(() => {
    const onStart = () => {
      if (pathname !== "/") navigate("/");
      setTour(true);
    };
    window.addEventListener(START_TOUR_EVENT, onStart);
    return () => window.removeEventListener(START_TOUR_EVENT, onStart);
  }, [pathname, navigate]);

  const skip = useCallback(() => {
    setWelcome(false);
    markWelcomeSeen();
  }, []);
  const showAround = useCallback(() => {
    setWelcome(false);
    markWelcomeSeen();
    setTour(true);
  }, []);
  const endTour = useCallback(() => setTour(false), []);

  return (
    <>
      {welcome && <Welcome onSkip={skip} onTour={showAround} />}
      {tour && atHome && <Tour steps={STEPS} onDone={endTour} />}
    </>
  );
}
