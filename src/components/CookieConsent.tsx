"use client";

import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Cookie } from "lucide-react";
import { getCookieConsent, setCookieConsent } from "@/lib/cookie-consent";

export function CookieConsent() {
  const [show, setShow] = useState(false);

  useLayoutEffect(() => {
    setShow(!getCookieConsent());
  }, []);

  function handleAccept() {
    setCookieConsent();
    setShow(false);
  }

  if (!show || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      id="cookie-consent-banner"
      role="dialog"
      aria-label="Cookie consent"
      aria-live="polite"
      className="fixed inset-x-0 bottom-0 z-[99999] border-t border-slate-200 bg-white px-4 py-3 shadow-[0_-4px_24px_rgba(15,23,42,0.12)] sm:px-6 sm:py-4"
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="flex min-w-0 items-start gap-3 sm:items-center">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <Cookie className="h-4 w-4" aria-hidden />
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            We use cookies to improve your experience and for analytics. By
            continuing to use this site, you agree to our cookie policy.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <Link
            href="/privacy-policy"
            className="inline-flex h-10 flex-1 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 sm:h-9 sm:min-w-[110px] sm:flex-none"
          >
            Learn More
          </Link>
          <button
            type="button"
            onClick={handleAccept}
            className="inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 px-5 text-sm font-semibold text-white shadow-sm shadow-blue-500/25 transition-all hover:from-blue-700 hover:to-blue-600 sm:h-9 sm:min-w-[100px] sm:flex-none"
          >
            Accept
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}