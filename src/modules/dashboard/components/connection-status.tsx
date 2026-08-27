"use client";

import { Badge } from "@/components/ui/badge";
import { strings } from "@/lib/strings";
import { cn } from "@/lib/utils";
import type { StreamStatus } from "../hooks/use-location-stream";

const LOOK: Record<StreamStatus, { tone: string; label: string; pulse: boolean }> = {
  connecting: {
    tone: "text-status-idle",
    label: strings.connection.connecting,
    pulse: false,
  },
  live: { tone: "text-status-operating", label: strings.connection.live, pulse: true },
  reconnecting: {
    tone: "text-status-stale",
    label: strings.connection.reconnecting,
    pulse: false,
  },
  offline: { tone: "text-status-alert", label: strings.connection.offline, pulse: false },
};

/**
 * Without this the operator cannot tell "nothing is moving" from "I lost the
 * connection". Both look like a screen that stopped changing.
 */
export function ConnectionStatus({ status }: { status: StreamStatus }) {
  const look = LOOK[status];
  return (
    <Badge
      variant="outline"
      role="status"
      className={cn("label border-subtle bg-surface gap-2 px-2.5 py-1", look.tone)}
    >
      <span
        aria-hidden
        className={look.pulse ? "pulse-dot" : "size-2 rounded-full bg-current"}
      />
      {look.label}
    </Badge>
  );
}
