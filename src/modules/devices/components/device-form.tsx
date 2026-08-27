"use client";

import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";

import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { BrowserApiError, errorMessage } from "@/lib/api/http-browser";
import { useCreateDevice } from "@/lib/api/generated/argus-browser";
import type { DeviceCreated } from "@/lib/api/generated/model";
import { strings } from "@/lib/strings";
import { createDeviceSchema } from "../schemas/device.schema";

interface DeviceFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (created: DeviceCreated) => void;
}

export function DeviceForm({ open, onOpenChange, onCreated }: DeviceFormProps) {
  const create = useCreateDevice<BrowserApiError>({
    mutation: {
      onSuccess: (created) => {
        toast.success(strings.toast.deviceCreated);
        form.reset();
        onCreated(created);
      },
      onError: (error) => toast.error(errorMessage(error)),
    },
  });

  const form = useForm({
    defaultValues: { code: "", label: "" },
    validators: { onSubmit: createDeviceSchema },
    onSubmit: ({ value }) => create.mutateAsync({ data: value }),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-surface-raised border-strong shadow-pop">
        <DialogHeader>
          <DialogTitle className="font-display">
            {strings.devices.createTitle}
          </DialogTitle>
        </DialogHeader>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
          className="space-y-4"
          noValidate
        >
          <form.Field name="code">
            {(field) => (
              <FormField
                field={field}
                label={strings.devices.code}
                hint={strings.devices.codeHint}
              >
                <Input
                  id={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  className="telemetry"
                />
              </FormField>
            )}
          </form.Field>

          <form.Field name="label">
            {(field) => (
              <FormField field={field} label={strings.devices.label}>
                <Input
                  id={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              </FormField>
            )}
          </form.Field>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={create.isPending}
            >
              {strings.common.cancel}
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {strings.devices.createSubmit}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
