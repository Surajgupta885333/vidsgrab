"use client";

import { useState } from "react";
import { Search, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UrlInput } from "./UrlInput";
import { FormatCard } from "./FormatCard";
import { LoadingState } from "./LoadingState";
import { AdSlot } from "./AdSlot";

import { isValidInstagramUrl } from "@/lib/format-utils";
import { addRecentDownload } from "@/lib/storage";
import type { InstagramInfo, DownloadFormat } from "@/lib/types";
import { toast } from "sonner";
import Image from "next/image";

interface InstagramSectionProps {
  formId: string;
}

export function InstagramSection({ formId }: InstagramSectionProps) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [mediaInfo, setMediaInfo] = useState<InstagramInfo | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = url.trim();

    if (!trimmed) {
      toast.error("Please enter an Instagram URL");
      return;
    }
    if (!isValidInstagramUrl(trimmed)) {
      toast.error("Invalid Instagram URL. Please check the link.");
      return;
    }

    setLoading(true);
    setMediaInfo(null);

    try {
      const res = await fetch("/api/instagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch media info");
      }

      setMediaInfo(data as InstagramInfo);
      addRecentDownload(trimmed, "instagram", data.title);
      toast.success("Download options ready!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function buildInstagramDownloadUrl(
    format: DownloadFormat,
    itemTitle: string,
    itemIndex: number
  ): string {
    const mediaUrl = url.trim();
    const params = new URLSearchParams({
      url: mediaUrl,
      formatId: format.id,
      title: itemTitle,
      ext: format.ext,
      itemIndex: String(itemIndex),
    });
    return `/api/instagram?${params.toString()}`;
  }

  return (
    <section className="space-y-6" aria-label="Instagram reels downloader">
      <form id={formId} onSubmit={handleSubmit} className="space-y-4">
        <div className="text-center">
          <h2 className="text-lg font-bold tracking-tight text-slate-800 sm:text-xl">
            Instagram Reels Downloader
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Paste an Instagram Reel or post link below
          </p>
        </div>
        <UrlInput
          value={url}
          onChange={setUrl}
          placeholder="Paste Instagram post or Reel URL here..."
          disabled={loading}
        />
        <Button
          type="submit"
          disabled={loading}
          className="h-14 w-full gap-2 rounded-xl bg-gradient-to-r from-pink-600 via-purple-600 to-pink-600 text-base font-bold text-white shadow-lg shadow-pink-500/25 transition-all hover:shadow-xl sm:h-16 sm:text-lg"
        >
          <Search className="h-5 w-5" />
          {loading ? "Fetching Options..." : "Get Download Options"}
        </Button>
      </form>

      {loading && <LoadingState message="Fetching Instagram media..." />}

      {mediaInfo && !loading && (
        <div className="space-y-6">
          <div className="flex flex-col gap-4 overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm sm:flex-row sm:p-6">
            {mediaInfo.thumbnail && (
              <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-xl ring-1 ring-slate-200 sm:h-36 sm:w-56">
                <Image
                  src={mediaInfo.thumbnail}
                  alt={`Instagram media thumbnail — ${mediaInfo.title} — download Reel with VidsGrab`}
                  title={mediaInfo.title}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
            )}
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-2">
              <h3 className="line-clamp-2 text-lg font-bold leading-snug text-slate-800">
                {mediaInfo.title}
              </h3>
              {mediaInfo.uploader && (
                <p className="flex items-center gap-1.5 text-sm text-slate-600">
                  <User className="h-3.5 w-3.5 text-pink-500" />@
                  {mediaInfo.uploader}
                </p>
              )}
              {mediaInfo.isCarousel && (
                <Badge
                  variant="secondary"
                  className="w-fit bg-pink-50 text-pink-700"
                >
                  Carousel — {mediaInfo.items.length} items
                </Badge>
              )}
            </div>
          </div>

          {mediaInfo.items.map((item, index) => (
            <div key={item.id} className="space-y-3">
              {mediaInfo.isCarousel && (
                <h3 className="text-sm font-semibold text-slate-600">
                  Item {index + 1} —{" "}
                  {item.type === "video" ? "Video" : "Photo"}
                </h3>
              )}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {item.formats.map((format) => (
                  <FormatCard
                    key={`${item.id}-${format.id}`}
                    format={{
                      ...format,
                      downloadUrl: buildInstagramDownloadUrl(
                        format,
                        item.title,
                        index
                      ),
                    }}
                  />
                ))}
              </div>
            </div>
          ))}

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