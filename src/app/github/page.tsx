import type { Metadata } from "next";
import { MonthChart } from "@/components/month-chart";
import { PageTitle } from "@/components/ui";
import { github } from "@/lib/data";

export const metadata: Metadata = {
  title: "GitHub in 2026",
  description: "A saved snapshot of my GitHub activity in 2026.",
};

const day = (iso: string, year = false) =>
  new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    ...(year && { year: "numeric" }),
    timeZone: "UTC",
  }).format(new Date(iso));

export default function GithubPage() {
  const n = (v: number) => v.toLocaleString("en");
  
  return (
    <div className="wrap">
      <PageTitle
        intro={`GitHub counts ${n(github.totalContributions)} contributions from me in 2026, on ${n(github.activeDays)} different days. The busiest was ${day(github.busiestDay.date)}, with ${n(github.busiestDay.count)}.`}
      >
        GitHub in 2026
      </PageTitle>

      <section className="rounded-3xl bg-sheet p-5 sm:p-10">
        <h2 className="mb-10 text-3xl font-bold sm:text-4xl">
          Contributions per month
        </h2>
        <MonthChart months={github.months} />
        <details className="mt-5">
          <summary className="flex min-h-11 items-center font-semibold underline underline-offset-4">
            Show the numbers as a table
          </summary>
          <table className="mt-2 w-full max-w-sm text-left tabular-nums">
            <thead>
              <tr className="">
                <th scope="col" className="py-2">
                  Month
                </th>
                <th scope="col" className="text-right">
                  Contributions
                </th>
              </tr>
            </thead>
            <tbody>
              {github.months.map((m) => (
                <tr key={m.month}>
                  <th scope="row" className="py-1.5 font-normal">
                    {new Intl.DateTimeFormat("en", {
                      month: "long",
                      timeZone: "UTC",
                    }).format(new Date(`${m.month}-01`))}
                  </th>
                  <td className="text-right">{n(m.count)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
        <p className="mt-4 max-w-[65ch] text-ink-soft">
          Saved on {day(github.fetchedAt, true)} (UTC) from the public profile
          of{" "}
          <a className="link" href={`https://github.com/${github.user}`}>
            {github.user}
          </a>
          . The total may include anonymous counts from private work. A
          contribution is a commit, issue, pull request or review, so it
          measures activity, not value. I opened {n(github.publicPullRequests)}{" "}
          public pull requests, many of them in my own repositories.
        </p>
      </section>

      <section className="mt-20">
        <h2 className="mb-10 max-w-[20ch] text-3xl font-bold sm:text-5xl">
          {github.reposCreated.length} public repositories I created on my
          account in 2026
        </h2>
        <ul className="grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {github.reposCreated.map((r) => (
            <li key={r.name}>
              <div>
                <a
                  href={r.url}
                  className="link font-display text-lg font-bold break-words"
                >
                  {r.name}
                </a>
                <p className="mt-1 text-ink-soft">
                  {day(r.createdAt)}
                  {r.language && `, ${r.language}`}
                </p>
                {r.description && <p className="mt-2">{r.description}</p>}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
