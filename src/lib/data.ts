import recordsJson from "@/data/records.json";
import backgroundJson from "@/data/background.json";
import preparedJson from "@/data/prepared-answers.json";
import githubJson from "@/data/github.json";
import {
  backgroundSchema,
  githubSchema,
  preparedAnswersSchema,
  recordsSchema,
  type AuditRecord,
} from "./schema";

// Parsing here means invalid data fails the build, not the visitor.
export const records = recordsSchema.parse(recordsJson);
export const background = backgroundSchema.parse(backgroundJson);
export const preparedAnswers = preparedAnswersSchema.parse(preparedJson);
export const github = githubSchema.parse(githubJson);

export const getRecord = (id: string) => records.find((r) => r.id === id);

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function formatDate(
  { value, precision }: AuditRecord["date"],
  short = false,
) {
  const [, month, day] = value.split("-");
  if (precision === "year") return "2026";
  const name = short
    ? MONTHS[Number(month) - 1].slice(0, 3)
    : MONTHS[Number(month) - 1];
  if (precision === "month") return short ? name : `${name} 2026`;
  return short ? `${name} ${Number(day)}` : `${name} ${Number(day)}, 2026`;
}

/** Where a citation such as R-07 or B-01 points to. */
export function citationTarget(id: string) {
  const record = getRecord(id);
  if (record) return { href: `/records/${id}`, title: record.title };
  const item = background.find((b) => b.id === id);
  if (item)
    return { href: `/webvium#${id}`, title: `${item.year}: ${item.title}` };
  return undefined;
}
