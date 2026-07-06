import Link from "next/link";
import { AdSlot } from "./AdSlot";

const CURRENT_YEAR = 2026;

const FOOTER_LINKS = [
  { href: "/#downloader", label: "Downloader" },
  { href: "/#features", label: "Features" },
  { href: "/#why-vidsgrab", label: "Why VidsGrab" },
  { href: "/#supported-formats", label: "Formats" },
  { href: "/#comparison", label: "Comparison" },
  { href: "/#how-to-youtube", label: "YouTube Guide" },
  { href: "/#how-to-instagram", label: "Instagram Guide" },
  { href: "/#faq", label: "FAQ" },
] as const;

const LEGAL_LINKS = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-of-service", label: "Terms of Service" },
] as const;

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white/80">
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <AdSlot
          id="footer-banner"
          label="Footer Banner"
          className="min-h-[90px]"
        />

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm"
        >
          {FOOTER_LINKS.map(({ href, label }, i) => (
            <span key={href} className="inline-flex items-center gap-3">
              {i > 0 && <span className="text-slate-300" aria-hidden>|</span>}
              <Link href={href} className="text-blue-600 hover:underline">
                {label}
              </Link>
            </span>
          ))}
        </nav>

        <nav
          aria-label="Legal links"
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm"
        >
          {LEGAL_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="font-medium text-slate-600 hover:text-blue-600 hover:underline"
            >
              {label}
            </Link>
          ))}
        </nav>

        <p className="text-center text-sm font-medium text-slate-600">
          This tool is for personal use only. Please respect copyright laws.
        </p>

        <p className="text-center text-sm leading-relaxed text-slate-500">
          VidsGrab is a free <strong>YouTube video downloader</strong> and{" "}
          <strong>Instagram Reels downloader</strong>. Download YouTube videos
          online free in MP4, MP3, and HD quality.
        </p>
        <p className="text-center text-xs text-slate-400">
          © {CURRENT_YEAR} VidsGrab. All rights reserved.
        </p>
      </div>
    </footer>
  );
}