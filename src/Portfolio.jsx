import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Certificates from "./Certificates";
import Contact from "./Contact";
import {
  newTab,
  STOCK,
  earlier,
  jobs,
  projects,
  results,
  stack,
  story,
} from "./content";
import { startGlide } from "./glide";
import { startScene } from "./scene";
import Visual from "./Visuals";

const BASE = import.meta.env.BASE_URL;
const CV = `${BASE}Nguyen-Viet-Anh-CV.pdf`;
const ICONS = `${BASE}tech-icons/`;

function useTheme() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.dataset.theme === "light" ? "light" : "dark",
  );
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "light" ? "#eef3f6" : "#06090c");
    try {
      window.localStorage.setItem("nva-theme", theme);
    } catch {
      // The choice still applies to this visit when storage is unavailable.
    }
  }, [theme]);
  const change = () => {
    const root = document.documentElement;
    const next = () =>
      flushSync(() => setTheme(theme === "light" ? "dark" : "light"));
    if (
      !document.startViewTransition ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return next();
    // The page fades as one picture, so its own colour transitions wait.
    root.classList.add("is-fading");
    return document
      .startViewTransition(next)
      .finished.finally(() => root.classList.remove("is-fading"));
  };
  return [theme, change];
}

function Header() {
  const [theme, toggle] = useTheme();
  return (
    <header className="header">
      <a className="brand" href="#top">
        Nguyen Viet Anh
      </a>
      <nav aria-label="Sections">
        <a href="#stack">Tools</a>
        <a href="#work">Work</a>
        <a href="#projects">Projects</a>
        <a href="#credentials">Certificates</a>
        <a href="#contact">Contact</a>
      </nav>
      <button type="button" onClick={toggle}>
        {theme === "light" ? "Dark" : "Light"} mode
      </button>
    </header>
  );
}

function Stage() {
  const canvas = useRef(null);
  const content = useRef(null);
  const [drawn, setDrawn] = useState(true);
  useEffect(() => {
    const stop = startScene(canvas.current, [
      ...content.current.querySelectorAll("[data-view]"),
    ]);
    if (!stop) setDrawn(false);
    return () => stop?.();
  }, []);
  return (
    <div className={drawn ? "stage" : "stage stage-plain"} id="top">
      <div className="stage-canvas" aria-hidden="true">
        <canvas ref={canvas} />
      </div>
      <div className="stage-content" ref={content}>
        <section className="hero" data-view>
          <h1>
            I build data <span>warehouses.</span>
          </h1>
          <p>
            Nguyen Viet Anh, Data Engineer in Ho Chi Minh City. Oracle, PL/SQL
            and ODI at OSAS; Kafka, PySpark, Airflow and dbt in my own projects.
          </p>
          <div className="actions">
            <a {...newTab} className="button" href={CV}>
              Download CV
            </a>
            <a className="button button-line" href="#stock-pipeline">
              Follow a trade into the warehouse
            </a>
          </div>
        </section>
        <section
          id="stock-pipeline"
          className="story"
          aria-label="How my stock data pipeline works"
        >
          <p className="story-name">
            <strong className="item">Vietnam Stock Data Pipeline</strong>
          </p>
          {story.map(({ title, text }, i) => (
            <article key={title} data-view>
              <h2>{title}</h2>
              <p>{text}</p>
              {i === story.length - 1 && (
                <>
                  <p className="links">
                    <a {...newTab} href={STOCK}>
                      Source code
                    </a>
                    <a
                      {...newTab}
                      href={`${STOCK}/blob/main/DOCS/SYSTEM_DESIGN.md`}
                    >
                      System design
                    </a>
                    <a {...newTab} href={`${STOCK}/actions`}>
                      Test runs
                    </a>
                  </p>
                  <p className="fine">
                    Big Data coursework by a team of three, where I wrote all
                    the code. I extended it in 2026. It runs in CI on sample
                    data with a Snowflake emulator, not on live market data. The
                    scene behind this text is an illustration.
                  </p>
                </>
              )}
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}

function Work() {
  return (
    <section id="work" className="section">
      <span id="experience" />
      <header className="section-head">
        <h2>Work</h2>
        <p>
          Data Engineer at OSAS since June 2025. Client work is confidential, so
          this covers the domain, tools and methods only.
        </p>
      </header>
      {jobs.map(({ title, text, tools, icons, diagram }) => (
        <article key={title} className="row">
          <div className="item-head">
            <h3 className="item">{title}</h3>
            <p className="fine">{tools}</p>
          </div>
          <div>
            <p>{text}</p>
            <ul className="mini-logos" aria-hidden="true">
              {icons.map((icon) => (
                <li key={icon}>
                  <img
                    src={ICONS + icon}
                    alt=""
                    width="36"
                    height="36"
                    loading="lazy"
                  />
                </li>
              ))}
            </ul>
          </div>
          {diagram && (
            <figure id="dwh-architecture" className="diagram">
              {[
                ["on-dark", "insurance-dwh-flow-dark.svg"],
                ["on-light", "insurance-dwh-flow.svg"],
              ].map(([name, file]) => (
                <a {...newTab} key={file} className={name} href={BASE + file}>
                  <img
                    src={BASE + file}
                    alt="Load path of the insurance warehouse: source systems, operational store, ODI extract and transform steps, staging tables, a package, then warehouse and error tables"
                    width="1692"
                    height="636"
                    loading="lazy"
                  />
                </a>
              ))}
              <figcaption>
                The path of a load, from source systems to warehouse and error
                tables.
              </figcaption>
            </figure>
          )}
        </article>
      ))}
    </section>
  );
}

function Projects() {
  return (
    <section id="projects" className="section">
      <header className="section-head">
        <h2>Projects</h2>
      </header>
      <article className="row">
        <div className="item-head">
          <h3 className="item">HealthMate</h3>
          <p className="fine">Graduation thesis, team of three</p>
        </div>
        <div>
          <p>
            A health app for smartwatches. I designed the Flutter app and helped
            evaluate its models.
          </p>
          <p className="links">
            <a {...newTab} href="https://github.com/Brookvita3/HealthMate">
              Backend and OCR
            </a>
            <a {...newTab} href="https://github.com/Btbach25/HealthMate_FE">
              Flutter app
            </a>
          </p>
        </div>
      </article>
      <dl className="results">
        {results.map(({ value, share, label, note }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <strong>{value}</strong>
              <i aria-hidden="true">
                <b style={{ width: `${share}%` }} />
              </i>
              <span>{note}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="fine results-note">
        The stress model was given each person&apos;s full recording to
        normalize their signals. Calibrating on resting data only, as a live app
        would, is still untested.
      </p>
      {projects.map(({ title, kind, text, links, visual }, i) => (
        <article
          key={title}
          className={i % 2 ? "feature is-flipped" : "feature"}
        >
          <Visual name={visual} />
          <div>
            <div className="item-head">
              <h3 className="item">{title}</h3>
              <p className="fine">{kind}</p>
            </div>
            <p>{text}</p>
            {links && (
              <p className="links">
                {links.map(([name, href]) => (
                  <a {...newTab} key={href} href={href}>
                    {name}
                  </a>
                ))}
              </p>
            )}
          </div>
        </article>
      ))}
      <p className="links earlier">
        <span>Earlier coursework:</span>
        {earlier.map(([title, href]) => (
          <a {...newTab} key={href} href={href}>
            {title}
          </a>
        ))}
      </p>
    </section>
  );
}

const filters = [
  ["all", "Everything"],
  ["work", "Used at work"],
  ["projects", "Used in projects"],
];

function Tools() {
  const [filter, setFilter] = useState("all");
  const matches = (where) =>
    filter === "all" || where === "both" || where === filter;
  const glow = useRef(null);
  const light = (event) => {
    if (event.pointerType === "touch") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left - box.width * 0.7;
    const y = event.clientY - box.top - box.height * 0.3;
    glow.current.style.transform = `translate(${x}px, ${y}px)`;
  };
  return (
    <section id="stack" className="section wall" onPointerMove={light}>
      <div className="wall-light" aria-hidden="true">
        <i ref={glow} />
      </div>
      <header className="section-head">
        <h2>Tools</h2>
        <p>In the order data meets them.</p>
        <div className="filters" role="group" aria-label="Show tools">
          {filters.map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </header>
      {stack.map(({ stage, tools }) => (
        <div key={stage} className="wall-row">
          <h3 className="item">{stage}</h3>
          <ul>
            {tools.map(([name, role, icon, where, dark]) => (
              <li
                key={name}
                className={matches(where) ? "tile" : "tile is-off"}
              >
                <span className={dark ? "plate plate-dark" : "plate"}>
                  <img
                    src={ICONS + icon}
                    alt=""
                    width="96"
                    height="96"
                    loading="lazy"
                  />
                </span>
                <strong>{name}</strong>
                <span>{role}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

export default function Portfolio() {
  useEffect(startGlide, []);
  return (
    <>
      <a className="skip" href="#work">
        Skip to work
      </a>
      <Header />
      <main>
        <Stage />
        <Tools />
        <Work />
        <Projects />
        <Certificates />
      </main>
      <Contact />
    </>
  );
}
