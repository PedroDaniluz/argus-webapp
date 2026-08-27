import { z } from "zod";

import { strings } from "@/lib/strings";

/** Mirrors the constraints the API enforces on CreateDeviceRequest. */
export const createDeviceSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, strings.common.requiredField)
    .max(64)
    .regex(/^[a-z0-9][a-z0-9-]*$/, strings.devices.codeHint),
  label: z.string().trim().min(1, strings.common.requiredField).max(120),
});

export type CreateDeviceValues = z.infer<typeof createDeviceSchema>;
