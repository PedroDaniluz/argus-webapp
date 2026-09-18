"use client";

import type { ColumnDef } from "@tanstack/react-table";
import dynamic from "next/dynamic";

import { DataTable } from "@/components/data-table";
import { locationColumns } from "./location-columns";
import type { LocationResponse } from "@/lib/api/generated/model";
import { strings } from "@/lib/strings";

const TrackMap = dynamic(() => import("./track-map").then((module) => module.TrackMap), {
  ssr: false,
  loading: () => (
    <div className="bg-surface-sunken border-subtle text-muted-fg flex h-[420px] items-center justify-center rounded-xl border text-sm">
      {strings.deviceDetail.mapLoading}
    </div>
  ),
});

/**
 * Track visualisation. The first version renders the samples as a table; turning
 * it into a map later touches this file only.
 */
export function TrackView({ locations }: { locations: LocationResponse[] }) {
  return (
    <div className="space-y-4">
      <TrackMap locations={locations} />

      <details className="group">
        <summary className="text-muted-fg hover:text-foreground w-fit cursor-pointer text-sm transition-colors">
          {strings.deviceDetail.rawData} ({locations.length})
        </summary>
        <div className="mt-3">
          <DataTable
            columns={locationColumns as ColumnDef<LocationResponse, unknown>[]}
            data={locations}
            empty={strings.deviceDetail.empty}
            initialSorting={[{ id: "ts", desc: true }]}
          />
        </div>
      </details>
    </div>
  );
}
