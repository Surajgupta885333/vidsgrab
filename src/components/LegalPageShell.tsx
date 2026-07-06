import Link from "next/link";
import { Download, ArrowLeft } from "lucide-react";
import { Footer } from "./Footer";

interface LegalPageShellProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

export function LegalPageShell({
  title,
  description,
  children,
}: LegalPageShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-slate-50 via-white to-blue-50/40">
      <header className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-500 to-sky-500 pb-12 pt-8 sm:pb-14 sm:pt-10">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          aria-hidden
        >
          <div className="absolute -left-20 top-0 h-48 w-48 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute -right-10 bottom-0 h-56 w-56 rounded-full bg-cyan-300/30 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-3xl px-4 sm:px-6">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-blue-100 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to VidsGrab
          </Link>

          <Link
            href="/"
            className="mb-4 inline-flex items-center gap-2.5"
            aria-label="VidsGrab home"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-md shadow-blue-900/20">
              <Download className="h-5 w-5 text-blue-600" />
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-white">
              Vids<span className="text-sky-200">Grab</span>
            </span>
          </Link>

          <h1 className="text-2xl font-bold text-white sm:text-3xl">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-blue-50 sm:text-base">
            {description}
          </p>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-3xl flex-1 px-4 pb-10 sm:px-6">
        <article className="-mt-8 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-blue-900/5 sm:-mt-10 sm:p-8 lg:p-10">
          <div className="prose-legal space-y-6 text-sm leading-relaxed text-slate-600 sm:text-base">
            {children}
          </div>

          <div className="mt-8 flex flex-wrap gap-4 border-t border-slate-100 pt-6 text-sm">
            <Link
              href="/privacy-policy"
              className="font-medium text-blue-600 hover:text-blue-700 hover:underline"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms-of-service"
              className="font-medium text-blue-600 hover:text-blue-700 hover:underline"
            >
              Terms of Service
            </Link>
            <Link
              href="/"
              className="font-medium text-blue-600 hover:text-blue-700 hover:underline"
            >
              Home
            </Link>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}