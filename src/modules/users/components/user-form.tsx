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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BrowserApiError, errorMessage } from "@/lib/api/http-browser";
import { useCreateUser } from "@/lib/api/generated/argus-browser";
import { Role } from "@/lib/api/generated/model";
import { strings } from "@/lib/strings";
import { createUserSchema, type CreateUserValues } from "../schemas/user.schema";

interface UserFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => void;
}

/** Typed so `role` widens to Role instead of narrowing to the literal default. */
const defaultValues: CreateUserValues = {
  name: "",
  email: "",
  password: "",
  role: Role.VIEWER,
};

export function UserForm({ open, onOpenChange, onCreated }: UserFormProps) {
  const create = useCreateUser<BrowserApiError>({
    mutation: {
      onSuccess: () => {
        toast.success(strings.toast.userCreated);
        form.reset();
        onCreated();
      },
      onError: (error) => toast.error(errorMessage(error)),
    },
  });

  const form = useForm({
    defaultValues,
    validators: { onSubmit: createUserSchema },
    onSubmit: ({ value }) => create.mutateAsync({ data: value }),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-surface-raised border-strong shadow-pop">
        <DialogHeader>
          <DialogTitle className="font-display">{strings.users.createTitle}</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
          className="space-y-4"
          noValidate
        >
          <form.Field name="name">
            {(field) => (
              <FormField field={field} label={strings.users.name}>
                <Input
                  id={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              </FormField>
            )}
          </form.Field>

          <form.Field name="email">
            {(field) => (
              <FormField field={field} label={strings.users.email}>
                <Input
                  id={field.name}
                  type="email"
                  autoComplete="off"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              </FormField>
            )}
          </form.Field>

          <form.Field name="password">
            {(field) => (
              <FormField
                field={field}
                label={strings.users.password}
                hint={strings.users.passwordHint}
              >
                <Input
                  id={field.name}
                  type="password"
                  autoComplete="new-password"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              </FormField>
            )}
          </form.Field>

          <form.Field name="role">
            {(field) => (
              <FormField field={field} label={strings.users.role}>
                <Select
                  value={field.state.value}
                  onValueChange={(value) => field.handleChange(value as Role)}
                >
                  <SelectTrigger id={field.name} className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-surface-raised border-strong">
                    {Object.values(Role).map((role) => (
                      <SelectItem key={role} value={role}>
                        {strings.roles[role]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
              {strings.users.createSubmit}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
