"use client";

import { Plus } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { DataTable } from "@/components/data-table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { deviceColumns } from "./components/device-columns";
import { DeviceForm } from "./components/device-form";
import { DeviceKeyDialog } from "./components/device-key-dialog";
import { BrowserApiError, errorMessage } from "@/lib/api/http-browser";
import {
  getListDevicesQueryKey,
  useListDevices,
  useRevokeDeviceKey,
} from "@/lib/api/generated/argus-browser";
import type { DeviceCreated, DeviceResponse } from "@/lib/api/generated/model";
import { strings } from "@/lib/strings";

export function DevicesView({ initialDevices }: { initialDevices: DeviceResponse[] }) {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [created, setCreated] = useState<DeviceCreated | null>(null);
  const [revoking, setRevoking] = useState<DeviceResponse | null>(null);

  const { data: devices } = useListDevices({ query: { initialData: initialDevices } });

  const refreshList = () =>
    queryClient.invalidateQueries({ queryKey: getListDevicesQueryKey() });

  const revoke = useRevokeDeviceKey<BrowserApiError>({
    mutation: {
      onSuccess: async () => {
        toast.success(strings.toast.deviceKeyRevoked);
        setRevoking(null);
        await refreshList();
      },
      onError: (error) => toast.error(errorMessage(error)),
    },
  });

  const columns = useMemo(
    () => deviceColumns(setRevoking) as ColumnDef<DeviceResponse, unknown>[],
    [],
  );

  return (
    <div className="space-y-6">
      <header className="flex items-baseline justify-between gap-4">
        <div>
          <h1 className="font-display text-h1 font-semibold">{strings.devices.title}</h1>
          <p className="text-muted-fg mt-1">{strings.devices.subtitle}</p>
        </div>
        <Button onClick={() => setFormOpen(true)}>
          <Plus className="size-4" weight="bold" />
          {strings.devices.create}
        </Button>
      </header>

      <DataTable
        columns={columns}
        data={devices}
        empty={strings.devices.empty}
        initialSorting={[{ id: "code", desc: false }]}
      />

      <DeviceForm
        open={formOpen}
        onOpenChange={setFormOpen}
        onCreated={async (device) => {
          setFormOpen(false);
          setCreated(device);
          await refreshList();
        }}
      />

      <DeviceKeyDialog created={created} onClose={() => setCreated(null)} />

      <AlertDialog
        open={revoking !== null}
        onOpenChange={(open) => !open && setRevoking(null)}
      >
        <AlertDialogContent className="bg-surface-raised border-strong shadow-pop">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">
              {strings.devices.revokeTitle}
            </AlertDialogTitle>
            <AlertDialogDescription>{strings.devices.revokeBody}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{strings.common.cancel}</AlertDialogCancel>
            <AlertDialogAction
              disabled={revoke.isPending}
              onClick={(event) => {
                event.preventDefault();
                if (revoking) revoke.mutate({ code: revoking.code });
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive-strong"
            >
              {strings.devices.revokeConfirm}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
