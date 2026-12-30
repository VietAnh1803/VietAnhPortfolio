// Softens the two abrupt ways to move through the page: the notches of a mouse wheel and
// clicks on in-page links. Trackpads, touch, the keyboard and the scrollbar already move
// well, so the browser keeps handling those.
const STIFF = 12; // higher settles sooner; 12 covers 90% of a notch in a third of a second
const PAUSE = 160; // a wheel event after a longer gap than this starts a new gesture

export function startGlide() {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  let last = 0;
  let at = 0;
  let goal = 0;
  let speed = 0;
  let trip = null;
  let wheelAt = -PAUSE;
  let notched = false;
  let slow = 0;

  const end = () => document.documentElement.scrollHeight - window.innerHeight;
  const go = (top) => window.scrollTo({ top, behavior: "instant" });
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    speed = 0;
    trip = null;
  }

  function tick(now) {
    frame = 0;
    const gap = now - last;
    last = now;
    // Something else moved the page, such as the scrollbar or a key: it takes over.
    if (Math.abs(window.scrollY - at) > 2) return stop();
    const step = Math.min(0.05, gap / 1000);
    if (trip) {
      const part = Math.min(1, (now - trip.start) / trip.length);
      const eased = part < 0.5 ? 4 * part ** 3 : 1 - (-2 * part + 2) ** 3 / 2;
      // The target is read again on every frame, in case the page changed its height.
      at = trip.from + (Math.min(end(), trip.top()) - trip.from) * eased;
      go(at);
      if (part === 1) return stop();
    } else {
      // A critically damped spring: speed never jumps, and the page never overshoots.
      const rest = at - goal;
      const push = (speed + STIFF * rest) * step;
      const fade = Math.exp(-STIFF * step);
      at = goal + (rest + push) * fade;
      speed = (speed - STIFF * push) * fade;
      // Where frames are slow, the browser's own scrolling is the smoother one.
      slow = gap > 34 ? slow + 1 : Math.max(0, slow - 1);
      if (Math.abs(at - goal) < 0.4 && Math.abs(speed) < 8) {
        go(goal);
        return stop();
      }
      go(at);
    }
    frame = requestAnimationFrame(tick);
    return undefined;
  }

  function begin() {
    if (frame) return;
    at = window.scrollY;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function onWheel(event) {
    const { deltaY, deltaMode, timeStamp } = event;
    // A wheel starts with a large step, a trackpad with a small one.
    if (timeStamp - wheelAt > PAUSE)
      notched = deltaMode === 1 || Math.abs(deltaY) >= 50;
    wheelAt = timeStamp;
    if (trip) stop();
    if (
      !notched ||
      !deltaY ||
      slow > 20 ||
      still.matches ||
      !event.cancelable ||
      event.defaultPrevented ||
      event.ctrlKey ||
      event.shiftKey ||
      event.metaKey
    )
      return;
    event.preventDefault();
    if (!frame) goal = window.scrollY;
    const step = deltaMode === 1 ? deltaY * 36 : deltaY;
    goal = Math.min(end(), Math.max(0, goal + step));
    begin();
  }

  function onClick(event) {
    const link = event.target.closest?.('a[href^="#"]');
    // Links opened from the keyboard keep the browser's jump, which also moves the focus.
    if (!link || !event.detail || event.button || still.matches) return;
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    if (window.location.hash !== link.hash)
      window.history.pushState(null, "", link.hash);
    stop();
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const top = () =>
      Math.max(0, target.getBoundingClientRect().top + window.scrollY - margin);
    const from = window.scrollY;
    const length = Math.min(1500, 650 + Math.abs(top() - from) * 0.09);
    trip = { from, top, length, start: performance.now() };
    begin();
  }

  window.addEventListener("wheel", onWheel, { passive: false });
  document.addEventListener("click", onClick);
  return () => {
    stop();
    window.removeEventListener("wheel", onWheel);
    document.removeEventListener("click", onClick);
  };
}
