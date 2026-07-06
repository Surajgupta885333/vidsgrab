import type { Metadata } from "next";
import { LegalPageShell } from "@/components/LegalPageShell";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "VidsGrab Privacy Policy. Learn how we handle your data when you use our free YouTube video downloader and Instagram Reels downloader.",
  alternates: {
    canonical: "/privacy-policy",
  },
  openGraph: {
    title: `Privacy Policy | ${SITE_NAME}`,
    description:
      "How VidsGrab collects, uses, and protects your information when using our video downloader.",
    url: `${SITE_URL}/privacy-policy`,
  },
  robots: {
    index: true,
    follow: true,
  },
};

const LAST_UPDATED = "July 6, 2026";

export default function PrivacyPolicyPage() {
  return (
    <LegalPageShell
      title="Privacy Policy"
      description={`Last updated: ${LAST_UPDATED}. Your privacy matters to us at ${SITE_NAME}.`}
    >
      <section>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          1. Introduction
        </h2>
        <p className="mt-2">
          Welcome to {SITE_NAME} (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;). This
          Privacy Policy explains how we handle information when you use our free
          online YouTube video downloader and Instagram Reels downloader at{" "}
          {SITE_URL}.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          2. Information We Collect
        </h2>
        <p className="mt-2">
          {SITE_NAME} is designed to work without requiring an account. We collect
          minimal information:
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            <strong className="text-slate-700">URLs you submit</strong> — Video
            links you paste are processed to fetch download options. We do not
            permanently store these URLs on our servers.
          </li>
          <li>
            <strong className="text-slate-700">Technical data</strong> — Standard
            server logs may include IP address, browser type, device type, and
            access times for security and performance purposes.
          </li>
          <li>
            <strong className="text-slate-700">Local storage</strong> — Recent
            download links may be saved in your browser&apos;s local storage on
            your device only. This data never leaves your device unless you clear
            it.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          3. How We Use Information
        </h2>
        <p className="mt-2">We use collected information solely to:</p>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Process your video download requests</li>
          <li>Maintain and improve site performance and security</li>
          <li>Diagnose technical issues</li>
        </ul>
        <p className="mt-3">
          We do not sell, rent, or trade your personal information to third
          parties.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          4. Third-Party Services
        </h2>
        <p className="mt-2">
          {SITE_NAME} may use third-party APIs and services to process video
          links (such as video parsing providers). These services receive only
          the URL necessary to complete your request. We may also display
          third-party advertisements, which may use cookies or similar
          technologies subject to their own privacy policies.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          5. Cookies
        </h2>
        <p className="mt-2">
          We use essential cookies and local storage to keep the site functional.
          Advertising partners may place their own cookies. You can control
          cookies through your browser settings.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          6. Data Security
        </h2>
        <p className="mt-2">
          We implement reasonable technical measures to protect data processed
          through our service. However, no method of transmission over the
          internet is 100% secure, and we cannot guarantee absolute security.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          7. Children&apos;s Privacy
        </h2>
        <p className="mt-2">
          {SITE_NAME} is not directed at children under 13. We do not knowingly
          collect personal information from children. If you believe a child has
          provided us information, please contact us.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          8. Your Rights
        </h2>
        <p className="mt-2">
          Depending on your location, you may have rights to access, correct, or
          delete personal data we hold. Since we collect minimal data and do not
          require accounts, most information is either not stored or remains in
          your browser under your control.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          9. Changes to This Policy
        </h2>
        <p className="mt-2">
          We may update this Privacy Policy from time to time. Changes will be
          posted on this page with an updated revision date. Continued use of{" "}
          {SITE_NAME} after changes constitutes acceptance of the updated policy.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          10. Contact Us
        </h2>
        <p className="mt-2">
          If you have questions about this Privacy Policy, please visit our{" "}
          <a href="/" className="font-medium text-blue-600 hover:underline">
            homepage
          </a>{" "}
          or review our{" "}
          <a
            href="/terms-of-service"
            className="font-medium text-blue-600 hover:underline"
          >
            Terms of Service
          </a>
          .
        </p>
      </section>
    </LegalPageShell>
  );
}