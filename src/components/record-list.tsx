"use client";

import Link from "next/link";
import { useState } from "react";
import type { Category } from "@/lib/schema";

export type RecordRow = {
  id: string;
  title: string;
  claim: string;
  date: string;
  category: Category;
  categoryLabel: string;
  color: string;
  redacted: boolean;
};

export function RecordList({
  rows,
  categories,
}: {
  rows: RecordRow[];
  categories: { value: Category; label: string }[];
}) {
  const [filter, setFilter] = useState<Category | "all">("all");
  const shown = rows.filter((r) => filter === "all" || r.category === filter);

  return (
    <>
      <div
        role="group"
        aria-label="Filter records by category"
        className="flex flex-wrap gap-2"
      >
        {[{ value: "all" as const, label: "All" }, ...categories].map(
          ({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className="min-h-11 rounded-full bg-sheet px-5 font-semibold hover:bg-mist hover:text-black aria-pressed:bg-ink aria-pressed:text-page"
            >
              {label}
            </button>
          ),
        )}
      </div>
      
      <p aria-live="polite" className="mt-4 mb-6 text-ink-soft">
        Showing {shown.length} of {rows.length} records
      </p>
      
      <ol className="grid gap-3">
        {shown.map((r) => (
          <li
            key={r.id}
            className="group relative grid overflow-hidden rounded-3xl bg-sheet md:grid-cols-[15rem_1fr]"
          >
            <div
              className={`flex items-baseline justify-between gap-4 px-6 py-4 md:flex-col md:p-8 ${r.color}`}
            >
              <p className="font-display text-2xl font-extrabold tracking-tight md:text-5xl">
                {r.date}
              </p>
              <p className="font-semibold">
                {r.categoryLabel}
                {r.redacted && ", redacted"}
              </p>
            </div>
            <div className="p-6 md:p-8">
              <h2 className="text-2xl font-bold md:text-4xl">
                <Link
                  href={`/records/${r.id}`}
                  className="outline-offset-[-6px] after:absolute after:inset-0 group-hover:underline group-hover:decoration-4 group-hover:underline-offset-4"
                >
                  {r.title}
                </Link>
              </h2>
              <p className="mt-4 max-w-[62ch] text-lg text-ink-soft">
                {r.claim}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
