import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BASIS_LABELS,
  CATEGORY_COLORS,
  CATEGORY_LABELS,
  Statement,
} from "@/components/ui";
import { formatDate, getRecord, records } from "@/lib/data";
import type { Evidence } from "@/lib/schema";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => records.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const record = getRecord((await params).id);
  return record
    ? { title: `${record.id}: ${record.title}`, description: record.claim }
    : {};
}

export default async function RecordPage({ params }: Props) {
  const { id } = await params;
  const index = records.findIndex((r) => r.id === id);
  const record = records[index];
  if (!record) notFound();
  const previous = records[index - 1];
  const next = records[index + 1];

  return (
    <article>
      <header
        className={`mx-2 rounded-[2rem] sm:mx-4 ${CATEGORY_COLORS[record.category]}`}
      >
        <div className="wrap pt-8 pb-10 sm:pt-12 sm:pb-16">
          <p className="flex flex-wrap gap-x-6 text-lg font-semibold">
            <span>{formatDate(record.date)}</span>
            <span>{CATEGORY_LABELS[record.category]}</span>
            <span>{record.id}</span>
          </p>
          <h1 className="mt-10 max-w-[18ch] text-[clamp(2.4rem,7vw,5.5rem)] font-extrabold sm:mt-20">
            {record.title}
          </h1>
        </div>
      </header>

      <div className="wrap">
        <section className="grid gap-x-12 gap-y-4 py-12 sm:py-20 lg:grid-cols-[14rem_1fr]">
          <h2 className="text-2xl font-bold">The claim</h2>
          <div>
            <div className="max-w-[40ch] text-2xl leading-snug font-medium sm:text-3xl sm:leading-snug">
              <Statement>{record.claim}</Statement>
            </div>
            <p className="mt-6 text-ink-soft">
              {BASIS_LABELS[record.basis]} {record.date.note}
            </p>
          </div>
        </section>

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-3xl bg-coral p-6 text-lg text-black sm:p-10">
            <h2 className="mb-5 text-3xl font-bold">What went wrong</h2>
            <Statement>{record.exception}</Statement>
          </section>
          <section className="rounded-3xl bg-sheet p-6 text-lg sm:p-10">
            <h2 className="mb-5 text-3xl font-bold">What I learned</h2>
            <Statement>{record.managementResponse}</Statement>
          </section>
        </div>

        {record.visibility === "public" ? (
          <section className="grid gap-x-12 gap-y-6 pt-16 sm:pt-24 lg:grid-cols-[14rem_1fr]">
            <h2 className="text-2xl font-bold">The evidence</h2>
            <EvidenceList items={record.evidence} />
          </section>
        ) : (
          <section className="pt-16">
            <h2 className="text-2xl font-bold">How it works, redacted</h2>
            <p className="mt-3 mb-6 max-w-[65ch] text-ink-soft">
              {record.fakeDataNotice}
            </p>
            <ol className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {record.flow.map((step, i) => (
                <li key={step} className="flex items-center gap-3">
                  <span className="rounded-2xl bg-sheet px-5 py-3 font-semibold">
                    {step}
                  </span>
                  {i < record.flow.length - 1 && <span aria-hidden>→</span>}
                </li>
              ))}
            </ol>
          </section>
        )}

        <nav
          aria-label="More records"
          className="mt-20 grid gap-4 sm:grid-cols-2"
        >
          {previous ? (
            <Neighbour label="Previous" record={previous} />
          ) : (
            <span className="hidden sm:block" />
          )}
          {next && <Neighbour label="Next" record={next} />}
        </nav>
      </div>
    </article>
  );
}

function Neighbour({
  label,
  record,
}: {
  label: string;
  record: (typeof records)[number];
}) {
  return (
    <Link
      href={`/records/${record.id}`}
      className={`rounded-3xl p-6 hover:underline hover:decoration-2 hover:underline-offset-4 sm:p-8 ${CATEGORY_COLORS[record.category]}`}
    >
      <span className="font-semibold">{label}</span>
      <span className="mt-2 block font-display text-2xl leading-tight font-bold tracking-tight">
        {record.title}
      </span>
    </Link>
  );
}

function EvidenceList({ items }: { items: Evidence[] }) {
  const checked = new Intl.DateTimeFormat("en", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(items[0].checkedOn));
  return (
    <div>
      {items
        .filter((i) => i.kind === "screenshot")
        .map((item) => (
          <figure key={item.image.src} className="mb-8">
            <Image
              {...item.image}
              alt={item.image.alt}
              sizes="(min-width: 1024px) 1000px, 100vw"
              className="h-auto w-full rounded-2xl"
            />
            <figcaption className="mt-3 text-ink-soft">{item.label}</figcaption>
          </figure>
        ))}
      <ul className="grid gap-2">
        {items
          .filter((i) => i.kind !== "screenshot")
          .map((item) => (
            <li key={item.url}>
              <a
                href={item.url}
                className="flex min-h-14 items-center justify-between gap-4 rounded-2xl bg-sheet px-5 py-3 font-semibold hover:bg-cobalt hover:text-white"
              >
                <span>{item.label}</span>
                <span className="shrink-0 font-normal">
                  {item.kind === "commit" ? "Commit" : "Link"}
                </span>
              </a>
            </li>
          ))}
      </ul>
      <p className="mt-4 text-ink-soft">I checked these on {checked}.</p>
    </div>
  );
}
