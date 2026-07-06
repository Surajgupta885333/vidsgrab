"use client";

import { cn } from "@/lib/utils";

type AdVariant = "banner" | "thin" | "native";

interface AdSlotProps {
  id: string;
  label: string;
  className?: string;
  variant?: AdVariant;
}

const VARIANT_STYLES: Record<AdVariant, string> = {
  banner: "min-h-[90px] rounded-xl border border-dashed border-slate-200 bg-slate-50/50",
  thin: "min-h-[50px] rounded-lg border border-slate-100 bg-slate-50/30",
  native:
    "min-h-0 rounded-lg border-0 border-t border-b border-slate-100 bg-transparent py-3",
};

export function AdSlot({
  id,
  label,
  className,
  variant = "banner",
}: AdSlotProps) {
  if (variant === "native") {
    return (
      <aside
        id={`ad-slot-${id}`}
        data-ad-slot={id}
        data-ad-variant="native"
        className={cn("ad-slot mx-auto w-full", VARIANT_STYLES.native, className)}
        aria-label={`Sponsored content: ${label}`}
      >
        <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-slate-400">
          Sponsored
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
          <a
            href="#"
            className="text-blue-600 hover:text-blue-700 hover:underline"
            onClick={(e) => e.preventDefault()}
          >
            Best video download tools 2026
          </a>
          <span className="text-slate-300">|</span>
          <a
            href="#"
            className="text-blue-600 hover:text-blue-700 hover:underline"
            onClick={(e) => e.preventDefault()}
          >
            Free MP4 converter online
          </a>
          <span className="text-slate-300">|</span>
          <a
            href="#"
            className="text-blue-600 hover:text-blue-700 hover:underline"
            onClick={(e) => e.preventDefault()}
          >
            Save Reels without watermark
          </a>
        </div>
        <span className="sr-only">Ad Space — {label}</span>
      </aside>
    );
  }

  return (
    <div
      id={`ad-slot-${id}`}
      data-ad-slot={id}
      data-ad-variant={variant}
      className={cn(
        "ad-slot mx-auto w-full max-w-4xl overflow-hidden",
        VARIANT_STYLES[variant],
        className
      )}
      aria-label={`Advertisement: ${label}`}
    >
      <div className="flex h-full min-h-[inherit] items-center justify-center px-4 py-2">
        <span className="select-none text-xs font-medium text-slate-400">
          {variant === "thin" ? "Ad" : "Ad Space"} — {label}
        </span>
      </div>
    </div>
  );
}