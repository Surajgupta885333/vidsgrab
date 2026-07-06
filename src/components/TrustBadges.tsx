import { BadgeCheck, Sparkles, Zap } from "lucide-react";

export function TrustBadges({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-sm font-medium text-slate-600">
        <span className="inline-flex items-center gap-1">
          <BadgeCheck className="h-4 w-4 text-emerald-500" />
          Free
        </span>
        <span className="text-slate-300">•</span>
        <span>No Signup</span>
        <span className="text-slate-300">•</span>
        <span className="inline-flex items-center gap-1">
          <Zap className="h-4 w-4 text-amber-500" />
          Fast Downloads
        </span>
      </p>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm font-semibold text-white/95 sm:text-base">
        <span className="inline-flex items-center gap-1.5">
          <BadgeCheck className="h-4 w-4 text-emerald-300" />
          Free
        </span>
        <span className="text-white/40">•</span>
        <span>No Signup</span>
        <span className="text-white/40">•</span>
        <span className="inline-flex items-center gap-1.5">
          <Zap className="h-4 w-4 text-amber-300" />
          Fast Downloads
        </span>
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm sm:text-sm">
          <Sparkles className="h-3.5 w-3.5" />
          10,000+ videos downloaded today
        </span>
        <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm sm:text-sm">
          Supports 1080p &amp; 4K
        </span>
      </div>
    </div>
  );
}