import { useEffect, useRef, useState } from "react";
import { newTab, CERTIFICATES, certificates } from "./content";
import { createMorph } from "./morph";

const FOLDER = `${import.meta.env.BASE_URL}credentials/`;
const REST = 4200; // long enough to read the title and recognise the certificate
const CHANGE = 2500;
const url = (index) => FOLDER + certificates[index][2];

export default function Certificates() {
  const canvas = useRef(null);
  const frame = useRef(null);
  const morph = useRef(null);
  const drawn = useRef(null);
  const hover = useRef(0);
  const [still] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [index, setIndex] = useState(0);
  const [settled, setSettled] = useState(null);
  const [seen, setSeen] = useState(false);
  const [entered, setEntered] = useState(false);
  const [held, setHeld] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [playing, setPlaying] = useState(!still);
  const resting = settled === index;
  const running = playing && seen && !held && resting;

  useEffect(() => {
    if (!still) morph.current = createMorph(canvas.current, frame.current);
    const watcher = new IntersectionObserver(
      ([entry]) => {
        setSeen(entry.isIntersecting);
        if (entry.isIntersecting) setEntered(true);
      },
      { threshold: 0.35 },
    );
    watcher.observe(frame.current);
    return () => {
      watcher.disconnect();
      morph.current?.stop();
      morph.current = null;
      clearTimeout(hover.current);
    };
  }, [still]);

  // The first certificate assembles out of nothing, the others out of the one before.
  useEffect(() => {
    if (!entered) return undefined;
    let live = true;
    const from = drawn.current === null ? null : url(drawn.current);
    const change = morph.current
      ? morph.current.play(from, url(index), CHANGE).catch(() => true)
      : Promise.resolve(true);
    change.then((finished) => {
      if (!live || !finished) return;
      drawn.current = index;
      setSettled(index);
      morph.current
        ?.preload(url((index + 1) % certificates.length))
        .catch(() => {});
    });
    return () => {
      live = false;
      drawn.current = index;
    };
  }, [index, entered]);

  useEffect(() => {
    if (!running) return undefined;
    const timer = setTimeout(
      () => setIndex((i) => (i + 1) % certificates.length),
      REST,
    );
    return () => clearTimeout(timer);
  }, [running, index]);

  const enter = (event) => {
    if (event.pointerType === "touch") return;
    setHeld(true);
    clearTimeout(hover.current);
    hover.current = setTimeout(() => setZoomed(true), 260);
  };
  const leave = () => {
    clearTimeout(hover.current);
    setHeld(false);
    setZoomed(false);
  };
  const [title, , , href] = certificates[index];

  return (
    <section id="credentials" className="section certificates">
      <header className="section-head">
        <h2>Degree and certificates</h2>
        <div className="item-head">
          <h3 className="item">Computer Science</h3>
          <p className="fine">
            Ho Chi Minh City University of Technology (HCMUT), VNU-HCM.
            Graduated November 2026.
          </p>
        </div>
      </header>
      <div className="cert-show">
        <div className="cert-frame" ref={frame}>
          <canvas ref={canvas} aria-hidden="true" />
          <a
            {...newTab}
            href={href}
            onPointerEnter={enter}
            onPointerLeave={leave}
            onFocus={() => setHeld(true)}
            onBlur={() => setHeld(false)}
          >
            <img
              className={resting ? "is-sharp" : undefined}
              src={url(index)}
              alt={`Certificate: ${title}`}
            />
          </a>
        </div>
        <div className="cert-side">
          <ol>
            {certificates.map(([name, issuer], i) => (
              <li key={name}>
                <button
                  type="button"
                  aria-current={i === index ? "true" : undefined}
                  onClick={() => setIndex(i)}
                >
                  <strong>{name}</strong>
                  <span>{issuer}</span>
                  {i === index && (
                    <i
                      key={`${index}-${running}`}
                      style={{
                        animationDuration: `${REST}ms`,
                        animationPlayState: running ? "running" : "paused",
                      }}
                    />
                  )}
                </button>
              </li>
            ))}
          </ol>
          <div className="cert-controls">
            <button type="button" onClick={() => setPlaying(!playing)}>
              {playing ? "Pause" : "Play"}
            </button>
            <p>
              <a {...newTab} href={CERTIFICATES}>
                All certificates
              </a>
            </p>
          </div>
        </div>
      </div>
      <div
        className={zoomed && resting ? "zoom is-open" : "zoom"}
        aria-hidden="true"
      >
        {entered && <img src={url(index)} alt="" />}
      </div>
    </section>
  );
}
