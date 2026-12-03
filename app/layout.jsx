import "./globals.css";
import ThemeScripts from "@/components/ThemeScripts";
import { Open_Sans, Poppins } from "next/font/google";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap", variable: "--font-poppins" });
const openSans = Open_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap", variable: "--font-open-sans" });

export const metadata = {
  title: "Repio - cleaning repair handyman Services Multipurpose Template",
  description:
    "Repio - Services Multipurpose Template, Office cleaning, Carpet cleaning, AC servicing, AC repair, General handyman, Electrical repair, Laptop repair, Desktop repair, Phone repair, Camera repair.",
  icons: { icon: "/assets/images/logo/favicon.png" },
};

export const viewport = { width: "device-width", initialScale: 1 };

// The proxy sends a per-request CSP nonce. Keep HTML request-rendered so that
// every inline Next.js hydration script receives the same nonce as the header.
export const dynamic = "force-dynamic";

// Original stylesheets, byte-for-byte, in the original load order.
const THEME_CSS = [
  "/assets/css/bootstrap.min.css",
  "/assets/css/swiper-bundle.css",
  "/assets/css/slick.css",
  "/assets/css/odometer-theme-default.css",
  "/assets/css/magnific-popup.css",
  "/assets/css/aos.css",
  "/assets/css/main.css",
  // ASAS brand theme, layered on top of the untouched theme CSS.
  "/assets/css/brand.css",
  "/assets/css/brand-overrides.css",
];

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${poppins.variable} ${openSans.variable}`}>
      <head>
        {THEME_CSS.map((href) => (
          <link key={href} rel="stylesheet" href={href} />
        ))}
      </head>
      <body className="overflow-x-hidden">
        {children}
        <ThemeScripts />
      </body>
    </html>
  );
}
