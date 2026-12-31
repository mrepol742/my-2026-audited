import type { Metadata } from "next";
import Image from "next/image";
import { Cite, PageTitle } from "@/components/ui";
import { background, formatDate, records } from "@/lib/data";

export const metadata: Metadata = {
  title: "The Webvium story",
  description:
    "From a browser written on a phone in 2018 to a fresh start on Google Play in 2026.",
};

export default function WebviumPage() {
  const story = records.filter((r) => r.category === "webvium");

  return (
    <>
      <div className="wrap">
        <PageTitle intro="Webvium started on a phone in 2018 and first reached Google Play in 2021. In 2026 it had to get there again.">
          The Webvium story
        </PageTitle>
        <Image
          src="/evidence/webvium-browser.webp"
          width={1200}
          height={588}
          priority
          sizes="(min-width: 1344px) 1264px, 100vw"
          alt="Webvium Browser page reading A whole browser in 600 KB, with two phone screenshots"
          className="h-auto w-full rounded-3xl"
        />
      </div>

      <section className="wrap mt-20">
        <h2 className="text-4xl font-extrabold sm:text-5xl">Before 2026</h2>
        <p className="mt-4 mb-10 max-w-[60ch] text-lg text-ink-soft">
          These years are background. They are not part of the 2026 audit.
        </p>
        <ol className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {background.map((b) => (
            <li
              key={b.id}
              id={b.id}
              className="rounded-2xl target:outline-4 target:outline-offset-8 target:outline-accent"
            >
              <p className="font-display text-6xl font-extrabold tracking-[-0.05em] text-accent">
                {b.year}
              </p>
              <h3 className="mt-3 text-xl font-bold">{b.title}</h3>
              <p className="mt-2">
                {b.text}{" "}
                <a
                  href={b.url}
                  className="link"
                  aria-label={`Source for ${b.year}: ${b.title}`}
                >
                  Source
                </a>
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-2 mt-24 rounded-[2rem] bg-cobalt text-white sm:mx-4">
        <div className="wrap py-12 sm:py-20">
          <h2 className="text-4xl font-extrabold sm:text-6xl">
            2026: starting over
          </h2>
          <ol className="mt-12 grid gap-14">
            {story.map((r) => (
              <li
                key={r.id}
                className="grid gap-x-10 gap-y-3 lg:grid-cols-[14rem_1fr]"
              >
                <p className="font-display text-4xl font-extrabold tracking-tight">
                  {formatDate(r.date, true)}
                </p>
                <div>
                  <h3 className="text-2xl font-bold sm:text-3xl">{r.title}</h3>
                  <div className="mt-4 grid gap-6 text-lg md:grid-cols-2">
                    <p>{r.claim}</p>
                    <p>
                      <strong>What went wrong:</strong> {r.exception}
                    </p>
                  </div>
                  <p className="mt-4 [&_.link]:text-white">
                    Evidence: <Cite id={r.id} />
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
