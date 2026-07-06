"use client";

import { AdSlot } from "./AdSlot";
import {
  COMPARISON_ROWS,
  FAQ_ITEMS,
  INSTAGRAM_HOWTO_STEPS,
  SUPPORTED_FORMATS,
  WHY_CHOOSE_BENEFITS,
  YOUTUBE_HOWTO_STEPS,
} from "@/lib/seo";
import {
  BadgeCheck,
  Download,
  Film,
  Headphones,
  HelpCircle,
  Link2,
  Monitor,
  Smartphone,
  Zap,
} from "lucide-react";

function GuideImagePlaceholder({
  step,
  label,
  color,
}: {
  step: number;
  label: string;
  color: "blue" | "pink";
}) {
  const bg = color === "blue" ? "from-blue-50 to-sky-100" : "from-pink-50 to-purple-100";
  const text = color === "blue" ? "text-blue-600" : "text-pink-600";

  return (
    <div
      className={`flex aspect-video w-full items-center justify-center rounded-xl bg-gradient-to-br ${bg} ring-1 ring-slate-200`}
      role="img"
      aria-label={`Step ${step} illustration: ${label}`}
    >
      <div className="text-center px-4">
        <Monitor className={`mx-auto h-8 w-8 ${text}`} aria-hidden />
        <p className={`mt-2 text-xs font-semibold ${text}`}>Step {step}</p>
        <p className="mt-1 text-xs text-slate-500">{label}</p>
      </div>
    </div>
  );
}

const QUICK_LINKS = [
  { href: "#downloader", label: "Downloader" },
  { href: "#features", label: "Features" },
  { href: "#why-vidsgrab", label: "Why VidsGrab" },
  { href: "#supported-formats", label: "Formats" },
  { href: "#comparison", label: "Comparison" },
  { href: "#how-to-youtube", label: "YouTube Guide" },
  { href: "#how-to-instagram", label: "Instagram Guide" },
  { href: "#faq", label: "FAQ" },
] as const;

export function SeoContent() {
  return (
    <div className="mt-10 space-y-8">
      {/* Table of contents */}
      <nav
        aria-label="Table of contents"
        className="rounded-2xl border border-blue-100 bg-blue-50/40 p-5 sm:p-6"
      >
        <h2 className="text-base font-bold text-slate-800 sm:text-lg">
          VidsGrab Guide &amp; Resources
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Everything you need to know about using the best{" "}
          <strong>YouTube video downloader</strong> and{" "}
          <strong>Instagram Reels downloader</strong> in 2026.
        </p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {QUICK_LINKS.map(({ href, label }) => (
            <li key={href}>
              <a
                href={href}
                className="inline-block rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-50 hover:text-blue-800"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Features */}
      <section
        id="features"
        aria-labelledby="features-heading"
        className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8"
      >
        <h2
          id="features-heading"
          className="text-center text-xl font-bold text-slate-800 sm:text-2xl"
        >
          Free Video Downloader — Key Features
        </h2>
        <p className="mx-auto mt-3 max-w-3xl text-center text-sm leading-relaxed text-slate-600 sm:text-base">
          VidsGrab helps you <strong>download YouTube videos online free</strong>,
          save <strong>YouTube Shorts</strong>, convert videos with our{" "}
          <strong>YouTube to MP3 downloader</strong>, and use a powerful{" "}
          <strong>free Instagram video downloader</strong> — all in one place.
        </p>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {[
            { icon: Film, label: "4K & 1080p HD Downloads" },
            { icon: Headphones, label: "YouTube to MP3 Downloader" },
            { icon: BadgeCheck, label: "No Signup Required" },
            { icon: Zap, label: "Fast & Reliable" },
            { icon: Smartphone, label: "Mobile Optimized" },
            { icon: Download, label: "YouTube Shorts Downloader Free" },
          ].map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="flex items-center gap-2.5 rounded-xl border border-blue-100 bg-blue-50/40 px-3 py-3 text-sm font-medium text-slate-700 sm:px-4"
            >
              <Icon className="h-4 w-4 shrink-0 text-blue-600" aria-hidden />
              {label}
            </li>
          ))}
        </ul>
        <div className="mt-5">
          <AdSlot id="features-native" label="Features Native" variant="native" />
        </div>
      </section>

      {/* Why Choose - expanded */}
      <section
        id="why-vidsgrab"
        aria-labelledby="why-heading"
        className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8"
      >
        <h2
          id="why-heading"
          className="text-center text-xl font-bold text-slate-800 sm:text-2xl"
        >
          Why Choose VidsGrab?
        </h2>
        <p className="mx-auto mt-3 max-w-3xl text-center text-sm leading-relaxed text-slate-600 sm:text-base">
          When searching for a <strong>YouTube video downloader</strong>,{" "}
          <strong>youtube shorts downloader free</strong> tool, or a{" "}
          <strong>free Instagram video downloader</strong>, VidsGrab stands out
          with speed, quality options, and a clean experience trusted by users
          worldwide.
        </p>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE_BENEFITS.map((benefit) => (
            <article
              key={benefit.title}
              className="rounded-xl border border-slate-100 bg-slate-50/50 p-5 transition-shadow hover:shadow-sm"
            >
              <h3 className="font-semibold text-slate-800">{benefit.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {benefit.description}
              </p>
            </article>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-slate-500">
          Ready to try it?{" "}
          <a
            href="#downloader"
            className="font-medium text-blue-600 hover:text-blue-700 hover:underline"
          >
            Go to the free downloader ↑
          </a>
        </p>
      </section>

      {/* Supported formats */}
      <section
        id="supported-formats"
        aria-labelledby="formats-heading"
        className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8"
      >
        <h2
          id="formats-heading"
          className="text-xl font-bold text-slate-800 sm:text-2xl"
        >
          Supported Formats &amp; Quality Options
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          VidsGrab supports the most popular video and audio formats for both
          YouTube and Instagram. Whether you need a{" "}
          <strong>youtube to mp3 downloader</strong> or full HD MP4 files, we
          have you covered.
        </p>
        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[500px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Platform</th>
                <th className="px-4 py-3">Format</th>
                <th className="px-4 py-3">Quality</th>
                <th className="px-4 py-3">Best For</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SUPPORTED_FORMATS.map((row) => (
                <tr key={`${row.platform}-${row.format}`} className="bg-white">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {row.platform}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{row.format}</td>
                  <td className="px-4 py-3 text-slate-600">{row.qualities}</td>
                  <td className="px-4 py-3 text-slate-500">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Comparison */}
      <section
        id="comparison"
        aria-labelledby="comparison-heading"
        className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8"
      >
        <h2
          id="comparison-heading"
          className="text-xl font-bold text-slate-800 sm:text-2xl"
        >
          Best Free YouTube Video Downloader 2026 — How VidsGrab Compares
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Looking for the <strong>best free YouTube video downloader in 2026</strong>?
          See how VidsGrab compares to typical online download tools for the
          features that matter most.
        </p>
        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[400px] text-left text-sm">
            <thead className="bg-blue-50 text-xs font-semibold uppercase tracking-wide text-blue-800">
              <tr>
                <th className="px-4 py-3">Feature</th>
                <th className="px-4 py-3">VidsGrab</th>
                <th className="px-4 py-3">Other Downloaders</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature} className="bg-white">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {row.feature}
                  </td>
                  <td className="px-4 py-3 font-medium text-emerald-700">
                    {row.vidsgrab}
                  </td>
                  <td className="px-4 py-3 text-slate-500">{row.others}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <AdSlot
        id="why-to-guide-banner"
        label="Why to Guide Banner (728x90)"
        variant="banner"
      />
      <AdSlot id="why-to-guide-thin" label="Why to Guide Thin" variant="thin" />

      {/* YouTube How-To 2026 */}
      <section
        id="how-to-youtube"
        aria-labelledby="youtube-guide-heading"
        className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8"
      >
        <h2
          id="youtube-guide-heading"
          className="text-xl font-bold text-slate-800 sm:text-2xl"
        >
          How to Download YouTube Videos in 2026
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Follow this updated 2026 guide to{" "}
          <strong>download YouTube videos online free</strong> using VidsGrab.
          Works for regular videos, music, livestream replays, and our{" "}
          <strong>YouTube Shorts downloader free</strong> mode.
        </p>
        <ol className="mt-6 space-y-8">
          {YOUTUBE_HOWTO_STEPS.map((step, i) => (
            <li key={step.name} className="grid gap-4 sm:grid-cols-2 sm:gap-6">
              <div className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-slate-800">{step.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {step.text}
                  </p>
                </div>
              </div>
              <GuideImagePlaceholder
                step={i + 1}
                label={step.name}
                color="blue"
              />
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-slate-500">
          Need audio only? Use our built-in{" "}
          <strong>YouTube to MP3 downloader</strong> by selecting the MP3
          format.{" "}
          <a
            href="#downloader"
            className="font-medium text-blue-600 hover:text-blue-700 hover:underline"
          >
            Start downloading now ↑
          </a>
        </p>
      </section>

      {/* Instagram How-To */}
      <section
        id="how-to-instagram"
        aria-labelledby="instagram-guide-heading"
        className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8"
      >
        <h2
          id="instagram-guide-heading"
          className="text-xl font-bold text-slate-800 sm:text-2xl"
        >
          How to Download Instagram Reels &amp; Stories
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Use VidsGrab as your <strong>Instagram Reels downloader</strong> and{" "}
          <strong>free Instagram video downloader</strong> to save Reels,
          stories, IGTV, and carousel posts in original quality.
        </p>
        <ol className="mt-6 space-y-8">
          {INSTAGRAM_HOWTO_STEPS.map((step, i) => (
            <li key={step.name} className="grid gap-4 sm:grid-cols-2 sm:gap-6">
              <div className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pink-600 text-sm font-bold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-slate-800">{step.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {step.text}
                  </p>
                </div>
              </div>
              <GuideImagePlaceholder
                step={i + 1}
                label={step.name}
                color="pink"
              />
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-slate-500">
          Also see our{" "}
          <a
            href="#supported-formats"
            className="font-medium text-blue-600 hover:underline"
          >
            supported formats table
          </a>{" "}
          or{" "}
          <a
            href="#downloader"
            className="font-medium text-pink-600 hover:underline"
          >
            open the Instagram downloader ↑
          </a>
        </p>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="mb-6 flex items-center justify-center gap-2">
          <HelpCircle className="h-6 w-6 text-blue-600" aria-hidden />
          <h2
            id="faq-heading"
            className="text-xl font-bold text-slate-800 sm:text-2xl"
          >
            Frequently Asked Questions
          </h2>
        </div>
        <p className="mb-6 text-center text-sm text-slate-600">
          Common questions about our <strong>YouTube video downloader</strong>,{" "}
          <strong>Instagram Reels downloader</strong>, and{" "}
          <strong>download YouTube videos online free</strong> service.
        </p>
        <div className="space-y-3">
          {FAQ_ITEMS.map((item) => (
            <details
              key={item.question}
              className="group rounded-xl border border-slate-200 bg-slate-50/50 open:bg-white open:shadow-sm"
            >
              <summary className="cursor-pointer list-none px-5 py-4 text-sm font-semibold text-slate-800 marker:hidden sm:text-base [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between gap-3">
                  {item.question}
                  <span className="shrink-0 text-blue-500 transition-transform group-open:rotate-45">
                    +
                  </span>
                </span>
              </summary>
              <p className="border-t border-slate-100 px-5 pb-4 pt-3 text-sm leading-relaxed text-slate-600">
                {item.answer}
              </p>
            </details>
          ))}
        </div>

        <div className="mt-6 space-y-3 border-t border-slate-100 pt-6">
          <AdSlot
            id="faq-inline-native"
            label="FAQ Native"
            variant="native"
          />
          <AdSlot
            id="post-faq-banner"
            label="Post-FAQ Banner (728x90)"
            variant="banner"
          />
          <AdSlot id="post-faq-thin" label="Post-FAQ Thin" variant="thin" />
        </div>
      </section>

      {/* Footer quick links */}
      <nav
        aria-label="Page sections"
        className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 rounded-xl border border-slate-200 bg-slate-50/80 px-5 py-4 text-center text-sm text-slate-600"
      >
        <Link2 className="h-4 w-4 text-blue-500" aria-hidden />
        {QUICK_LINKS.map(({ href, label }, i) => (
          <span key={href}>
            {i > 0 && <span className="mx-1 text-slate-300">·</span>}
            <a href={href} className="text-blue-600 hover:underline">
              {label}
            </a>
          </span>
        ))}
      </nav>
    </div>
  );
}