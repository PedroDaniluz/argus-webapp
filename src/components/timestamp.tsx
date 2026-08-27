"use client";

import { formatDateTime, formatUtc } from "@/lib/format";
import { cn } from "@/lib/utils";

interface TimestampProps {
  value: string;
  className?: string;
}

/**
 * Local time on screen, UTC in the tooltip.
 *
 * The GNSS reading is UTC; the operator thinks in local time. Mixing the two up
 * while reconstructing an incident is expensive, so both are always one hover
 * apart.
 *
 * `suppressHydrationWarning` because the server formats in the server's zone and
 * the browser re-formats in the viewer's. The browser value is the correct one.
 */
export function Timestamp({ value, className }: TimestampProps) {
  return (
    <time
      dateTime={value}
      title={formatUtc(value)}
      suppressHydrationWarning
      className={cn("telemetry text-mono", className)}
    >
      {formatDateTime(value)}
    </time>
  );
}
