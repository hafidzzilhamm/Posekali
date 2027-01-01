"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import type { FormState } from "./actions";

type FieldName = "name" | "email" | "password" | "new-password";

const fieldProps: Record<FieldName, React.ComponentProps<typeof Field>> = {
  name: { label: "Name", name: "name", autoComplete: "name", maxLength: 60 },
  email: { label: "Email", name: "email", type: "email", autoComplete: "email" },
  password: { label: "Password", name: "password", type: "password", autoComplete: "current-password" },
  "new-password": {
    label: "Password",
    name: "password",
    type: "password",
    autoComplete: "new-password",
    minLength: 8,
    hint: "At least 8 characters.",
  },
};

export function AuthForm({
  action,
  fields,
  submit,
  next,
  defaults,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  fields: readonly FieldName[];
  submit: string;
  next?: string;
  defaults?: FormState["values"];
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const values: Record<string, string | undefined> = { ...defaults, ...state.values };
  return (
    <form action={formAction} className="grid gap-4">
      {next && <input type="hidden" name="next" value={next} />}
      {fields.map((field) => {
        const props = fieldProps[field];
        return (
          <Field
            key={field}
            required
            {...props}
            defaultValue={values[field]}
            error={state.fields?.[props.name as string]?.[0]}
          />
        );
      })}
      {state.error && (
        <p role="alert" className="rounded-control bg-danger/10 px-3.5 py-2.5 text-sm text-danger">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="rounded-control bg-iris-soft px-3.5 py-2.5 text-sm">
          {state.success}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "One moment…" : submit}
      </Button>
    </form>
  );
}
