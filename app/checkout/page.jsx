import { connection } from "next/server";
import { redirect } from "next/navigation";
import CheckoutPage from "@/components/pages/CheckoutPage";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Checkout · ASAS Alenjaz Shop",
  robots: { index: false },
};

export default async function Page() {
  await connection(); // read the payment setting per request, not at build time
  let account = null;
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user?.email && user.email_confirmed_at) {
      account = { id: user.id, email: user.email, name: typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "" };
    }
  } catch {}
  if (!account) redirect("/account/signup?next=%2Fcheckout");
  return <CheckoutPage paymentsReady={Boolean(process.env.STRIPE_SECRET_KEY)} account={account} />;
}
