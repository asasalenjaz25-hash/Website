import PageShell from "@/components/PageShell";
import { COMPANY } from "@/components/site";

export const metadata = {
  title: "Privacy Policy | ASAS Alenjaz",
  description: "How ASAS Alenjaz Technical Works L.L.C collects, uses and protects personal information when you use our website, shop and Google sign-in.",
  alternates: { canonical: "https://www.asasalenjazuae.com/privacy-policy" },
};

const heading = "tw-text-2xl fw-semibold text-heading tw-mb-4";
const paragraph = "tw-text-lg text-body-color tw-leading-8 tw-mb-5";

export default function PrivacyPolicyPage() {
  return (
    <PageShell>
      <section className="breadcrumb-area position-relative z-1 overflow-hidden">
        <div className="container container-two py-5">
          <p className="text-main-eight-600 fw-semibold tw-mb-3">ASAS Alenjaz Technical Works L.L.C</p>
          <h1 className="tw-text-5xl fw-bold text-heading tw-mb-3">Privacy Policy</h1>
          <p className="text-body-color">Effective date: 6 December 2026</p>
        </div>
      </section>
      <section className="py-5">
        <article className="container container-two" style={{ maxWidth: 920 }}>
          <p className={paragraph}>This policy explains how {COMPANY.name} (“ASAS Alenjaz”, “we”, “us”) handles information when you visit asasalenjazuae.com, contact us, create an account, or place an order. Our website describes our fit-out and MEP services and lets customers request quotations and buy listed products and services.</p>

          <h2 className={heading}>Information we collect</h2>
          <p className={paragraph}>If you create an account or sign in with Google, our authentication provider, Supabase, processes your email address and account identifiers. Google may share your basic profile information, such as name, email address and profile image, according to the permissions shown on Google’s consent screen. We use this information to create and maintain your sign-in session; we do not request access to Google Drive, Gmail, contacts or other Google data.</p>
          <p className={paragraph}>When you request a quotation, we may receive the name, phone number, email address, emirate, area, approximate project size and project details that you choose to send us. For a shop order, we collect your name, phone number, account email, emirate, area or community, building or villa address, optional preferred date and optional notes, along with the items and quantities in your order.</p>
          <p className={paragraph}>The shop stores cart contents in your browser’s local storage so your cart remains available as you use the site. Our hosting and security systems may process basic technical information such as IP address, browser details and request logs to deliver and protect the website.</p>

          <h2 className={heading}>How we use information</h2>
          <p className={paragraph}>We use information to provide account access, respond to enquiries, prepare quotations, process and fulfil orders, arrange installation or service, contact you about an order, maintain website security, and meet applicable legal and accounting requirements. We do not sell personal information or use Google account data for advertising.</p>

          <h2 className={heading}>Payments and service providers</h2>
          <p className={paragraph}>Online card payments are processed through Stripe Checkout. Your payment card details are entered on Stripe’s payment page and handled by Stripe; we do not receive or store your full card number or security code. We send Stripe the order amount, currency, product details, order reference, and the customer and delivery information needed to identify and fulfil the order.</p>
          <p className={paragraph}>Supabase provides account authentication and session services. Our website hosting provider delivers the site and may process technical logs. These providers process information to provide services to us under their own privacy and security terms. Information may be processed in countries outside the United Arab Emirates where these providers or their infrastructure operate.</p>

          <h2 className={heading}>Retention and security</h2>
          <p className={paragraph}>We keep account, enquiry and order information for as long as needed to provide the requested services, maintain business records, resolve disputes and meet legal obligations. Authentication sessions and browser cart data remain until they expire or you clear them. We use service providers and access controls intended to protect information, but no internet transmission or storage system can be guaranteed completely secure.</p>

          <h2 className={heading}>Your choices and requests</h2>
          <p className={paragraph}>You can clear your browser’s local storage to remove the saved cart and sign out to end your account session. You may contact us to ask to access or correct your information, or to request deletion. We may need to retain some records where required by law or to complete a transaction or resolve a claim. You can also manage Google account connections through your Google Account settings.</p>

          <h2 className={heading}>Children and policy changes</h2>
          <p className={paragraph}>Our online shop and account features are intended for adults. We do not knowingly seek personal information from children. We may update this policy when our website or practices change; the effective date above shows when this version was published.</p>

          <h2 className={heading}>Contact us</h2>
          <p className={paragraph}>For privacy questions or requests, contact {COMPANY.name} at <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>, call <a href={`tel:${COMPANY.phones[0].tel}`}>{COMPANY.phones[0].label}</a>, or write to {COMPANY.address}.</p>
        </article>
      </section>
    </PageShell>
  );
}
