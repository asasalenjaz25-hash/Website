import OrderSuccessPage from "@/components/pages/OrderSuccessPage";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Order Confirmation · ASAS Alenjaz Shop",
  robots: { index: false },
};

export default async function Page({ searchParams }) {
  const { session_id } = await searchParams;
  const sessionId = typeof session_id === "string" && /^cs_(test|live)_[A-Za-z0-9]+$/.test(session_id) ? session_id : "";
  let accountId = null;
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user?.email && user.email_confirmed_at) accountId = user.id;
  } catch {}
  if (!accountId) {
    const next = sessionId ? `/checkout/success?session_id=${encodeURIComponent(sessionId)}` : "/checkout/success";
    redirect(`/account/login?next=${encodeURIComponent(next)}`);
  }
  return <OrderSuccessPage sessionId={sessionId} accountId={accountId} />;
}
