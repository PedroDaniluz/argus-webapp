import { z } from "zod";

import { strings } from "@/lib/strings";

export const loginSchema = z.object({
  email: z.email(strings.users.invalidEmail).trim(),
  password: z.string().min(1, strings.common.requiredField),
});

export type LoginValues = z.infer<typeof loginSchema>;
