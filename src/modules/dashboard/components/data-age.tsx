"use client";

import { useEffect, useState } from "react";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ageInSeconds, formatAge, formatUtc } from "@/lib/format";
import { strings } from "@/lib/strings";
import { cn } from "@/lib/utils";

/**
 * Past this many seconds a reading stops being "current". It is the line between
 * a tractor parked and a device that fell off the network.
 */
const STALE_AFTER_SECONDS = 120;

/**
 * The most important number on the dashboard. It ticks on a local interval
 * rather than waiting for the next server event: a panel that freezes its own
 * clock when data stops arriving lies with the appearance of truth.
 */
export function DataAge({ ts }: { ts: string }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const stale = ageInSeconds(ts, now) >= STALE_AFTER_SECONDS;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          suppressHydrationWarning
          className={cn(
            "telemetry text-mono inline-flex items-center gap-2",
            stale ? "text-status-stale" : "text-status-operating",
          )}
        >
          <span
            aria-hidden
            className={stale ? "size-2 rounded-full bg-current" : "pulse-dot"}
          />
          {formatAge(ts, now)}
          {stale ? (
            <span className="label text-status-stale">{strings.dashboard.stale}</span>
          ) : null}
        </span>
      </TooltipTrigger>
      <TooltipContent>{formatUtc(ts)}</TooltipContent>
    </Tooltip>
  );
}
