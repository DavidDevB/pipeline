"use server";

import { refresh } from "next/cache";
import type { PaintFormState } from "@/components/paint-form";
import { addPaint, type AddPaintError } from "@/services/paint.service";

const messages: Record<AddPaintError, string> = {
  couleur_invalide: "Choisis une couleur.",
  quantite_invalide: "La quantité doit être un nombre entier positif ou nul.",
  deja_en_stock: "Cette couleur est déjà dans ton stock.",
};

export async function addPaintAction(
  _state: PaintFormState,
  formData: FormData,
): Promise<PaintFormState> {
  const result = await addPaint({
    color: formData.get("color"),
    quantity: formData.get("quantity"),
  });
  if (!result.ok) return { error: messages[result.error] };

  refresh();
  return { error: null };
}
