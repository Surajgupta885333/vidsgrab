import { Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function LoadingState({ message = "Processing..." }: { message?: string }) {
  return (
    <div className="space-y-6 rounded-2xl border border-blue-100 bg-blue-50/30 py-6">
      <div className="flex items-center justify-center gap-3 text-slate-600">
        <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
        <span className="text-sm font-semibold">{message}</span>
      </div>
      <div className="flex flex-col gap-4 px-4 sm:flex-row">
        <Skeleton className="h-36 w-full rounded-xl bg-slate-200/60 sm:w-56" />
        <div className="flex-1 space-y-3">
          <Skeleton className="h-6 w-3/4 bg-slate-200/60" />
          <Skeleton className="h-4 w-1/2 bg-slate-200/60" />
          <Skeleton className="h-4 w-1/3 bg-slate-200/60" />
        </div>
      </div>
      <div className="grid gap-3 px-4 sm:grid-cols-2">
        <Skeleton className="h-20 rounded-xl bg-slate-200/60" />
        <Skeleton className="h-20 rounded-xl bg-slate-200/60" />
        <Skeleton className="h-20 rounded-xl bg-slate-200/60" />
        <Skeleton className="h-20 rounded-xl bg-slate-200/60" />
      </div>
    </div>
  );
}