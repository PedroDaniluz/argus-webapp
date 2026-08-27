"use client";

import type { AnyFieldApi } from "@tanstack/react-form";
import type { ReactNode } from "react";

import { Label } from "@/components/ui/label";

/**
 * Label, control and the field's first validation message.
 *
 * TanStack Form exposes errors per field; without a wrapper every form repeats
 * the same three lines of plumbing around each input.
 */
export function FormField({
  field,
  label,
  hint,
  children,
}: {
  field: AnyFieldApi;
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  const error = field.state.meta.isTouched ? field.state.meta.errors[0] : undefined;
  const message = typeof error === "string" ? error : error?.message;

  return (
    <div className="space-y-2">
      <Label htmlFor={field.name}>{label}</Label>
      {children}
      {message ? (
        <p role="alert" className="text-destructive text-label">
          {message}
        </p>
      ) : hint ? (
        <p className="text-muted-fg text-label">{hint}</p>
      ) : null}
    </div>
  );
}
