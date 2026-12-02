import { NextResponse } from "next/server";
import { verticalsBySlug } from "@/content/verticals";
import { readBoundedText } from "@/lib/read-bounded-text";
import { getCrmDb } from "@/lib/crm-db";
import { hashClientAddress } from "@/lib/crm-auth";

const MAX_BODY_BYTES = 16 * 1024;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
/**
 * Accepts the public enquiry form and stores leads in the CRM database.
 */
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return NextResponse.json({ ok: false, error: "invalid request origin" }, { status: 403 });
  }
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/x-www-form-urlencoded")) {
    return NextResponse.json({ ok: false, error: "unsupported content type" }, { status: 415 });
  }
  let raw: string | null;
  try {
    raw = await readBoundedText(request, MAX_BODY_BYTES);
  } catch {
    return NextResponse.json({ ok: false, error: "invalid form encoding" }, { status: 400 });
  }
  if (raw === null) {
    return NextResponse.json({ ok: false, error: "request too large" }, { status: 413 });
  }
  const form = new URLSearchParams(raw);
  const get = (k: string, max = 2000) => (form.get(k) ?? "").trim().slice(0, max);

  // A filled trap field is treated as accepted to avoid teaching basic bots the check.
  if (get("companyWebsite", 200)) {
    return NextResponse.redirect(new URL("/contact?sent=1", request.url), 303);
  }

  const enquiry = {
    at: new Date().toISOString(),
    name: get("name", 150),
    phone: get("phone", 40),
    email: get("email", 254),
    service: get("service", 100),
    location: get("location", 200),
    message: get("message", 2000),
  };

  if (!enquiry.name || !enquiry.phone || !enquiry.email) {
    return NextResponse.json({ ok: false, error: "name, phone and email are required" }, { status: 400 });
  }
  if (enquiry.name.length > 150 || enquiry.phone.length > 40 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.email)) {
    return NextResponse.json({ ok: false, error: "invalid contact details" }, { status: 400 });
  }
  if (enquiry.service && !verticalsBySlug[enquiry.service]) {
    return NextResponse.json({ ok: false, error: "unknown service" }, { status: 400 });
  }

  try {
    const db = getCrmDb();
    if (!db) return NextResponse.json({ ok: false, error: "enquiries are temporarily unavailable" }, { status: 503 });
    const limits = await db.query<{ attempts: number }>(
      `INSERT INTO crm_enquiry_limits (ip_hash, window_started_at, attempts)
       VALUES ($1, now(), 1)
       ON CONFLICT (ip_hash) DO UPDATE SET
         attempts = CASE WHEN crm_enquiry_limits.window_started_at < now() - interval '10 minutes' THEN 1 ELSE crm_enquiry_limits.attempts + 1 END,
         window_started_at = CASE WHEN crm_enquiry_limits.window_started_at < now() - interval '10 minutes' THEN now() ELSE crm_enquiry_limits.window_started_at END
       RETURNING attempts`,
      [hashClientAddress(request)],
    );
    if (Number(limits[0]?.attempts ?? MAX_PER_WINDOW + 1) > MAX_PER_WINDOW) {
      return NextResponse.json({ ok: false, error: "too many requests" }, { status: 429, headers: { "Retry-After": "600" } });
    }
    await db.query(
      `INSERT INTO crm_leads (name, phone, email, service_slug, location, message, source, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'website', 'new')`,
      [enquiry.name, enquiry.phone, enquiry.email, enquiry.service, enquiry.location, enquiry.message],
    );
  } catch {
    console.error("CRM lead insert failed");
    return NextResponse.json({ ok: false, error: "could not record enquiry" }, { status: 500 });
  }

  return NextResponse.redirect(new URL("/contact?sent=1", request.url), 303);
}
