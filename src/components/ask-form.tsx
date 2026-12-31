"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { AuditorReply } from "@/lib/auditor";

const UNAVAILABLE = {
  off: "Live answers are switched off right now.",
  busy: "Gemini did not answer. It may be busy or over its quota.",
  region: "Live answers are not offered in your region, because Google limits free Gemini use there.",
  limit: "The question limit has been reached. Wait a minute, or come back tomorrow if it continues.",
};
type Result = { question: string; reply: AuditorReply | { status: "invalid" } };

export function AskForm({ maxLength, targets }: { maxLength: number; targets: Record<string, { href: string; title: string }> }) {
  const [question, setQuestion] = useState("");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const inFlight = useRef(false);

  async function ask(event: React.FormEvent) {
    event.preventDefault();
    const asked = question.trim();
    if (inFlight.current || asked.length < 3) return;
    inFlight.current = true;
    setPending(true);
    setResult(null);
    let reply: Result["reply"] = { status: "unavailable", reason: "busy" };
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: asked }),
        signal: AbortSignal.timeout(28_000),
      });
      const body = await res.json();
      if (body && typeof body.status === "string") reply = body;
    } catch {
      // Keep the "busy" message: the prepared answers below still work.
    }
    setResult({ question: asked, reply });
    setPending(false);
    inFlight.current = false;
  }

  return (
    <div className="on-yellow rounded-3xl bg-yellow p-6 text-black sm:p-10">
      <form onSubmit={ask}>
        <label htmlFor="question" className="mb-4 block font-display text-2xl font-bold tracking-tight sm:text-3xl">Your question</label>
        <textarea
          id="question" name="question" rows={3} required minLength={3} maxLength={maxLength} value={question}
          onChange={(e) => setQuestion(e.target.value)} aria-describedby="question-help question-count"
          className="block w-full rounded-2xl border-2 border-black bg-white p-4 text-lg text-black"
        />
        <div className="mt-3 flex flex-col-reverse gap-x-6 gap-y-2 sm:flex-row sm:justify-between">
          <p id="question-help">
            For adults 18 and over. Don&apos;t enter personal data: questions go to Google&apos;s free Gemini tier, which may use them to improve its products and have people review them.
          </p>
          <p id="question-count" className="shrink-0 tabular-nums">{question.length} / {maxLength}</p>
        </div>
        <button type="submit" disabled={pending} className="button mt-6 !bg-black !text-white hover:!bg-cobalt">{pending ? "Checking the records…" : "Ask the Auditor"}</button>
      </form>
      <div aria-live="polite" className="mt-6">
        {result && (
          <section className="rounded-2xl bg-white p-5 text-black sm:p-7 [&_.link]:text-cobalt">
            <h2 className="mb-3 text-lg font-bold">{result.question}</h2>
            <Reply reply={result.reply} targets={targets} />
          </section>
        )}
      </div>
    </div>
  );
}

function Reply({ reply, targets }: { reply: Result["reply"]; targets: Record<string, { href: string; title: string }> }) {
  if (reply.status === "answered") {
    return (
      <>
        <p className="max-w-[65ch] text-lg">{reply.answer}</p>
        <h3 className="mt-5 mb-2 font-bold">Evidence</h3>
        <ul className="space-y-3">
          {reply.citations.filter((c) => targets[c.id]).map((c) => (
            <li key={c.id}>
              <Link href={targets[c.id].href} className="link font-semibold">{c.id}, {targets[c.id].title}</Link>
              <blockquote>“{c.quote}”</blockquote>
            </li>
          ))}
        </ul>
        <p className="mt-5">Written by Gemini. The quotes were checked against the records, but the wording of the answer can still be wrong.</p>
      </>
    );
  }
  if (reply.status === "no-evidence") {
    return <p className="max-w-[65ch]"><strong>No evidence on file.</strong> The records don&apos;t answer this. Try asking about Webvium, AISkillHub, DevPulse or the laptop server.</p>;
  }
  if (reply.status === "invalid") {
    return <p>That question could not be read. Use between 3 and 300 characters and ask again.</p>;
  }
  return <p className="max-w-[65ch]">{UNAVAILABLE[reply.reason]} The prepared answers below still work.</p>;
}
