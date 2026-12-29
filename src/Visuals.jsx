import { useState } from "react";
import { days, roc } from "./charts";

const ICONS = `${import.meta.env.BASE_URL}tech-icons/`;

function Catalog() {
  return (
    <div className="catalog">
      <ul aria-label="Supported databases">
        {[
          ["PostgreSQL", "postgresql.svg"],
          ["Oracle", "oracle.svg"],
          ["MySQL", "mysql.svg"],
          ["SQL Server", "sqlserver.svg"],
        ].map(([name, icon]) => (
          <li key={name}>
            <img
              src={ICONS + icon}
              alt={name}
              width="56"
              height="56"
              loading="lazy"
            />
          </li>
        ))}
      </ul>
      <svg viewBox="0 0 100 400" preserveAspectRatio="none" aria-hidden="true">
        {[50, 150, 250, 350].map((y) => (
          <path key={y} d={`M0 ${y}C60 ${y} 40 200 100 200`} />
        ))}
      </svg>
      <ol aria-label="What the server describes">
        {["Schemas", "Tables", "Columns", "Keys", "Relationships"].map(
          (name) => (
            <li key={name}>{name}</li>
          ),
        )}
      </ol>
    </div>
  );
}

const parts = {
  train: "Training",
  validation: "Validation",
  test: "Test",
};
const DAY = 86400000;
const first = Date.parse(days[0].start);
const bars = days.flatMap(({ part, start, counts }) =>
  counts.map((count, i) => ({
    part,
    count,
    day: (Date.parse(start) - first) / DAY + i,
  })),
);
const lastDay = bars[bars.length - 1].day + 1;
const tallest = Math.max(...bars.map((b) => b.count));
const dateOf = (day) =>
  new Date(first + day * DAY).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

function Timeline() {
  const [day, setDay] = useState(null);
  const picked = bars.find((b) => b.day === day);
  const step = 800 / lastDay;
  const onMove = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    setDay(Math.floor(((event.clientX - box.left) / box.width) * lastDay));
  };
  return (
    <figure className="chart">
      <svg
        viewBox="0 0 800 330"
        role="img"
        aria-label="Synthetic transactions per day in 2025. Training covers 1 January to 11 April, validation 19 April to 17 May, test 25 May to 29 June, with seven days left out between them."
        onPointerMove={onMove}
        onPointerLeave={() => setDay(null)}
      >
        {bars.map((b) => {
          const h = (b.count / tallest) * 250;
          return (
            <rect
              key={b.day}
              className={`bar bar-${b.part}${b.day === day ? " is-picked" : ""}`}
              x={b.day * step + 0.6}
              y={290 - h}
              width={step - 1.2}
              height={h}
            />
          );
        })}
        {days.map(({ part, start }) => (
          <text
            key={part}
            x={((Date.parse(start) - first) / DAY) * step}
            y="320"
          >
            {parts[part]}
          </text>
        ))}
      </svg>
      <figcaption>
        {picked
          ? `${dateOf(day)}: ${picked.count} transactions, ${parts[picked.part].toLowerCase()}`
          : day !== null
            ? `${dateOf(day)}: left out, so labels have time to arrive`
            : "Transactions per day. Seven days are left out between the parts, because labels arrive late."}
      </figcaption>
    </figure>
  );
}

const X = (v) => 46 + v * 740;
const Y = (v) => 14 + (1 - v) * 372;
const at = (points, x) => {
  const i = points.findIndex((p) => p[0] >= x);
  if (i <= 0) return points[0][1];
  const [a, b] = [points[i - 1], points[i]];
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1);
};

function Roc() {
  const [x, setX] = useState(null);
  const onMove = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    const value = (((event.clientX - box.left) / box.width) * 800 - 46) / 740;
    setX(value >= 0 && value <= 1 ? value : null);
  };
  const percent = (v) => `${Math.round(v * 100)}%`;
  return (
    <figure className="chart">
      <svg
        viewBox="0 0 800 420"
        role="img"
        aria-label="ROC curves on 16,249 test rows. LightGBM has an area under the curve of 0.9276, the PyTorch network 0.9103."
        onPointerMove={onMove}
        onPointerLeave={() => setX(null)}
      >
        {[0, 0.5, 1].map((v) => (
          <g key={v}>
            <path className="grid" d={`M${X(0)} ${Y(v)}H${X(1)}`} />
            <text x="36" y={Y(v) + 5} textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        <path className="grid" d={`M${X(0)} ${Y(0)}L${X(1)} ${Y(1)}`} />
        {roc
          .slice()
          .reverse()
          .map(({ name, points }) => (
            <path
              key={name}
              className={`line line-${name === "LightGBM" ? "a" : "b"}`}
              d={`M${points.map(([a, b]) => `${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join("L")}`}
            />
          ))}
        <circle className="dot-a" cx="430" cy="230" r="7" />
        <text className="name" x="448" y="237">
          LightGBM {roc[0].auc}
        </text>
        <circle className="dot-b" cx="430" cy="266" r="7" />
        <text className="name" x="448" y="273">
          PyTorch MLP {roc[1].auc}
        </text>
        {x !== null && (
          <>
            <path className="cross" d={`M${X(x)} ${Y(0)}V${Y(1)}`} />
            <circle
              className="dot-a"
              cx={X(x)}
              cy={Y(at(roc[0].points, x))}
              r="6"
            />
            <circle
              className="dot-b"
              cx={X(x)}
              cy={Y(at(roc[1].points, x))}
              r="6"
            />
          </>
        )}
        <text x={X(1)} y="412" textAnchor="end">
          False positive rate
        </text>
      </svg>
      <figcaption>
        {x === null
          ? "ROC curves from the recorded predictions, with the area under each curve."
          : `At ${percent(x)} false positives, LightGBM finds ${percent(at(roc[0].points, x))} of the positives and the MLP ${percent(at(roc[1].points, x))}.`}
      </figcaption>
    </figure>
  );
}

const visuals = { catalog: Catalog, timeline: Timeline, roc: Roc };

export default function Visual({ name }) {
  const Chosen = visuals[name];
  return <Chosen />;
}
