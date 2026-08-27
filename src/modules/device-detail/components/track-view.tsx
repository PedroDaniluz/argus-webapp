"use client";

import type { ColumnDef } from "@tanstack/react-table";

import { DataTable } from "@/components/data-table";
import { locationColumns } from "./location-columns";
import type { LocationResponse } from "@/lib/api/generated/model";
import { strings } from "@/lib/strings";

/**
 * Track visualisation. The first version renders the samples as a table; turning
 * it into a map later touches this file only.
 */
export function TrackView({ locations }: { locations: LocationResponse[] }) {
  return (
    <DataTable
      columns={locationColumns as ColumnDef<LocationResponse, unknown>[]}
      data={locations}
      empty={strings.deviceDetail.empty}
      initialSorting={[{ id: "ts", desc: true }]}
    />
  );
}
