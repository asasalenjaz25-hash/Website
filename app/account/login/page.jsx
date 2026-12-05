import PageShell from "@/components/PageShell";
import ShopHero from "@/components/shop/ShopHero";
import AuthForm from "@/components/account/AuthForm";
import styles from "@/components/pages/Shop.module.css";

export const metadata = { title: "Sign in · ASAS Alenjaz", robots: { index: false } };

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;
  const rawNext = typeof params?.next === "string" ? params.next : "/checkout";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/checkout";
  return <PageShell>
    <ShopHero title="Your Account" trail={[{ label: "Home", href: "/" }, { label: "Checkout", href: "/checkout" }, { label: "Sign in" }]} />
    <section className={styles.pageBody}><div className="container"><AuthForm next={next} setupNeeded={params?.setup === "supabase"} initialError={params?.error === "auth_callback"} /></div></section>
  </PageShell>;
}
