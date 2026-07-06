"use client";

import { useState } from "react";
import { Search, User, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UrlInput } from "./UrlInput";
import { FormatCard } from "./FormatCard";
import { LoadingState } from "./LoadingState";
import { AdSlot } from "./AdSlot";

import { isValidYouTubeUrl, formatDuration } from "@/lib/format-utils";
import { addRecentDownload } from "@/lib/storage";
import type { VideoInfo, DownloadFormat } from "@/lib/types";
import { toast } from "sonner";
import Image from "next/image";

interface YouTubeSectionProps {
  formId: string;
}

export function YouTubeSection({ formId }: YouTubeSectionProps) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = url.trim();

    if (!trimmed) {
      toast.error("Please enter a YouTube URL");
      return;
    }
    if (!isValidYouTubeUrl(trimmed)) {
      toast.error("Invalid YouTube URL. Please check the link.");
      return;
    }

    setLoading(true);
    setVideoInfo(null);

    try {
      const res = await fetch("/api/youtube", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch video info");
      }

      const formats =
        data.formats ??
        (data.options as VideoInfo["options"])?.map(
          (opt: { quality: string; type: string; ext: string; size: string }) => ({
            id:
              opt.quality === "4K"
                ? "4K"
                : opt.quality === "Audio MP3"
                  ? "audio"
                  : opt.quality,
            quality: opt.quality,
            ext: opt.ext,
            type: opt.type as DownloadFormat["type"],
            filesizeApprox: opt.size,
          })
        ) ??
        [];

      setVideoInfo({ ...(data as VideoInfo), formats });
      addRecentDownload(trimmed, "youtube", data.title);
      toast.success("Download options ready!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-6" aria-label="YouTube video downloader">
      <form id={formId} onSubmit={handleSubmit} className="space-y-4">
        <div className="text-center">
          <h2 className="text-lg font-bold tracking-tight text-slate-800 sm:text-xl">
            YouTube Video Downloader
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Paste a YouTube video or Shorts link below
          </p>
        </div>
        <UrlInput
          value={url}
          onChange={setUrl}
          placeholder="Paste YouTube video or Shorts URL here..."
          disabled={loading}
        />
        <Button
          type="submit"
          disabled={loading}
          className="h-14 w-full gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 text-base font-bold text-white shadow-lg shadow-blue-500/30 transition-all hover:from-blue-700 hover:to-blue-600 hover:shadow-xl sm:h-16 sm:text-lg"
        >
          <Search className="h-5 w-5" />
          {loading ? "Fetching Options..." : "Get Download Options"}
        </Button>
      </form>

      {loading && <LoadingState message="Fetching video info..." />}

      {videoInfo && !loading && (
        <div className="space-y-6">
          <div className="flex flex-col gap-4 overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm sm:flex-row sm:p-6">
            {videoInfo.thumbnail && (
              <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-xl ring-1 ring-slate-200 sm:h-36 sm:w-56">
                <Image
                  src={videoInfo.thumbnail}
                  alt={`YouTube video thumbnail — ${videoInfo.title} — download with VidsGrab`}
                  title={videoInfo.title}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
            )}
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-2">
              <h3 className="line-clamp-2 text-lg font-bold leading-snug text-slate-800">
                {videoInfo.title}
              </h3>
              {videoInfo.channel && (
                <p className="flex items-center gap-1.5 text-sm text-slate-600">
                  <User className="h-3.5 w-3.5 text-blue-500" />
                  {videoInfo.channel}
                </p>
              )}
              {videoInfo.duration != null &&
                videoInfo.duration !== "" &&
                videoInfo.duration !== 0 && (
                <p className="flex items-center gap-1.5 text-sm text-slate-600">
                  <Clock className="h-3.5 w-3.5 text-blue-500" />
                  {videoInfo.durationString ||
                    (typeof videoInfo.duration === "number"
                      ? formatDuration(videoInfo.duration)
                      : String(videoInfo.duration))}
                </p>
              )}
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-base font-semibold text-slate-700">
              Available Download Formats
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {videoInfo.formats.map((format) => (
                <FormatCard
                  key={format.id}
                  format={format}
                />
              ))}
            </div>
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-6">
            <AdSlot
              id="post-results-banner"
              label="Post-Results Banner (728x90)"
              variant="banner"
            />
            <AdSlot
              id="post-results-thin"
              label="Post-Results Thin (728x50)"
              variant="thin"
            />
            <AdSlot
              id="post-results-native"
              label="Post-Results Native"
              variant="native"
            />
          </div>
        </div>
      )}
    </section>
  );
}