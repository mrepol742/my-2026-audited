import type { Metadata } from "next";
import { AskForm } from "@/components/ask-form";
import { Cite, PageTitle } from "@/components/ui";
import { MAX_QUESTION_LENGTH } from "@/lib/auditor";
import {
  background,
  citationTarget,
  preparedAnswers,
  records,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Ask the Auditor",
  description:
    "Ask about my 2026. Answers come only from the records, with quotes to prove it.",
};

export default function AskPage() {
  const targets = Object.fromEntries(
    [...records, ...background].map(({ id }) => [id, citationTarget(id)!]),
  );
 
  return (
    <div className="wrap">
      <PageTitle intro="Gemini answers from the records on this site and nothing else. If there is no evidence, it says so.">
        Ask the Auditor
      </PageTitle>
      <div className="grid items-start gap-4 lg:grid-cols-[1.25fr_1fr]">
        <AskForm maxLength={MAX_QUESTION_LENGTH} targets={targets} />
        <section className="rounded-3xl bg-sheet p-6 sm:p-10">
          <h2 className="text-2xl font-bold sm:text-3xl">Prepared answers</h2>
          <p className="mt-3 mb-5 text-ink-soft">
            Written in advance, so they work even when Gemini doesn&apos;t.
          </p>
          {preparedAnswers.map((item) => (
            <details key={item.question} className="group">
              <summary className="flex min-h-13 list-none items-center justify-between gap-4 py-2 text-lg font-semibold hover:text-accent [&::-webkit-details-marker]:hidden">
                {item.question}
                <span
                  aria-hidden
                  className="text-2xl leading-none group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <div className="pb-6">
                <p>{item.answer}</p>
                <p className="mt-2 flex flex-wrap gap-x-4">
                  Evidence:{" "}
                  {item.citations.map((id) => (
                    <Cite key={id} id={id} />
                  ))}
                </p>
              </div>
            </details>
          ))}
        </section>
      </div>
    </div>
  );
}
