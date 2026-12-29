import { useEffect, useRef, useState } from "react";
import { CERTIFICATES, certificates } from "./content";

const FOLDER = `${import.meta.env.BASE_URL}credentials/`;
const SECONDS = 4; // long enough to read a title and recognise the certificate
const last = certificates.length - 1;

export default function Certificates() {
  const track = useRef(null);
  const direction = useRef(1);
  const hover = useRef(0);
  const [current, setCurrent] = useState(0);
  const [zoomed, setZoomed] = useState(null);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  const [restarts, setRestarts] = useState(0);
  const [playing, setPlaying] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const running = playing && seen && !held;

  const show = (index) => {
    const list = track.current;
    list.scrollTo({
      left: index * list.children[0].offsetWidth,
      behavior: "smooth",
    });
  };
  const step = (by) => {
    show(Math.min(last, Math.max(0, current + by)));
    setRestarts((n) => n + 1);
  };

  useEffect(() => {
    const watcher = new IntersectionObserver(
      ([entry]) => setSeen(entry.isIntersecting),
      {
        threshold: 0.5,
      },
    );
    watcher.observe(track.current);
    // Open on the second card, so there is one on either side from the start.
    track.current.scrollLeft = track.current.children[0].offsetWidth;
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return undefined;
    // At either end the row turns around instead of racing back past every card.
    const timer = setTimeout(() => {
      if (current >= last) direction.current = -1;
      if (current <= 0) direction.current = 1;
      show(current + direction.current);
    }, SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [running, current, restarts]);

  useEffect(() => () => clearTimeout(hover.current), []);

  const onScroll = () => {
    const list = track.current;
    setCurrent(Math.round(list.scrollLeft / list.children[0].offsetWidth));
  };
  const enter = (event, index) => {
    if (event.pointerType === "touch") return;
    setHeld(true);
    clearTimeout(hover.current);
    // Moving across the row should not flash every card.
    hover.current = setTimeout(
      () => setZoomed(index),
      zoomed === null ? 220 : 90,
    );
  };
  const leave = () => {
    clearTimeout(hover.current);
    setZoomed(null);
    setHeld(false);
  };

  return (
    <section id="credentials" className="section certificates">
      <header className="section-head">
        <h2>Degree and certificates</h2>
        <p>
          Computer Science, major in Information Systems, at Ho Chi Minh City
          University of Technology (HCMUT), VNU-HCM. Graduated November 2026.
        </p>
      </header>
      <ul
        className="track"
        ref={track}
        onScroll={onScroll}
        onPointerLeave={leave}
        onPointerDown={() => setRestarts((n) => n + 1)}
        onWheel={() => setRestarts((n) => n + 1)}
      >
        {certificates.map(([title, issuer, image, href], index) => (
          <li key={title}>
            <a
              href={href}
              onPointerEnter={(event) => enter(event, index)}
              onFocus={() => setHeld(true)}
              onBlur={() => setHeld(false)}
            >
              <img
                src={FOLDER + image}
                alt={`Certificate: ${title}`}
                loading="lazy"
              />
              <strong>{title}</strong>
              <span>{issuer}</span>
            </a>
          </li>
        ))}
      </ul>
      <div className="track-steps" aria-hidden="true">
        {certificates.map(([title], index) => (
          <i
            key={title}
            className={index === current ? "is-current" : undefined}
          >
            {index === current && (
              <b
                key={`${current}-${restarts}-${running}`}
                style={{
                  animationDuration: `${SECONDS}s`,
                  animationPlayState: running ? "running" : "paused",
                }}
              />
            )}
          </i>
        ))}
      </div>
      <div className="track-controls">
        <button type="button" onClick={() => step(-1)} disabled={current === 0}>
          Previous
        </button>
        <button type="button" onClick={() => setPlaying(!playing)}>
          {playing ? "Pause" : "Play"}
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          disabled={current === last}
        >
          Next
        </button>
        <p>
          Open a card to verify it. <a href={CERTIFICATES}>All certificates</a>
        </p>
      </div>
      <div
        className={zoomed === null ? "zoom" : "zoom is-open"}
        aria-hidden="true"
      >
        {zoomed !== null && (
          <img src={FOLDER + certificates[zoomed][2]} alt="" />
        )}
      </div>
    </section>
  );
}
