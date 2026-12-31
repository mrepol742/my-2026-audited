"use client";

import { useState } from "react";

type Month = { month: string; count: number };
const name = (m: string, style: "short" | "long" | "narrow") =>
  new Intl.DateTimeFormat("en", { month: style, timeZone: "UTC" }).format(new Date(`${m}-01T00:00:00Z`));

/** One series, so one colour and no legend. The table under it carries every value. */
export function MonthChart({ months }: { months: Month[] }) {
  const [active, setActive] = useState<number | null>(null);
  const peak = Math.max(...months.map((m) => m.count));
  const peakIndex = months.findIndex((m) => m.count === peak);
  const step = [50, 100, 200, 250, 500, 1000].find((s) => peak / s <= 4) ?? 2000;
  const top = Math.ceil(peak / step) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  return (
    <figure>
      <div className="relative ml-11 h-64" onPointerLeave={() => setActive(null)}>
        {ticks.map((t) => (
          <div key={t} aria-hidden className={`absolute inset-x-0 border-t ${t === 0 ? "border-ink-soft" : "border-ink/10"}`} style={{ bottom: `${(t / top) * 100}%` }}>
            <span className="absolute -left-11 w-9 -translate-y-1/2 text-right text-xs tabular-nums text-ink-soft">{t.toLocaleString("en")}</span>
          </div>
        ))}
        <ul className="absolute inset-0 flex" aria-label="Contributions per month">
          {months.map((m, i) => (
            <li
              key={m.month}
              className="relative flex flex-1 items-end justify-center"
              onPointerEnter={() => setActive(i)}
              onPointerDown={() => setActive(i)}
              aria-label={`${name(m.month, "long")}: ${m.count}`}
            >
              <div
                className={`w-[calc(100%-4px)] max-w-6 rounded-t bg-accent ${active !== null && active !== i ? "opacity-50" : ""}`}
                style={{ height: `${(m.count / top) * 100}%` }}
              />
              {(active === i || (active === null && i === peakIndex)) && (
                <span aria-hidden className="pointer-events-none absolute z-10 mb-1 rounded-full bg-ink px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-page tabular-nums" style={{ bottom: `${(m.count / top) * 100}%` }}>
                  {name(m.month, "short")} {m.count}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
      <div aria-hidden className="mt-2 ml-11 flex text-xs text-ink-soft">
        {months.map((m) => (
          <span key={m.month} className="flex-1 text-center">
            <span className="sm:hidden">{name(m.month, "narrow")}</span>
            <span className="hidden sm:inline">{name(m.month, "short")}</span>
          </span>
        ))}
      </div>
    </figure>
  );
}
