import "server-only";
import { createHash } from "node:crypto";
import { getCrmDb } from "@/lib/crm-db";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type CrmRole = "owner" | "admin" | "sales" | "catalog_manager" | "viewer";
export type CrmSession = { id: string; email: string; role: CrmRole; aal: "aal1" | "aal2" };

export function crmAuthConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && process.env.CRM_BOOTSTRAP_OWNER_EMAIL?.trim() && getCrmDb());
}

export function hashClientAddress(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",").map((part) => part.trim()).filter(Boolean);
  const address = forwarded?.[forwarded.length - 1] ?? "unknown";
  return createHash("sha256").update(address).digest("hex");
}

export async function getCrmSession(): Promise<CrmSession | null> {
  if (!crmAuthConfigured()) return null;
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user?.email) return null;
    const db = getCrmDb();
    if (!db) return null;
    const rows = await db.query<{ role: CrmRole; status: string }>(
      `WITH synced AS (
         UPDATE crm_users SET email=$2, updated_at=now()
         WHERE auth_user_id=$1 AND lower(email)<>lower($2)
         RETURNING auth_user_id
       ), audit AS (
         INSERT INTO crm_audit_log(actor_email,action,entity_type,entity_id,changed_fields)
         SELECT $2,'user.email_changed','user',auth_user_id,ARRAY['email'] FROM synced
       ) SELECT role,status FROM crm_users WHERE auth_user_id=$1 LIMIT 1`,
      [user.id, user.email],
    );
    const profile = rows[0];
    if (!profile || profile.status !== "active") return null;
    const { data: assurance } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    return { id: user.id, email: user.email.toLowerCase(), role: profile.role, aal: assurance?.currentLevel === "aal2" ? "aal2" : "aal1" };
  } catch {
    return null;
  }
}

export function canReadProducts(role: CrmRole) { return ["owner", "admin", "catalog_manager", "viewer"].includes(role); }
export function canManageProducts(role: CrmRole) { return ["owner", "admin", "catalog_manager"].includes(role); }
export function canReadLeads(role: CrmRole) { return ["owner", "admin", "sales", "viewer"].includes(role); }
export function canManageLeads(role: CrmRole) { return ["owner", "admin", "sales"].includes(role); }
export function canManageTeam(role: CrmRole) { return ["owner", "admin"].includes(role); }
export function requiresMfa(role: CrmRole) { return role === "owner" || role === "admin"; }
export function mfaSatisfied(session: CrmSession) { return !requiresMfa(session.role) || session.aal === "aal2"; }
