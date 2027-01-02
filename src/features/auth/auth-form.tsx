"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { useT } from "@/i18n/client";
import type { Message } from "@/i18n/translate";
import type { FormState } from "./actions";

type FieldName = "name" | "email" | "password" | "new-password";

type FieldProps = Omit<React.ComponentProps<typeof Field>, "label" | "hint"> & { label: Message; hint?: Message };

const fieldProps: Record<FieldName, FieldProps> = {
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
  danger,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  fields: readonly FieldName[];
  submit: Message;
  next?: string;
  defaults?: FormState["values"];
  danger?: boolean;
}) {
  const t = useT();
  const [state, formAction, pending] = useActionState(action, {});
  const values: Record<string, string | undefined> = { ...defaults, ...state.values };
  return (
    <form action={formAction} className="grid gap-4">
      {next && <input type="hidden" name="next" value={next} />}
      {fields.map((field) => {
        const { label, hint, ...props } = fieldProps[field];
        const problem = state.fields?.[props.name as string]?.[0];
        return (
          <Field
            key={field}
            required
            {...props}
            label={t(label)}
            hint={hint && t(hint)}
            defaultValue={values[field]}
            error={problem && t(problem)}
          />
        );
      })}
      {state.error && (
        <p role="alert" className="rounded-control bg-danger/10 px-3.5 py-2.5 text-sm text-danger">
          {t(state.error, state.values)}
        </p>
      )}
      {state.success && (
        <p role="status" className="rounded-control bg-iris-soft px-3.5 py-2.5 text-sm">
          {t(state.success, state.values)}
        </p>
      )}
      <Button type="submit" variant={danger ? "danger" : "primary"} disabled={pending}>
        {t(pending ? "One moment…" : submit)}
      </Button>
    </form>
  );
}
