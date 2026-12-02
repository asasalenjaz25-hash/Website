"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import styles from "./Crm.module.css";
import type { CrmRole } from "@/lib/crm-auth";

const links = [
  { href: "/crm", label: "Overview", mark: "OV" },
  { href: "/crm/products", label: "Products", mark: "PR" },
  { href: "/crm/leads", label: "Enquiries", mark: "EN" },
];

export function CrmShell({
  email,
  role,
  title,
  subtitle,
  children,
}: {
  email: string;
  role?: CrmRole;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    await fetch("/api/crm/logout", { method: "POST" });
    router.replace("/crm/login");
    router.refresh();
  }

  return (
    <div className={styles.frame}>
      <aside className={styles.sidebar}>
        <Link className={styles.brand} href="/crm" aria-label="Asas Alenjaz CRM home">
          <span className={styles.brandMark}>A</span>
          <span><b>ASAS</b><small>ALENJAZ · CRM</small></span>
        </Link>
        <div className={styles.navCaption}>WORKSPACE</div>
        <nav className={styles.nav} aria-label="CRM navigation">
          {[...links, ...(["owner", "admin"].includes(role ?? "") ? [{ href: "/crm/team", label: "Team", mark: "TM" }, { href: "/crm/security", label: "Security", mark: "2F" }] : [])].map((item) => {
            const active = item.href === "/crm" ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href} className={`${styles.navLink} ${active ? styles.navActive : ""}`}>
                <span className={styles.navMark}>{item.mark}</span>{item.label}
                {active && <span className={styles.navDot} />}
              </Link>
            );
          })}
        </nav>
        <div className={styles.sidebarBottom}>
          <span className={styles.secureLabel}><i /> PRIVATE STAFF AREA</span>
          <span className={styles.userEmail}>{email}</span>
          <button className={styles.signOut} onClick={signOut}>Sign out <span aria-hidden="true">↗</span></button>
        </div>
      </aside>

      <div className={styles.mainColumn}>
        <header className={styles.topbar}>
          <span className={styles.topbarEyebrow}>ASAS ALENJAZ TECHNICAL WORKS L.L.C</span>
          <span className={styles.topbarStatus}><i /> SYSTEM READY</span>
        </header>
        <main className={styles.main}>
          <div className={styles.pageHeading}>
            <div><p className={styles.eyebrow}>{subtitle}</p><h1>{title}</h1></div>
            <span className={styles.today}>{new Intl.DateTimeFormat("en-AE", { dateStyle: "medium", timeZone: "Asia/Dubai" }).format(new Date())}</span>
          </div>
          {children}
        </main>
        <footer className={styles.footer}>Internal operations · ASAS ALENJAZ · Secure workspace</footer>
      </div>
    </div>
  );
}

export function CrmUnavailable() {
  return <div className={styles.emptyPanel}><span className={styles.eyebrow}>DATABASE NOT READY</span><h2>Connect the CRM database</h2><p>Add the Neon connection string, then run the CRM schema migration before using this workspace.</p></div>;
}
