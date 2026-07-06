"use client";

import { Download, Music, ImageIcon, Film } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { DownloadFormat } from "@/lib/types";
import { triggerBrowserDownload } from "@/lib/instant-download";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface FormatCardProps {
  format: DownloadFormat;
  onDownload?: (format: DownloadFormat) => string | void;
}

function TypeIcon({ type }: { type: DownloadFormat["type"] }) {
  if (type === "audio") return <Music className="h-5 w-5 text-blue-600" />;
  if (type === "image") return <ImageIcon className="h-5 w-5 text-blue-600" />;
  return <Film className="h-5 w-5 text-blue-600" />;
}

export function FormatCard({
  format,
  onDownload,
}: FormatCardProps) {
  function handleInstantDownload() {
    const downloadUrl =
      format.downloadUrl ||
      (typeof onDownload === "function" ? onDownload(format) : undefined);

    if (!downloadUrl || typeof downloadUrl !== "string") {
      toast.error("Download link unavailable. Please fetch options again.");
      return;
    }

    triggerBrowserDownload(downloadUrl);
    toast.success("Download started...", { duration: 2000 });
  }

  return (
    <div
      className={cn(
        "group flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200",
        "hover:border-blue-200 hover:shadow-md hover:shadow-blue-900/5",
        "sm:flex-row sm:items-center sm:justify-between sm:p-5"
      )}
    >
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-50 to-sky-100 ring-1 ring-blue-100 sm:h-11 sm:w-11">
          <TypeIcon type={format.type} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-base font-bold text-slate-800 sm:text-sm">
            {format.quality}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <Badge
              variant="secondary"
              className="bg-slate-100 text-xs font-semibold uppercase text-slate-600"
            >
              {format.ext}
            </Badge>
            {format.filesizeApprox && (
              <span className="text-xs font-medium text-slate-500">
                {format.filesizeApprox}
              </span>
            )}
          </div>
        </div>
      </div>
      <Button
        onClick={handleInstantDownload}
        size="lg"
        className="h-12 w-full shrink-0 gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-base font-semibold text-white shadow-md shadow-emerald-500/25 transition-all hover:from-emerald-600 hover:to-emerald-700 hover:shadow-lg sm:h-11 sm:w-auto sm:px-6 sm:text-sm"
      >
        <Download className="h-5 w-5" />
        Download
      </Button>
    </div>
  );
}