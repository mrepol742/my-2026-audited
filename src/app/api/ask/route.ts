import { GoogleGenAI } from "@google/genai";
import {
  questionSchema,
  RESPONSE_SCHEMA,
  SYSTEM_INSTRUCTION,
  verifyReply,
  type AuditorReply,
} from "@/lib/auditor";
import { allowRequest, rateLimitReady } from "@/lib/rate-limit";
import { chatAllowedIn } from "@/lib/region";

export const maxDuration = 30;

const MAX_BODY_BYTES = 2_000;
const TIMEOUT_MS = 20_000;

const reply = (body: AuditorReply | { status: "invalid" }, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

/** Reads the body but stops as soon as it is too large, whatever Content-Length claims. */
async function readLimited(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return Buffer.concat(chunks).toString("utf8");
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return reply({ status: "invalid" }, 403);
 
  const raw = await readLimited(request);
  if (raw === null) return reply({ status: "invalid" }, 413);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply({ status: "invalid" }, 400);
  }
  const input = questionSchema.safeParse(body);
  if (!input.success) return reply({ status: "invalid" }, 400);

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !rateLimitReady)
    return reply({ status: "unavailable", reason: "off" }, 503);
  if (
    !chatAllowedIn(
      request.headers.get("x-vercel-ip-country"),
      Boolean(process.env.VERCEL),
    )
  ) {
    return reply({ status: "unavailable", reason: "region" });
  }

  try {
    const ip = request.headers.get("x-real-ip") ?? "local";
    if (!(await allowRequest(ip)))
      return reply({ status: "unavailable", reason: "limit" }, 429);

    const ai = new GoogleGenAI({ apiKey });
    const interaction = await ai.interactions.create(
      {
        model: process.env.GEMINI_MODEL || "gemini-helium",
        store: false,
        system_instruction: SYSTEM_INSTRUCTION,
        input: JSON.stringify(input.data.question),
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: RESPONSE_SCHEMA,
        },
        generation_config: { max_output_tokens: 2_000, thinking_level: "low" },
      },
      { timeout: TIMEOUT_MS, maxRetries: 0 },
    );
    
    return reply(verifyReply(interaction.output_text ?? ""));
  } catch (error) {
    // Log the type only: error messages can echo the visitor's question.
    const status = (error as { status?: unknown } | null)?.status;
    console.error(
      "ask failed",
      error instanceof Error ? error.name : "unknown",
      typeof status === "number" ? status : "",
    );
    return reply({ status: "unavailable", reason: "busy" }, 503);
  }
}
