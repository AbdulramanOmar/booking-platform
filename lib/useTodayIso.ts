"use client";

import { useSyncExternalStore } from "react";
import { getTodayIso } from "@/lib/pricing";

const emptySubscribe = () => () => {};

/**
 * Hydration-safe & Next.js 16 Cache-Components-safe hook for today's local YYYY-MM-DD.
 * Returns "" during static prerender so `new Date()` never blocks prerendering,
 * and resolves immediately to the client's real current date on hydration.
 */
export function useTodayIso(): string {
  return useSyncExternalStore(
    emptySubscribe,
    () => getTodayIso(),
    () => ""
  );
}
