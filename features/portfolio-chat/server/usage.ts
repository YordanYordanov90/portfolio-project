import "server-only";
import { chatLimits } from "../shared/limits";

export type Admission = { allowed: true } | { allowed: false; resetAtMs: number };

export interface UsageStore {
  checkRate(identity: string, signal: AbortSignal): Promise<Admission>;
  // One atomic check and increment across all instances. No refunds before reset.
  reserveDaily(units: number, signal: AbortSignal): Promise<Admission>;
}

// Both rates use the store's integer currency unit per million tokens.
export type Pricing = { inputPerMillion: number; outputPerMillion: number };

export function reservationUnits(maxInput: number, pricing: Pricing) {
  const { inputPerMillion, outputPerMillion } = pricing;
  if (![maxInput, inputPerMillion, outputPerMillion].every(n => Number.isSafeInteger(n) && n > 0)) {
    throw new Error("Invalid reservation configuration");
  }
  const total = maxInput * inputPerMillion + chatLimits.outputTokens * outputPerMillion;
  if (!Number.isSafeInteger(total)) throw new Error("Reservation overflow");
  return Math.ceil(total / 1_000_000);
}
