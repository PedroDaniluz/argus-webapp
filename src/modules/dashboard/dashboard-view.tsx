"use client";

import { ConnectionStatus } from "./components/connection-status";
import { DeviceCard } from "./components/device-card";
import { useLocationStream } from "./hooks/use-location-stream";
import { useListDevices } from "@/lib/api/generated/argus-browser";
import { strings } from "@/lib/strings";
import type { DeviceResponse, LocationResponse } from "@/lib/api/generated/model";

interface DashboardViewProps {
  /** Fetched on the server so the first paint already has content. */
  initialDevices: DeviceResponse[];
  initialLocations: LocationResponse[];
}

export function DashboardView({ initialDevices, initialLocations }: DashboardViewProps) {
  const { data: devices } = useListDevices({ query: { initialData: initialDevices } });
  const { byDevice, status } = useLocationStream(initialLocations);

  return (
    <div className="space-y-8">
      <header className="flex items-baseline justify-between gap-4">
        <div>
          <h1 className="font-display text-h1 font-semibold">
            {strings.dashboard.title}
          </h1>
          <p className="text-muted-fg mt-1">{strings.dashboard.subtitle}</p>
        </div>
        <ConnectionStatus status={status} />
      </header>

      {devices.length === 0 ? (
        <p className="text-muted-fg">{strings.devices.empty}</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {devices.map((device) => (
            <DeviceCard
              key={device.id}
              device={device}
              location={byDevice.get(device.code)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
