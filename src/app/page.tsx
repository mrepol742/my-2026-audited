import Image from "next/image";
import Link from "next/link";
import { CATEGORY_COLORS, CATEGORY_LABELS } from "@/components/ui";
import { YearWheel, type WheelMarker } from "@/components/year-wheel";
import { formatDate, github, records } from "@/lib/data";
import type { AuditRecord } from "@/lib/schema";

/** Month-only records share their month evenly. Year-only records have no honest place on the ring. */
function markers(): WheelMarker[] {
  return records.flatMap((r) => {
    const { value, precision } = r.date;
    if (precision === "year") return [];
    const start = Date.UTC(2026, 0, 1);
    const month = Number(value.slice(5, 7)) - 1;
    let time: number;
    if (precision === "day") time = Date.parse(value) + 43_200_000;
    else {
      const same = records.filter((o) => o.date.value === value);
      const from = Date.UTC(2026, month, 1);
      time =
        from +
        ((same.indexOf(r) + 1) / (same.length + 1)) *
          (Date.UTC(2026, month + 1, 1) - from);
    }
    return [
      {
        id: r.id,
        title: r.title,
        date: formatDate(r.date),
        at: (time - start) / (365 * 86_400_000),
      },
    ];
  });
}

const picture = (r: AuditRecord) =>
  r.visibility === "public"
    ? r.evidence.find((e) => e.kind === "screenshot")?.image
    : undefined;

export default function Home() {
  return (
    <>
      <section className="on-yellow mx-2 rounded-[2rem] bg-yellow text-black sm:mx-4">
        <div className="wrap grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:py-14">
          <div>
            <h1 className="text-[clamp(3.1rem,8.2vw,7rem)] leading-[0.98] font-extrabold">
              Qualified this year.
            </h1>
            <p className="mt-7 max-w-[36ch] text-xl leading-snug sm:text-2xl sm:leading-snug">
              I&apos;m Melvin Jones Repol, a software engineer. I oversee SOC 2
              compliance and AI automation at work, so I audited my own 2026.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/records"
                className="button !bg-black !text-white hover:!bg-cobalt"
              >
                See the {records.length} records
              </Link>
              <Link
                href="/ask"
                className="button !bg-white !text-black hover:!bg-cobalt hover:!text-white"
              >
                Ask the Auditor
              </Link>
            </div>
          </div>
          <YearWheel
            days={github.days}
            total={github.totalContributions}
            markers={markers()}
          />
        </div>
      </section>

      <section className="mt-20 sm:mt-28" aria-labelledby="year">
        <div className="wrap">
          <h2
            id="year"
            className="max-w-[16ch] text-4xl font-extrabold sm:text-6xl"
          >
            What I shipped, and what it cost.
          </h2>
        </div>
        <ul className="mt-10 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 pt-1 pb-6 sm:scroll-px-10 sm:gap-6 sm:px-10">
          {records.map((r) => {
            const image = picture(r);
            return (
              <li
                key={r.id}
                className={`relative flex min-h-[27rem] w-[82vw] max-w-[25rem] shrink-0 snap-start flex-col overflow-hidden rounded-3xl p-6 sm:p-8 ${CATEGORY_COLORS[r.category]}`}
              >
                <p className="flex justify-between font-semibold">
                  <span>{formatDate(r.date)}</span>
                  <span>{CATEGORY_LABELS[r.category]}</span>
                </p>
                <h3 className="mt-5 text-3xl font-bold">
                  <Link
                    href={`/records/${r.id}`}
                    className="outline-offset-[-10px] !outline-current after:absolute after:inset-0 hover:underline hover:decoration-4 hover:underline-offset-4"
                  >
                    {r.title}
                  </Link>
                </h3>
                {image ? (
                  <Image
                    src={image.src}
                    width={image.width}
                    height={image.height}
                    alt=""
                    sizes="480px"
                    className="mt-auto -mr-24 -mb-14 ml-0 w-[calc(100%+6rem)] max-w-none translate-y-6 rounded-xl"
                  />
                ) : (
                  <p className="mt-auto pt-8 text-lg">{r.claim}</p>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
