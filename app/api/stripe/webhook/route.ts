import { NextResponse } from "next/server";
import { getStripeClient } from "@/lib/stripe";
import { readBoundedText } from "@/lib/read-bounded-text";

export const runtime = "nodejs";
export const maxDuration = 10;

export async function POST(request: Request) {
  const stripe = getStripeClient();
  const signingSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!stripe || !signingSecret || !signature) {
    return NextResponse.json({ error: "webhook is not configured" }, { status: 400 });
  }

  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > 1_000_000) return NextResponse.json({ error: "payload too large" }, { status: 413 });
  let rawBody: string | null;
  try {
    rawBody = await readBoundedText(request, 1_000_000);
  } catch {
    return NextResponse.json({ error: "invalid webhook payload" }, { status: 400 });
  }
  if (rawBody === null) {
    return NextResponse.json({ error: "payload too large" }, { status: 413 });
  }

  let event: ReturnType<typeof stripe.webhooks.constructEvent>;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, signingSecret);
  } catch {
    return NextResponse.json({ error: "invalid webhook signature" }, { status: 400 });
  }

  // These acknowledgements confirm verified delivery. Persist business state and
  // trigger customer notifications only after a durable event store is configured.
  if (["invoice.paid", "invoice.payment_failed"].includes(event.type)) {
    console.info("Verified Stripe invoice event", { id: event.id, type: event.type });
  }
  return NextResponse.json({ received: true }, { headers: { "Cache-Control": "no-store" } });
}
