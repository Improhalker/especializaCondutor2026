// The public pages scroll inside #public-scroll, so the browser cannot restore
// the reading position by itself. Positions are kept per history entry.
const positions = new Map();
const RESTORE_WINDOW_MS = 4000;
let entry = null;
let poppedState = false;
let stopRestoring = () => {};

const scroller = () => document.getElementById("public-scroll");
const currentEntry = () => window.history.state?.position ?? null;

function restore(top) {
  stopRestoring();
  const element = scroller();
  if (!element) return;
  const apply = () => element.scrollTo({ top, behavior: "instant" });
  apply();
  // Content arrives after the skeletons; keep the position until it settles or
  // the visitor starts to scroll.
  const observer =
    typeof ResizeObserver === "undefined" ? null : new ResizeObserver(apply);
  const content = document.getElementById("conteudo-principal");
  if (content) observer?.observe(content);
  const events = ["wheel", "touchstart", "keydown", "pointerdown"];
  const stop = () => {
    observer?.disconnect();
    clearTimeout(timer);
    events.forEach((name) => window.removeEventListener(name, stop));
    stopRestoring = () => {};
  };
  const timer = setTimeout(stop, RESTORE_WINDOW_MS);
  events.forEach((name) =>
    window.addEventListener(name, stop, { passive: true }),
  );
  stopRestoring = stop;
}

export function startScrollMemory(router) {
  // Registered before the router's own listener, so it is known in time.
  router.options.history.listen(() => (poppedState = true));
  router.beforeEach(() => {
    const element = scroller();
    if (element && entry !== null) positions.set(entry, element.scrollTop);
  });
  router.afterEach((_to, _from, failure) => {
    if (!failure) entry = currentEntry();
  });
}

/** Restores the position when the visit came from Back or Forward. */
export function restoreScroll() {
  const isHistoryVisit = poppedState;
  poppedState = false;
  stopRestoring();
  if (!isHistoryVisit || !positions.has(entry)) return false;
  restore(positions.get(entry));
  return true;
}

/** Goes back when the previous entry is the given listing, keeping its state. */
export function backToListing(event, router, path) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const previous = window.history.state?.back;
  if (typeof previous !== "string" || previous.split(/[?#]/)[0] !== path) return;
  event.preventDefault();
  router.back();
}
