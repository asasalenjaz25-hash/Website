import { getStripe } from "@/components/shop/stripe-server";

export const runtime = "nodejs";
export const maxDuration = 10;

async function readBoundedText(request, maxBytes) {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) { await reader.cancel(); return null; }
    text += decoder.decode(value, { stream: true });
  }
  return text + decoder.decode();
}

export async function POST(request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!stripe || !secret || !signature) return Response.json({ error: "webhook_not_configured" }, { status: 400 });

  const length = Number(request.headers.get("content-length") || 0);
  if (length > 1_000_000) return Response.json({ error: "payload_too_large" }, { status: 413 });
  let rawBody;
  try { rawBody = await readBoundedText(request, 1_000_000); } catch { return Response.json({ error: "invalid_payload" }, { status: 400 }); }
  if (rawBody === null) return Response.json({ error: "payload_too_large" }, { status: 413 });

  let event;
  try { event = stripe.webhooks.constructEvent(rawBody, signature, secret); }
  catch { return Response.json({ error: "invalid_signature" }, { status: 400 }); }

  if (["checkout.session.completed", "checkout.session.async_payment_succeeded", "checkout.session.async_payment_failed"].includes(event.type)) {
    const session = event.data.object;
    console.info("Verified ASAS Shop Stripe event", {
      eventId: event.id,
      type: event.type,
      orderRef: session.client_reference_id || session.metadata?.order_ref || "unknown",
      paymentStatus: session.payment_status || "unknown",
    });
  }
  return Response.json({ received: true }, { headers: { "Cache-Control": "no-store" } });
}
