"use client";

import { useSyncExternalStore } from "react";
import { getTodayIso } from "@/lib/pricing";

const emptySubscribe = () => () => {};


export function useTodayIso(): string {
  return useSyncExternalStore(
    emptySubscribe,
    () => getTodayIso(),
    () => ""
  );
}
