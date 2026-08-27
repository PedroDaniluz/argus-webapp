"use client";

import { createColumnHelper } from "@tanstack/react-table";
import Link from "next/link";

import { Timestamp } from "@/components/timestamp";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { DeviceResponse } from "@/lib/api/generated/model";
import { strings } from "@/lib/strings";

const column = createColumnHelper<DeviceResponse>();

export function deviceColumns(onRevoke: (device: DeviceResponse) => void) {
  return [
    column.accessor("code", {
      header: strings.devices.code,
      cell: (cell) => (
        <Link
          href={`/devices/${cell.getValue()}`}
          className="telemetry text-mono hover:text-amber"
        >
          {cell.getValue()}
        </Link>
      ),
    }),
    column.accessor("label", { header: strings.devices.label }),
    column.accessor("active", {
      header: strings.devices.status,
      cell: (cell) => (
        <Badge variant={cell.getValue() ? "secondary" : "destructive"}>
          {cell.getValue() ? strings.devices.active : strings.devices.revoked}
        </Badge>
      ),
    }),
    column.accessor("createdAt", {
      header: strings.devices.createdAt,
      cell: (cell) => <Timestamp value={cell.getValue()} />,
    }),
    column.display({
      id: "actions",
      cell: (cell) =>
        cell.row.original.active ? (
          <div className="text-right">
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive"
              onClick={() => onRevoke(cell.row.original)}
            >
              {strings.devices.revokeKey}
            </Button>
          </div>
        ) : null,
    }),
  ];
}
