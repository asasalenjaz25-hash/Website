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
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/account/login?next=%2Fcheckout&setup=supabase");
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/account/login?next=%2Fcheckout");
  return <CheckoutPage paymentsReady={Boolean(process.env.STRIPE_SECRET_KEY)} customerEmail={user.email ?? ""} />;
}
