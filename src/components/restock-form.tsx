"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type RestockFormState = { error: string | null };
export type RestockAction = (
  paintId: number,
  state: RestockFormState,
  formData: FormData,
) => Promise<RestockFormState>;

export function RestockForm({
  paintId,
  color,
  action,
}: {
  paintId: number;
  color: string;
  action: RestockAction;
}) {
  const [state, formAction, pending] = useActionState(action.bind(null, paintId), {
    error: null,
  });
  const errorId = `restock-error-${paintId}`;

  return (
    <form action={formAction} className="ml-auto flex flex-col items-end gap-1">
      <div className="flex items-center gap-2">
        <Input
          name="quantity"
          type="number"
          defaultValue={1}
          className="w-20"
          aria-label={`Quantité achetée de ${color}`}
          aria-invalid={state.error ? true : undefined}
          aria-describedby={errorId}
        />
        <Button type="submit" disabled={pending} aria-label={`Rachetée : ${color}`}>
          Rachetée
        </Button>
      </div>
      <p id={errorId} role="alert" className="text-sm text-destructive">
        {state.error}
      </p>
    </form>
  );
}
