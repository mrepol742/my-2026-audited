import Link from "next/link";
import { citationTarget } from "@/lib/data";
import { isTodo, type AuditRecord, type Category } from "@/lib/schema";

export const CATEGORY_LABELS: Record<Category, string> = {
  webvium: "Webvium",
  ai: "AI",
  community: "Community",
  infrastructure: "Infrastructure",
  company: "Company",
};

/** Each category owns one colour, everywhere on the site. */
export const CATEGORY_COLORS: Record<Category, string> = {
  webvium: "bg-cobalt text-white",
  ai: "bg-coral text-black",
  community: "bg-yellow text-black",
  infrastructure: "bg-night text-white",
  company: "bg-mist text-black",
};

export const BASIS_LABELS: Record<AuditRecord["basis"], string> = {
  "public-source": "Public links support this.",
  "owner-statement": "Only my word supports this.",
  both: "Public links support part of this. The rest is my word.",
};

export function PageTitle({
  children,
  intro,
}: {
  children: React.ReactNode;
  intro?: React.ReactNode;
}) {
  return (
    <header className="pt-8 pb-10 sm:pt-14 sm:pb-14">
      <h1 className="text-[clamp(2.6rem,8vw,6rem)] font-extrabold">
        {children}
      </h1>
      {intro && (
        <p className="mt-6 max-w-[48ch] text-xl text-ink-soft sm:text-2xl sm:leading-snug">
          {intro}
        </p>
      )}
    </header>
  );
}

/** Unknown facts are shown as unknown, never papered over. */
export function Statement({ children }: { children: string }) {
  if (!isTodo(children)) return <p>{children}</p>;
  return (
    <p>
      <strong>Not written yet.</strong> {children}
    </p>
  );
}

export function Cite({
  id,
  withTitle = false,
}: {
  id: string;
  withTitle?: boolean;
}) {
  const target = citationTarget(id);
  
  if (!target) return null;
  
  return (
    <Link
      href={target.href}
      className="link font-semibold"
      title={withTitle ? undefined : target.title}
    >
      {id}
      {withTitle && `, ${target.title}`}
    </Link>
  );
}
