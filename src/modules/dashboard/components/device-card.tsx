"use client";

import { NavigationArrow, WarningCircle } from "@phosphor-icons/react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { CoordDisplay } from "./coord-display";
import { DataAge } from "./data-age";
import { EMPTY, cardinal, formatSpeed } from "@/lib/format";
import type { DeviceResponse, LocationResponse } from "@/lib/api/generated/model";
import { strings } from "@/lib/strings";

/**
 * A reading at exactly 0,0 is Null Island, not a position, and a handful of
 * satellites is not a fix either. Either way the card shows the state instead of
 * drawing a number that looks authoritative and is not.
 */
function hasFix(location: LocationResponse): boolean {
  if (location.lat === 0 && location.lon === 0) return false;
  if (location.sats !== null && location.sats < 4) return false;
  return true;
}

interface DeviceCardProps {
  device: DeviceResponse;
  location: LocationResponse | undefined;
}

export function DeviceCard({ device, location }: DeviceCardProps) {
  const fix = location ? hasFix(location) : false;

  return (
    <Card className="bg-surface border-subtle shadow-panel hover:border-strong gap-4 transition-colors">
      <CardHeader className="gap-1">
        <CardTitle className="font-display text-h3 font-semibold">
          <Link
            href={`/devices/${device.code}`}
            className="hover:text-amber transition-colors"
          >
            {device.label}
          </Link>
        </CardTitle>
        <p className="telemetry text-muted-fg text-label">{device.code}</p>
      </CardHeader>

      <CardContent className="space-y-4">
        {!location ? (
          <p className="text-muted-fg text-mono">{strings.dashboard.empty}</p>
        ) : !fix ? (
          <div className="bg-surface-sunken border-subtle space-y-1 rounded-md border p-3">
            <p className="text-status-alert flex items-center gap-2 font-medium">
              <WarningCircle className="size-4" weight="fill" />
              {strings.dashboard.noFix}
            </p>
            <p className="text-muted-fg text-label">{strings.dashboard.noFixHelp}</p>
          </div>
        ) : (
          <>
            <Field label={strings.dashboard.coordinates}>
              <CoordDisplay lat={location.lat} lon={location.lon} />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field label={strings.dashboard.speed}>
                <span className="telemetry text-mono">
                  {formatSpeed(location.speedMps) ?? EMPTY}
                </span>
              </Field>

              <Field label={strings.dashboard.course}>
                {location.courseDeg === null ? (
                  <span className="telemetry text-mono">{EMPTY}</span>
                ) : (
                  <span className="telemetry text-mono flex items-center gap-1.5">
                    <NavigationArrow
                      className="text-amber size-4"
                      weight="fill"
                      style={{ transform: `rotate(${location.courseDeg}deg)` }}
                      aria-hidden
                    />
                    {Math.round(location.courseDeg)}° {cardinal(location.courseDeg)}
                  </span>
                )}
              </Field>

              <Field label={strings.dashboard.satellites}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge
                      variant="outline"
                      className="telemetry border-subtle text-mono"
                    >
                      {location.sats ?? EMPTY}
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>{strings.dashboard.satellitesHelp}</TooltipContent>
                </Tooltip>
              </Field>

              <Field label={strings.dashboard.hdop}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge
                      variant="outline"
                      className="telemetry border-subtle text-mono"
                    >
                      {location.hdop?.toFixed(1) ?? EMPTY}
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>{strings.dashboard.hdopHelp}</TooltipContent>
                </Tooltip>
              </Field>
            </div>
          </>
        )}

        {location ? (
          <>
            <Separator className="bg-subtle" />
            <Field label={strings.dashboard.age}>
              <DataAge ts={location.ts} />
            </Field>
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <p className="label">{label}</p>
      {children}
    </div>
  );
}
