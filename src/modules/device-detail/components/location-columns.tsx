"use client";

import { createColumnHelper } from "@tanstack/react-table";

import { Timestamp } from "@/components/timestamp";
import type { LocationResponse } from "@/lib/api/generated/model";
import { EMPTY, formatCoord, formatCourse, formatSpeed } from "@/lib/format";
import { strings } from "@/lib/strings";

const column = createColumnHelper<LocationResponse>();

export const locationColumns = [
  column.accessor("ts", {
    header: strings.deviceDetail.timestamp,
    cell: (cell) => <Timestamp value={cell.getValue()} />,
  }),
  column.display({
    id: "coordinates",
    header: strings.dashboard.coordinates,
    cell: (cell) => (
      <span className="telemetry text-telemetry-fg text-mono whitespace-nowrap">
        {formatCoord(cell.row.original.lat)}
        <br />
        {formatCoord(cell.row.original.lon)}
      </span>
    ),
  }),
  column.accessor("speedMps", {
    header: strings.dashboard.speed,
    cell: (cell) => (
      <span className="telemetry text-mono">{formatSpeed(cell.getValue()) ?? EMPTY}</span>
    ),
  }),
  column.accessor("courseDeg", {
    header: strings.dashboard.course,
    cell: (cell) => (
      <span className="telemetry text-mono">
        {formatCourse(cell.getValue()) ?? EMPTY}
      </span>
    ),
  }),
  column.accessor("sats", {
    header: strings.dashboard.satellites,
    cell: (cell) => (
      <span className="telemetry text-mono">{cell.getValue() ?? EMPTY}</span>
    ),
  }),
  column.accessor("hdop", {
    header: strings.dashboard.hdop,
    cell: (cell) => (
      <span className="telemetry text-mono">{cell.getValue()?.toFixed(1) ?? EMPTY}</span>
    ),
  }),
  column.accessor("receivedAt", {
    header: strings.deviceDetail.receivedAt,
    cell: (cell) => <Timestamp value={cell.getValue()} className="text-muted-fg" />,
  }),
];
