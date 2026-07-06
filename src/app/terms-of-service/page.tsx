import type { Metadata } from "next";
import { LegalPageShell } from "@/components/LegalPageShell";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "VidsGrab Terms of Service. Rules and guidelines for using our free YouTube video downloader and Instagram Reels downloader.",
  alternates: {
    canonical: "/terms-of-service",
  },
  openGraph: {
    title: `Terms of Service | ${SITE_NAME}`,
    description:
      "Terms and conditions for using VidsGrab video downloader. Personal use only — respect copyright laws.",
    url: `${SITE_URL}/terms-of-service`,
  },
  robots: {
    index: true,
    follow: true,
  },
};

const LAST_UPDATED = "July 6, 2026";

export default function TermsOfServicePage() {
  return (
    <LegalPageShell
      title="Terms of Service"
      description={`Last updated: ${LAST_UPDATED}. Please read these terms before using ${SITE_NAME}.`}
    >
      <section>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          1. Acceptance of Terms
        </h2>
        <p className="mt-2">
          By accessing or using {SITE_NAME} at {SITE_URL}, you agree to be bound
          by these Terms of Service. If you do not agree, please do not use our
          service.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          2. Description of Service
        </h2>
        <p className="mt-2">
          {SITE_NAME} provides a free online tool that allows users to download
          publicly available YouTube videos, Shorts, and Instagram content for
          personal, non-commercial use. The service is provided &quot;as is&quot;
          without warranties of any kind.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          3. Personal Use Only
        </h2>
        <p className="mt-2">
          {SITE_NAME} is intended for <strong className="text-slate-700">personal use only</strong>.
          You may not use our service to:
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Download content for commercial redistribution or resale</li>
          <li>Violate copyright, trademark, or intellectual property rights</li>
          <li>Bypass platform restrictions or terms of service of YouTube or Instagram</li>
          <li>Download content you do not have permission to save</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          4. Copyright &amp; Intellectual Property
        </h2>
        <p className="mt-2">
          All videos, music, images, and other content accessible through{" "}
          {SITE_NAME} belong to their respective copyright owners. {SITE_NAME} does
          not host or claim ownership of any downloaded content. You are solely
          responsible for ensuring your use of downloaded material complies with
          applicable copyright laws and the terms of YouTube, Instagram, and other
          platforms.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          5. User Responsibilities
        </h2>
        <p className="mt-2">When using {SITE_NAME}, you agree to:</p>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Use the service only for lawful purposes</li>
          <li>Respect the rights of content creators and copyright holders</li>
          <li>Not attempt to abuse, overload, or disrupt our servers</li>
          <li>Not use automated tools to scrape or mass-download content</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          6. Disclaimer of Warranties
        </h2>
        <p className="mt-2">
          {SITE_NAME} is provided on an &quot;as is&quot; and &quot;as available&quot; basis. We
          do not guarantee that the service will be uninterrupted, error-free, or
          that all video qualities will be available for every link. Download
          availability depends on third-party platforms and may change without
          notice.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          7. Limitation of Liability
        </h2>
        <p className="mt-2">
          To the fullest extent permitted by law, {SITE_NAME} and its operators
          shall not be liable for any indirect, incidental, special, or
          consequential damages arising from your use of the service, including
          loss of data, device issues, or legal claims related to downloaded
          content.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          8. Third-Party Platforms
        </h2>
        <p className="mt-2">
          {SITE_NAME} is not affiliated with, endorsed by, or sponsored by
          YouTube, Google, Instagram, or Meta. Use of our tool must comply with
          each platform&apos;s respective terms of service.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          9. Modifications
        </h2>
        <p className="mt-2">
          We reserve the right to modify, suspend, or discontinue any part of{" "}
          {SITE_NAME} at any time. We may also update these Terms of Service.
          Continued use after changes constitutes acceptance of the revised terms.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          10. Governing Law
        </h2>
        <p className="mt-2">
          These terms shall be governed by applicable laws in the jurisdiction
          where {SITE_NAME} operates, without regard to conflict of law
          principles.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          11. Contact
        </h2>
        <p className="mt-2">
          For questions about these Terms of Service, please visit our{" "}
          <a href="/" className="font-medium text-blue-600 hover:underline">
            homepage
          </a>{" "}
          or read our{" "}
          <a
            href="/privacy-policy"
            className="font-medium text-blue-600 hover:underline"
          >
            Privacy Policy
          </a>
          .
        </p>
      </section>
    </LegalPageShell>
  );
}