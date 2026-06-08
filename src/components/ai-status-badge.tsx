"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

type Provider = "gemini" | "mock" | "unknown";

/** Small badge showing whether real Gemini is wired up, or sample mode. */
export function AiStatusBadge({ className }: { className?: string }) {
  const [provider, setProvider] = useState<Provider>("unknown");

  useEffect(() => {
    let active = true;
    fetch("/api/status")
      .then((r) => r.json())
      .then((d) => active && setProvider(d.provider ?? "unknown"))
      .catch(() => active && setProvider("unknown"));
    return () => {
      active = false;
    };
  }, []);

  if (provider === "unknown") return null;
  const live = provider === "gemini";

  return (
    <span
      title={
        live
          ? "Gemini is connected — quizzes are AI-authored."
          : "No API key set — using built-in sample questions. Add GOOGLE_GENERATIVE_AI_API_KEY to go live."
      }
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        live
          ? "border-moss/40 bg-moss-soft/40 text-ink"
          : "border-ochre/40 bg-ochre-soft/40 text-ink",
        className,
      )}
    >
      <span
        className={cn("h-1.5 w-1.5 rounded-full", live ? "bg-moss" : "bg-ochre")}
      />
      {live ? "Gemini live" : "Sample mode"}
    </span>
  );
}
