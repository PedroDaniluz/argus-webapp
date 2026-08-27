import { z } from "zod";

import { Role } from "@/lib/api/generated/model";
import { strings } from "@/lib/strings";

/** Mirrors the constraints the API enforces on CreateUserRequest. */
export const createUserSchema = z.object({
  name: z.string().trim().min(1, strings.common.requiredField).max(120),
  email: z.email(strings.users.invalidEmail).trim(),
  password: z.string().min(8, strings.users.passwordHint).max(100),
  role: z.enum(Role),
});

export type CreateUserValues = z.infer<typeof createUserSchema>;
