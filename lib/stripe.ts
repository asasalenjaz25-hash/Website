import "server-only";
import { timingSafeEqual } from "node:crypto";
import Stripe from "stripe";

let client: Stripe | undefined;

export function getStripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  client ??= new Stripe(key);
  return client;
}

export function hasValidAdminToken(request: Request): boolean {
  const expected = process.env.STRIPE_INVOICE_API_TOKEN;
  const supplied = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!expected || expected.length < 32 || !supplied) return false;

  const left = Buffer.from(expected);
  const right = Buffer.from(supplied);
  return left.length === right.length && timingSafeEqual(left, right);
}
