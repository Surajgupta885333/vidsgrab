"use client";

import { useState } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { PlatformToggle } from "./PlatformToggle";
import { YouTubeSection } from "./YouTubeSection";
import { InstagramSection } from "./InstagramSection";
import { SeoContent } from "./SeoContent";
import type { Platform } from "@/lib/types";

const YOUTUBE_FORM_ID = "vidsgrab-youtube-form";
const INSTAGRAM_FORM_ID = "vidsgrab-instagram-form";

export function HomePage() {
  const [platform, setPlatform] = useState<Platform>("youtube");

  function handlePlatformChange(next: Platform) {
    setPlatform(next);
  }

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-slate-50 via-white to-blue-50/40">
      <Header />

      <main
        id="downloader"
        className="relative z-10 mx-auto w-full max-w-4xl flex-1 px-4 pb-10 sm:px-6"
      >
        <div className="-mt-10 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xl shadow-blue-900/5 sm:-mt-12 sm:p-8 lg:p-10">
          <div className="mb-5">
            <PlatformToggle active={platform} onChange={handlePlatformChange} />
          </div>

          {platform === "youtube" ? (
            <YouTubeSection formId={YOUTUBE_FORM_ID} />
          ) : (
            <InstagramSection formId={INSTAGRAM_FORM_ID} />
          )}
        </div>

        <SeoContent />
      </main>

      <Footer />
    </div>
  );
}