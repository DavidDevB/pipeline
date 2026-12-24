"use server";

import { refresh } from "next/cache";
import type { RestockFormState } from "@/components/restock-form";
import { restockPaint, type RestockError } from "@/services/paint.service";
import { requireUser } from "../_lib/session";

const messages: Record<RestockError, string> = {
  quantite_invalide: "La quantité achetée doit être un nombre entier d'au moins 1.",
  introuvable: "Cette peinture n'est plus dans ton stock.",
};

export async function restockPaintAction(
  paintId: number,
  _state: RestockFormState,
  formData: FormData,
): Promise<RestockFormState> {
  const user = await requireUser();
  const result = await restockPaint(user.id, paintId, formData.get("quantity"));
  if (!result.ok) return { error: messages[result.error] };

  refresh();
  return { error: null };
}
