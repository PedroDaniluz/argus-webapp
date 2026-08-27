"use client";

import { CopyButton } from "@/components/copy-button";
import { formatCoord, formatCoordPair } from "@/lib/format";
import { strings } from "@/lib/strings";

interface CoordDisplayProps {
  lat: number;
  lon: number;
}

/** Seven decimals, always. Truncating at five throws away about a metre. */
export function CoordDisplay({ lat, lon }: CoordDisplayProps) {
  return (
    <div className="flex items-center gap-1">
      <div className="telemetry text-telemetry-fg text-mono leading-tight">
        <div>{formatCoord(lat)}</div>
        <div>{formatCoord(lon)}</div>
      </div>
      <CopyButton
        value={formatCoordPair(lat, lon)}
        label={strings.dashboard.copyCoordinates}
      />
    </div>
  );
}
