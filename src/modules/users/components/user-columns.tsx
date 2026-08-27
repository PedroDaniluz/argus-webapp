"use client";

import { createColumnHelper } from "@tanstack/react-table";

import { Timestamp } from "@/components/timestamp";
import { Badge } from "@/components/ui/badge";
import type { UserResponse } from "@/lib/api/generated/model";
import { strings } from "@/lib/strings";

const column = createColumnHelper<UserResponse>();

export const userColumns = [
  column.accessor("name", { header: strings.users.name }),
  column.accessor("email", {
    header: strings.users.email,
    cell: (cell) => <span className="telemetry text-mono">{cell.getValue()}</span>,
  }),
  column.accessor("role", {
    header: strings.users.role,
    cell: (cell) => strings.roles[cell.getValue()],
  }),
  column.accessor("disabledAt", {
    header: strings.users.status,
    cell: (cell) => (
      <Badge variant={cell.getValue() ? "destructive" : "secondary"}>
        {cell.getValue() ? strings.users.disabled : strings.users.active}
      </Badge>
    ),
  }),
  column.accessor("createdAt", {
    header: strings.users.createdAt,
    cell: (cell) => <Timestamp value={cell.getValue()} />,
  }),
];
