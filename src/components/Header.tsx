import { Download } from "lucide-react";
import { TrustBadges } from "./TrustBadges";

export function Header() {
  return (
    <header className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-500 to-sky-500 pb-16 pt-10 sm:pb-20 sm:pt-14">
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        aria-hidden
      >
        <div className="absolute -left-20 top-0 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
        <div className="absolute -right-10 bottom-0 h-72 w-72 rounded-full bg-cyan-300/30 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
        <div className="mb-5 inline-flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-lg shadow-blue-900/20 sm:h-14 sm:w-14">
            <Download className="h-7 w-7 text-blue-600 sm:h-8 sm:w-8" />
          </div>
          <span className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Vids<span className="text-sky-200">Grab</span>
          </span>
        </div>

        <h1 className="text-balance text-2xl font-bold leading-tight text-white sm:text-3xl lg:text-4xl">
          Free YouTube Video Downloader &amp; Instagram Reels Downloader — 2026
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-balance text-sm leading-relaxed text-blue-50 sm:text-base lg:text-lg">
          Download YouTube videos online free in MP4 or MP3. Best{" "}
          <strong className="font-semibold text-white">YouTube Shorts downloader free</strong>{" "}
          tool and <strong className="font-semibold text-white">free Instagram video downloader</strong>{" "}
          — 1080p, 4K, no signup.
        </p>

        <div className="mt-6">
          <TrustBadges />
        </div>
      </div>
    </header>
  );
}