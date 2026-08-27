"use client";

import { useForm } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { strings } from "@/lib/strings";
import { loginSchema, type LoginValues } from "./schemas/login.schema";

/** Posts to the Next Route Handler, not the API: it is what sets the cookie. */
async function signIn(credentials: LoginValues) {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.message ?? strings.common.unexpectedError);
  }
}

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();

  const login = useMutation({
    mutationFn: signIn,
    onSuccess: () => {
      router.replace(next);
      router.refresh();
    },
  });

  const form = useForm({
    defaultValues: { email: "", password: "" },
    validators: { onSubmit: loginSchema },
    onSubmit: ({ value }) => login.mutateAsync(value),
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
      className="space-y-5"
      noValidate
    >
      <form.Field name="email">
        {(field) => (
          <FormField field={field} label={strings.login.email}>
            <Input
              id={field.name}
              type="email"
              autoComplete="username"
              placeholder={strings.login.emailPlaceholder}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
            />
          </FormField>
        )}
      </form.Field>

      <form.Field name="password">
        {(field) => (
          <FormField field={field} label={strings.login.password}>
            <Input
              id={field.name}
              type="password"
              autoComplete="current-password"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
            />
          </FormField>
        )}
      </form.Field>

      {login.error ? (
        <p role="alert" className="text-destructive text-mono">
          {login.error.message}
        </p>
      ) : null}

      <Button type="submit" className="w-full" disabled={login.isPending}>
        {login.isPending ? strings.login.submitting : strings.login.submit}
      </Button>

      <p className="text-muted-fg text-label">{strings.login.noSelfSignup}</p>
    </form>
  );
}
