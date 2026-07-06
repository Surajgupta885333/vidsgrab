"use client";

import { useState, useEffect, useCallback } from "react";
import { getRecentDownloads } from "@/lib/storage";
import type { RecentDownload } from "@/lib/types";

/**
 * Loads recent downloads from localStorage only after mount
 * so server HTML matches the initial client render (both empty).
 */
export function useRecentDownloads() {
  const [items, setItems] = useState<RecentDownload[]>([]);

  const refresh = useCallback(() => {
    setItems(getRecentDownloads());
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { items, refresh };
}