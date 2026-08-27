"use client";

import { Warning } from "@phosphor-icons/react";

import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { strings } from "@/lib/strings";
import type { DeviceCreated } from "@/lib/api/generated/model";

interface DeviceKeyDialogProps {
  created: DeviceCreated | null;
  onClose: () => void;
}

/**
 * The API returns the plain key exactly once. This dialog has to say so before
 * the user closes it, because there is no recovery path: a lost key means
 * registering a new device.
 */
export function DeviceKeyDialog({ created, onClose }: DeviceKeyDialogProps) {
  return (
    <Dialog open={created !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-surface-raised border-strong shadow-pop">
        <DialogHeader>
          <DialogTitle className="font-display">{strings.devices.keyTitle}</DialogTitle>
          <DialogDescription className="text-status-stale flex gap-2">
            <Warning className="mt-0.5 size-4 shrink-0" aria-hidden />
            {strings.devices.keyWarning}
          </DialogDescription>
        </DialogHeader>

        {created ? (
          <div className="bg-surface-sunken border-subtle flex items-start gap-2 rounded-md border p-3">
            <code className="telemetry text-telemetry-accent text-mono flex-1 break-all">
              {created.key}
            </code>
            <CopyButton value={created.key} label={strings.devices.keyCopied} />
          </div>
        ) : null}

        <DialogFooter>
          <Button onClick={onClose}>{strings.devices.keyAcknowledge}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
