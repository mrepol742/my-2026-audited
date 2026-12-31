"use client";

import Link from "next/link";
import { useState } from "react";

export type WheelMarker = {
  id: string;
  title: string;
  date: string;
  /** Position in the year, 0 to 1. */ at: number;
};

const C = 300;
const INNER = 158;
const LONGEST = 88;
const point = (at: number, r: number) => {
  const angle = at * 2 * Math.PI - Math.PI / 2;
  return [C + r * Math.cos(angle), C + r * Math.sin(angle)].map((v) =>
    v.toFixed(1),
  ) as [string, string];
};
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** Every spoke is one day of real GitHub activity, on a square root scale so one huge day does not flatten the rest. Every numbered marker opens a record. */
export function YearWheel({
  days,
  total,
  markers,
}: {
  days: number[];
  total: number;
  markers: WheelMarker[];
}) {
  const [active, setActive] = useState<WheelMarker | null>(null);
  const max = Math.max(...days);
  const spokes = days
    .map((count, i) => {
      const at = (i + 0.5) / days.length;
      return `M${point(at, INNER).join(" ")}L${point(at, INNER + 2 + Math.sqrt(count / max) * LONGEST).join(" ")}`;
    })
    .join("");

  return (
    <figure className="mx-auto w-full max-w-[38rem]">
      <div className="relative -mx-3 aspect-square sm:mx-0">
        <svg
          viewBox="0 0 600 600"
          className="size-full"
          role="group"
          aria-label={`My 2026 as a ring. Each spoke is one day, ${total.toLocaleString("en")} GitHub contributions in all. The numbered markers open records.`}
        >
          <defs>
            <mask
              id="sweep"
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width="600"
              height="600"
            >
              <circle
                className="wheel-sweep"
                cx={C}
                cy={C}
                r={INNER + 46}
                fill="none"
                stroke="#fff"
                strokeWidth="110"
                pathLength={1}
                transform={`rotate(-90 ${C} ${C})`}
              />
            </mask>
          </defs>
          <path
            d={spokes}
            mask="url(#sweep)"
            stroke="var(--black)"
            strokeWidth="2.6"
            aria-hidden
          />
          {MONTHS.map((m, i) => {
            const [x, y] = point((i + 0.5) / 12, INNER - 20);
            return (
              <text
                key={m}
                x={x}
                y={y}
                aria-hidden
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="18"
                fontWeight="600"
                fill="var(--black)"
              >
                {m}
              </text>
            );
          })}
          {markers.map((m) => {
            const [x, y] = point(m.at, INNER + LONGEST + 26);
            const on = active?.id === m.id;
            return (
              <Link
                key={m.id}
                href={`/records/${m.id}`}
                aria-label={`${m.date}: ${m.title}`}
                className="wheel-marker"
                style={{ animationDelay: `${(m.at * 1.6).toFixed(2)}s` }}
                onPointerEnter={() => setActive(m)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(m)}
                onBlur={() => setActive(null)}
              >
                <circle cx={x} cy={y} r="24" fill="transparent" />
                <circle
                  cx={x}
                  cy={y}
                  r="22"
                  fill={on ? "var(--black)" : "var(--cobalt)"}
                />
                <text
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="20"
                  fontWeight="700"
                  fill="#fff"
                  aria-hidden
                >
                  {Number(m.id.slice(2))}
                </text>
              </Link>
            );
          })}
        </svg>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 grid place-items-center text-center"
        >
          {active ? (
            <div className="w-[36%]">
              <p className="text-sm font-semibold sm:text-base">
                {active.date}
              </p>
              <p className="mt-1 font-display text-sm leading-tight font-bold sm:text-lg">
                {active.title}
              </p>
            </div>
          ) : (
            <p className="font-display text-[clamp(2.4rem,11vw,4.6rem)] leading-none font-extrabold tracking-[-0.06em]">
              2026
            </p>
          )}
        </div>
      </div>
      <figcaption className="mt-3 text-center">
        Longer spokes are busier days on GitHub. Numbers open the records.
      </figcaption>
    </figure>
  );
}
