"use client";

import { Plus } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";

import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { userColumns } from "./components/user-columns";
import { UserForm } from "./components/user-form";
import { getListUsersQueryKey, useListUsers } from "@/lib/api/generated/argus-browser";
import type { UserResponse } from "@/lib/api/generated/model";
import { strings } from "@/lib/strings";

export function UsersView({ initialUsers }: { initialUsers: UserResponse[] }) {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);

  const { data: users } = useListUsers({ query: { initialData: initialUsers } });

  return (
    <div className="space-y-6">
      <header className="flex items-baseline justify-between gap-4">
        <div>
          <h1 className="font-display text-h1 font-semibold">{strings.users.title}</h1>
          <p className="text-muted-fg mt-1">{strings.users.subtitle}</p>
        </div>
        <Button onClick={() => setFormOpen(true)}>
          <Plus className="size-4" weight="bold" />
          {strings.users.create}
        </Button>
      </header>

      <DataTable
        columns={userColumns as ColumnDef<UserResponse, unknown>[]}
        data={users}
        empty={strings.users.empty}
        initialSorting={[{ id: "name", desc: false }]}
      />

      <UserForm
        open={formOpen}
        onOpenChange={setFormOpen}
        onCreated={async () => {
          setFormOpen(false);
          await queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
        }}
      />
    </div>
  );
}
