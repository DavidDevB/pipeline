"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type PaintFormState = { error: string | null };

export function PaintForm({
  action,
}: {
  action: (state: PaintFormState, formData: FormData) => Promise<PaintFormState>;
}) {
  const [state, formAction, pending] = useActionState(action, { error: null });

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="color">Couleur</Label>
          <Input
            id="color"
            name="color"
            type="color"
            className="h-10 w-16 p-1"
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="quantity">Quantité</Label>
          <Input
            id="quantity"
            name="quantity"
            type="number"
            defaultValue={1}
            className="h-10 w-24"
            aria-invalid={state.error ? true : undefined}
            aria-describedby="paint-form-error"
          />
        </div>
        <Button type="submit" size="lg" disabled={pending}>
          Ajouter
        </Button>
      </div>
      <p id="paint-form-error" role="alert" className="text-sm text-destructive">
        {state.error}
      </p>
    </form>
  );
}
