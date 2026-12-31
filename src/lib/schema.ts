import { z } from "zod";

/** Any field containing this marker is unknown and must be filled in by the owner. */
export const TODO_MARKER = "TODO(Melvin)";
export const isTodo = (text: string) => text.includes(TODO_MARKER);

export const CATEGORIES = [
  "webvium",
  "ai",
  "community",
  "infrastructure",
  "company",
] as const;

const isoDay = z.iso.date();
const httpsUrl = z.url({ protocol: /^https$/ });

export const evidenceSchema = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("link"),
    label: z.string().min(1),
    url: httpsUrl,
    checkedOn: isoDay,
  }),
  z.strictObject({
    kind: z.literal("commit"),
    label: z.string().min(1),
    url: httpsUrl,
    checkedOn: isoDay,
  }),
  z.strictObject({
    kind: z.literal("screenshot"),
    label: z.string().min(1),
    image: z.strictObject({
      src: z.string().regex(/^\/evidence\/[a-z0-9-]+\.webp$/),
      alt: z.string().min(10),
      width: z.int().positive(),
      height: z.int().positive(),
    }),
    checkedOn: isoDay,
  }),
]);

const DATE_SHAPES = {
  day: /^2026-\d{2}-\d{2}$/,
  month: /^2026-(0[1-9]|1[0-2])$/,
  year: /^2026$/,
};

const dateSchema = z
  .strictObject({
    value: z.string(),
    precision: z.enum(["day", "month", "year"]),
    note: z.string().optional(),
  })
  .refine(
    (d) => DATE_SHAPES[d.precision].test(d.value),
    "Date must be in 2026 and match its precision",
  )
  .refine(
    (d) => d.precision !== "day" || isoDay.safeParse(d.value).success,
    "Not a real calendar day",
  );

const base = {
  id: z.string().regex(/^R-\d{2}$/),
  title: z.string().min(1),
  category: z.enum(CATEGORIES),
  date: dateSchema,
  claim: z.string().min(1),
  exception: z.string().min(1),
  managementResponse: z.string().min(1),
  /** Who vouches for the claim: a public page, me, or both. */
  basis: z.enum(["public-source", "owner-statement", "both"]),
};

export const recordSchema = z.discriminatedUnion("visibility", [
  z.strictObject({
    ...base,
    visibility: z.literal("public"),
    evidence: z.array(evidenceSchema).min(1),
  }),
  z.strictObject({
    ...base,
    visibility: z.literal("redacted"),
    flow: z.array(z.string().min(1)).min(2),
    fakeDataNotice: z.string().min(1),
  }),
]);

const uniqueIds = (items: { id: string }[]) =>
  new Set(items.map((i) => i.id)).size === items.length;

export const recordsSchema = z
  .array(recordSchema)
  .min(1)
  .refine(uniqueIds, "Record IDs must be unique");

/** Background is the only place events from before 2026 are allowed. */
export const backgroundSchema = z
  .array(
    z.strictObject({
      id: z.string().regex(/^B-\d{2}$/),
      year: z.string().regex(/^20(1[89]|2[0-5])$/),
      title: z.string().min(1),
      text: z.string().min(1),
      url: httpsUrl,
    }),
  )
  .refine(uniqueIds, "Background IDs must be unique");

export const preparedAnswersSchema = z.array(
  z.strictObject({
    question: z.string().min(1),
    answer: z.string().min(1),
    citations: z.array(z.string()).min(1),
  }),
);

export const githubSchema = z.strictObject({
  user: z.string(),
  fetchedAt: z.iso.datetime(),
  totalContributions: z.int().nonnegative(),
  months: z
    .array(
      z.strictObject({
        month: z.string().regex(/^2026-\d{2}$/),
        count: z.int().nonnegative(),
      }),
    )
    .length(12),
  /** Contributions for each day of the year, January 1 first. */
  days: z.array(z.int().nonnegative()).length(365),
  busiestDay: z.strictObject({ date: isoDay, count: z.int().nonnegative() }),
  activeDays: z.int().nonnegative(),
  publicPullRequests: z.int().nonnegative(),
  reposCreated: z.array(
    z.strictObject({
      name: z.string(),
      url: httpsUrl,
      createdAt: isoDay,
      language: z.string().nullable(),
      description: z.string().nullable(),
    }),
  ),
});

export type AuditRecord = z.infer<typeof recordSchema>;
export type Evidence = z.infer<typeof evidenceSchema>;
export type Category = (typeof CATEGORIES)[number];
export type GithubData = z.infer<typeof githubSchema>;
