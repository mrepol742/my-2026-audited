import type { Metadata } from "next";
import { RecordList } from "@/components/record-list";
import { CATEGORY_COLORS, CATEGORY_LABELS, PageTitle } from "@/components/ui";
import { formatDate, records } from "@/lib/data";
import { CATEGORIES } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Records",
  description: "Milestones from 2026, each with evidence and an exception.",
};

export default function RecordsPage() {
  const used = CATEGORIES.filter((c) => records.some((r) => r.category === c));
 
  return (
    <div className="wrap">
      <PageTitle intro="My 2026 in date order. Open one to see the evidence and what went wrong.">
        Records
      </PageTitle>
      <RecordList
        categories={used.map((value) => ({
          value,
          label: CATEGORY_LABELS[value],
        }))}
        rows={records.map((r) => ({
          id: r.id,
          title: r.title,
          claim: r.claim,
          date: formatDate(r.date, true),
          category: r.category,
          categoryLabel: CATEGORY_LABELS[r.category],
          color: CATEGORY_COLORS[r.category],
          redacted: r.visibility === "redacted",
        }))}
      />
    </div>
  );
}
