/**
 * Google's terms allow only paid Gemini API use for visitors in the EEA, Switzerland and the UK.
 * This site uses the free tier, so those visitors get the prepared answers instead.
 */
const PAID_ONLY = new Set(
  "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO CH GB".split(
    " ",
  ),
);

export function chatAllowedIn(country: string | null, onVercel: boolean) {
  if (!country) return !onVercel; // Unknown in production: be careful. Local development: allow.
  return !PAID_ONLY.has(country.toUpperCase());
}
