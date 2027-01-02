/**
 * The splash itself lives in index.html so that it paints before this bundle
 * arrives. This file only decides when it lets go of the page.
 *
 * It is held for a minimum of 400 ms (Doherty's threshold — the limit at which
 * a response still feels instantaneous) so it never flickers on a fast load,
 * and never held a moment longer than the app needs.
 */
export const SPLASH_HIDDEN_EVENT = "civictrack:splash-hidden";

const MIN_SHOWN_MS = 400;
const FADE_MS = 300;

type SplashState = { start: number; hold: boolean };

const node = () => document.getElementById("splash");
const state = () => (window as unknown as { __civictrackSplash?: SplashState }).__civictrackSplash;

/** Let the splash go once the first page is on screen. Safe to call more than once. */
export function hideSplash(): void {
  const el = node();
  if (!el || el.dataset.leaving) return;
  const s = state();
  if (s?.hold) return; // demo mode (?splash=hold) stays until "Continue"
  el.dataset.leaving = "1";
  const wait = Math.max(0, MIN_SHOWN_MS - (performance.now() - (s?.start ?? 0)));
  window.setTimeout(() => {
    el.classList.add("is-leaving");
    window.setTimeout(() => {
      el.remove();
      window.dispatchEvent(new Event(SPLASH_HIDDEN_EVENT));
    }, FADE_MS + 50);
  }, wait);
}

/** Dismiss it regardless of mode (the "Continue" button in demo mode). */
export function dismissSplash(): void {
  const s = state();
  if (s) s.hold = false;
  hideSplash();
}

/** Resolves once the splash is gone — immediately if there was none. */
export function whenSplashHidden(): Promise<void> {
  if (!node()) return Promise.resolve();
  return new Promise((resolve) => {
    window.addEventListener(SPLASH_HIDDEN_EVENT, () => resolve(), { once: true });
  });
}

// the inline "Continue" button in index.html calls this
(window as unknown as { __civictrackDismissSplash?: () => void }).__civictrackDismissSplash = dismissSplash;
