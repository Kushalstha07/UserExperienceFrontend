/** Remembers whether this browser has seen the welcome card, so it is never shown twice. */

const KEY = "civictrack:welcome-seen";

/** Any page can ask for the tour; the onboarding controller on the public pages listens. */
export const START_TOUR_EVENT = "civictrack:start-tour";

/** If storage is blocked, treat it as seen: it is better to skip the welcome than to nag. */
export function hasSeenWelcome(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return true;
  }
}

export function markWelcomeSeen(): void {
  try {
    localStorage.setItem(KEY, "1");
  } catch {
    /* storage blocked — nothing to remember, nothing to do */
  }
}

export function requestTour(): void {
  window.dispatchEvent(new CustomEvent(START_TOUR_EVENT));
}
