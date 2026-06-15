"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Confetti from "@/components/Confetti";
import ShareButtons from "@/components/ShareButtons";
import { getAchievement } from "@/lib/achievements";

type Stats = {
  total: number;
  found?: boolean;
  rank?: number;
  isFirst?: boolean;
  achievement?: string | null;
  country?: string | null;
};

function SuccessContent() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const [stats, setStats] = useState<Stats | null>(null);

  // Poll /api/stats until the webhook has recorded this payment. The webhook
  // is asynchronous, so right after redirect the row may not exist yet.
  useEffect(() => {
    let active = true;
    let attempts = 0;

    async function load() {
      attempts += 1;
      try {
        const url = sessionId
          ? `/api/stats?session_id=${encodeURIComponent(sessionId)}`
          : "/api/stats";
        const res = await fetch(url, { cache: "no-store" });
        const data: Stats = await res.json();
        if (!active) return;
        setStats(data);
        // Keep polling (up to ~20s) until the payment is found.
        if (sessionId && !data.found && attempts < 10) {
          setTimeout(load, 2000);
        }
      } catch {
        if (active && attempts < 10) setTimeout(load, 2000);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [sessionId]);

  const achievement = getAchievement(stats?.achievement);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-10 px-6 py-16 text-center">
      {/* Confetti runs for 3 seconds on mount. */}
      <Confetti />

      <div className="flex flex-col items-center gap-4">
        <h1 className="text-5xl font-bold leading-tight tracking-tight sm:text-7xl">
          Thank you.
        </h1>
        <p className="text-2xl text-neutral-600 sm:text-3xl">
          Now you know what happened.
        </p>
      </div>

      {/* Achievement badge — randomly assigned at payment time. */}
      {stats?.found && (
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2 rounded-full border border-black px-5 py-2 text-lg font-semibold">
            <span aria-hidden>{achievement.emoji}</span>
            <span>{achievement.label}</span>
          </div>
          <p className="text-sm text-neutral-500">{achievement.description}</p>
        </div>
      )}

      {/* Leaderboard: celebrate the very first payer. */}
      {stats?.isFirst && (
        <p className="text-lg font-medium">
          🏆 You were the very first person to find out.
        </p>
      )}

      {/* Rank + running total. */}
      {stats && (
        <div className="flex flex-col items-center gap-1 text-neutral-500">
          {stats.rank && !stats.isFirst && (
            <p className="text-lg">
              You were person{" "}
              <span className="font-semibold text-black tabular-nums">
                #{stats.rank}
              </span>{" "}
              to find out.
            </p>
          )}
          <p>
            People who know what happened:{" "}
            <span className="font-semibold text-black tabular-nums">
              {stats.total}
            </span>
          </p>
        </div>
      )}

      <ShareButtons />

      <a
        href="/"
        className="text-sm text-neutral-400 underline-offset-4 hover:underline"
      >
        Back home
      </a>
    </main>
  );
}

export default function SuccessPage() {
  // useSearchParams must live inside a Suspense boundary in the App Router.
  return (
    <Suspense fallback={null}>
      <SuccessContent />
    </Suspense>
  );
}
